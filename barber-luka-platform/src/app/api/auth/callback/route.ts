import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { createSession } from "@/lib/session";
import { db } from "@/lib/supabase";
import { exchangeCode } from "@/lib/whop";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("bl_oauth_state")?.value;
  jar.delete("bl_oauth_state");
  if (!code || !state || state !== expected) return NextResponse.redirect(new URL("/?error=signin", req.url));

  const user = await exchangeCode(code);
  const supa = db();
  const admins = env().ADMIN_WHOP_USER_IDS.split(",").map((s) => s.trim()).filter(Boolean);

  // find or create the profile (profiles.id references auth.users)
  let { data: profile } = await supa.from("profiles").select("id, role").eq("whop_user_id", user.id).maybeSingle();
  if (!profile) {
    const email = user.email ?? `${user.id}@users.whop.invalid`;
    const created = await supa.auth.admin.createUser({ email, email_confirm: true, user_metadata: { whop_user_id: user.id } });
    if (created.error || !created.data.user) return NextResponse.redirect(new URL("/?error=account", req.url));
    const role = admins.includes(user.id) ? "admin" : "customer";
    const ins = await supa.from("profiles").insert({ id: created.data.user.id, whop_user_id: user.id, email: user.email, display_name: user.name ?? user.username, role }).select("id, role").single();
    profile = ins.data;
  } else if (admins.includes(user.id) && profile.role !== "admin") {
    await supa.from("profiles").update({ role: "admin" }).eq("id", profile.id);
    profile.role = "admin";
  }
  if (!profile) return NextResponse.redirect(new URL("/?error=account", req.url));

  await createSession({ uid: profile.id, whop: user.id, role: profile.role });
  return NextResponse.redirect(new URL(profile.role === "admin" ? "/admin" : "/start", req.url));
}
