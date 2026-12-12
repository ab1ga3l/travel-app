-- Tokende launch safety. Run this in the Supabase SQL editor after schema.sql.
-- It's safe to run again: every statement checks what already exists.
--   1. Report and block for community posts and replies (App Store and Google Play rules for user posts).
--   2. A shared daily limit on Aviora, and paid Aviora passes.

-- ---------- 1. Report and block ----------
alter table public.replies add column if not exists hidden boolean not null default false;

-- Who each traveller has blocked. You never see posts or replies from people you've blocked.
create table if not exists public.blocks (
  blocker uuid not null references auth.users on delete cascade,
  blocked uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
alter table public.blocks enable row level security;
drop policy if exists "own blocks" on public.blocks;
create policy "own blocks" on public.blocks for all using (blocker = auth.uid()) with check (blocker = auth.uid());

drop policy if exists "read visible posts" on public.posts;
create policy "read visible posts" on public.posts for select using (
  not hidden and not exists (select 1 from public.blocks b where b.blocker = auth.uid() and b.blocked = posts.user_id)
);
drop policy if exists "read replies" on public.replies;
create policy "read replies" on public.replies for select using (
  not hidden and not exists (select 1 from public.blocks b where b.blocker = auth.uid() and b.blocked = replies.user_id)
);

-- Reports. Read them in Table Editor → reports. The stores expect you to act on reports within 24 hours:
-- to remove a post for good, set posts.hidden = true (or replies.hidden) and block or delete the author.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts on delete cascade,
  reply_id uuid references public.replies on delete cascade,
  reporter uuid not null references auth.users on delete cascade,
  reason text not null check (reason in ('spam','abuse','scam','unsafe','other')),
  created_at timestamptz not null default now(),
  check ((post_id is null) <> (reply_id is null))
);
create unique index if not exists reports_one_per_post on public.reports (post_id, reporter) where post_id is not null;
create unique index if not exists reports_one_per_reply on public.reports (reply_id, reporter) where reply_id is not null;
alter table public.reports enable row level security; -- written only through report_content(), read in the dashboard

-- Report a post or reply. After 3 different people report it, it's hidden until you review it.
create or replace function public.report_content(p_kind text, p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if p_kind = 'post' then
    insert into reports (post_id, reporter, reason) values (p_id, auth.uid(), p_reason) on conflict do nothing;
    select count(*) into n from reports where post_id = p_id;
    if n >= 3 then update posts set hidden = true where id = p_id; end if;
  elsif p_kind = 'reply' then
    insert into reports (reply_id, reporter, reason) values (p_id, auth.uid(), p_reason) on conflict do nothing;
    select count(*) into n from reports where reply_id = p_id;
    if n >= 3 then update replies set hidden = true where id = p_id; end if;
  else
    raise exception 'unknown kind';
  end if;
end $$;
revoke all on function public.report_content(text, uuid, text) from public, anon;
grant execute on function public.report_content(text, uuid, text) to authenticated;

-- ---------- 2. Aviora limits and passes ----------
-- One row per visitor (signed-in user or network address) per feature per day. Server-only.
create table if not exists public.ai_usage (
  key text not null,
  day date not null,
  n int not null default 0,
  primary key (key, day)
);
alter table public.ai_usage enable row level security;

-- Counts one use and says whether it's within the limit. Called by the website's server only.
create or replace function public.ai_take(p_key text, p_limit int) returns boolean
language plpgsql security definer set search_path = public as $$
declare used int;
begin
  insert into ai_usage (key, day, n) values (p_key, current_date, 1)
  on conflict (key, day) do update set n = ai_usage.n + 1
  returning n into used;
  -- Now and then, clear counts older than 30 days (the privacy page promises this).
  if random() < 0.01 then delete from ai_usage where day < current_date - 30; end if;
  return used <= p_limit;
end $$;
revoke all on function public.ai_take(text, int) from public, anon, authenticated;
grant execute on function public.ai_take(text, int) to service_role;

-- Paid Aviora passes. Written by the server when Paystack confirms a payment.
create table if not exists public.ai_passes (
  reference text primary key, -- Paystack's payment reference, so one payment gives one pass
  user_id uuid not null references auth.users on delete cascade,
  amount int not null,
  currency text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists ai_passes_user on public.ai_passes (user_id, expires_at desc);
alter table public.ai_passes enable row level security;
drop policy if exists "see own passes" on public.ai_passes;
create policy "see own passes" on public.ai_passes for select using (user_id = auth.uid());

