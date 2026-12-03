"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { APP } from "@/lib/site";
import { useApp } from "@/lib/store";

// Personal screens (trips, map, profile…) live in the app at /app; the website keeps the guides.
const TABS = [
  { href: "/", label: "Home", ico: "🏠" },
  { href: "/discover", label: "Explore", ico: "🧭" },
  { href: "/app/trips", label: "Trips", ico: "🧳" },
  { href: "/app/map", label: "My map", ico: "🗺️" },
  { href: "/visa", label: "Visa", ico: "🛂" },
];
const MORE = [
  { href: "/teams", label: "For teams", ico: "💼" },
  { href: "/events", label: "Events", ico: "🎉" },
  { href: "/gems", label: "Hidden gems", ico: "💎" },
  { href: "/deals", label: "Deals", ico: "🎟️" },
  { href: "/about", label: "About", ico: "ℹ️" },
  { href: "/app/profile", label: "Profile", ico: "👤" },
];
// Screens that show without the app chrome.
const BARE = ["/welcome", "/auth", "/setup"];
// Personal screens that need onboarding first. Guides, visa pages and gems stay open to everyone.
const PERSONAL: string[] = [];

const active = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

/** The app at /app is a separate static app, so links into it are plain links. */
function NavLink({ href, className, current, children }: { href: string; className: string; current: boolean; children: React.ReactNode }) {
  return href.startsWith("/app")
    ? <a href={href} className={className}>{children}</a>
    : <Link href={href} className={className} aria-current={current ? "page" : undefined}>{children}</Link>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";
  const router = useRouter();
  const { ready, profile, seenIntro, session, guest } = useApp();
  const assistantName = APP.assistant;
  const isPersonal = PERSONAL.some((p) => (p === "/" ? path === "/" : path === p || path.startsWith(p + "/")));

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready || profile?.onboarded || !isPersonal) return;
    const q = path === "/" ? "" : `?next=${encodeURIComponent(path)}`;
    if (!session && !guest) router.replace(`/auth${q}`);
    else if (!seenIntro) router.replace(`/welcome${q}`);
    else router.replace(`/setup${q}`);
  }, [ready, profile?.onboarded, seenIntro, session, guest, path, router, isPersonal]);

  if (BARE.some((b) => path.startsWith(b))) return <div className="bare">{children}</div>;

  return (
    <div className="shell">
      <aside className="rail" aria-label="Main navigation">
        <Link href="/" className="logo"><span className="logo-mark">TK</span>{APP.name}</Link>
        {[...TABS, ...MORE].map((n) => (
          <NavLink key={n.href} href={n.href} className="nav-link" current={active(path, n.href)}>
            <span className="ico" aria-hidden="true">{n.ico}</span>{n.label}
          </NavLink>
        ))}
        {/* The phone app's preview is a separate static app, so use a plain link. */}
        <a href="/app" className="nav-link"><span className="ico" aria-hidden="true">📱</span>Try the app</a>
      </aside>

      <header className="topbar">
        <Link href="/" className="logo" style={{ padding: 0 }}><span className="logo-mark">TK</span>{APP.name}</Link>
        <div className="row" style={{ gap: 8 }}>
          <a href="/app" className="btn btn-ghost btn-sm" aria-label="Try the phone app">📱</a>
          <a href="/app/profile" className="btn btn-ghost btn-sm" aria-label="Your profile">👤</a>
        </div>
      </header>

      <main className="main" id="main">
        {path !== "/" && (
          <a href="/app" className="note row" style={{ marginBottom: 16, justifyContent: "space-between" }}>
            <span>Plan trips, check visas for your passport and keep your map in the app.</span><span className="btn btn-sun btn-sm">Open the app</span>
          </a>
        )}
        {ready && !profile?.onboarded && isPersonal ? <div className="muted">Loading…</div> : children}
      </main>

      {!path.startsWith("/ask") && (
        <a href="/app/ask" className="ava-fab" aria-label={`Ask ${assistantName}, your travel assistant`}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="ava-mark"><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" fill="none" /><circle cx="12" cy="12" r="4" fill="currentColor" /><g className="ava-moon"><circle cx="12" cy="3.5" r="2.2" fill="currentColor" /></g></svg><span className="ava-fab-label">{assistantName}</span>
        </a>
      )}

      <nav className="tabbar" aria-label="Tabs">
        {TABS.map((n) => (
          <NavLink key={n.href} href={n.href} className="tab" current={active(path, n.href)}>
            <span className="ico" aria-hidden="true">{n.ico}</span>{n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
