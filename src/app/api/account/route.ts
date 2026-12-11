// Delete my account: removes the signed-in traveller and everything linked to them. Every table
// references auth.users with "on delete cascade", so profile, map, trips they organise, posts,
// replies, votes, blocks, reports and passes all go with it. Needs SUPABASE_SERVICE_ROLE_KEY.
import { NextResponse } from "next/server";
import { userFrom } from "@/lib/aiLimit";
import { admin } from "@/lib/stories";

export const runtime = "nodejs";

export async function DELETE(req: Request) {
  if (!admin) return NextResponse.json({ error: "Accounts aren't switched on yet." }, { status: 503 });
  const user = await userFrom(req);
  if (!user) return NextResponse.json({ error: "Please sign in again, then try once more." }, { status: 401 });
  // Note: if this traveller used Sign in with Apple, Apple also asks apps to revoke the Apple token.
  // Supabase doesn't do that yet; the traveller can remove the app in their Apple ID settings.
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) { console.error("delete account", error.message); return NextResponse.json({ error: "Couldn't delete your account. Please try again." }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
