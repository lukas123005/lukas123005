import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";

/** Right to deletion: removes the customer's photo files and all consultation data. */
export async function POST() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "signin" }, { status: 401 });
  const supa = db();
  const { data: files } = await supa.storage.from("customer-photos").list(s.uid, { limit: 1000 });
  if (files?.length) await supa.storage.from("customer-photos").remove(files.map((f) => `${s.uid}/${f.name}`));
  const { data: reports } = await supa.storage.from("reports").list(s.uid, { limit: 1000 });
  if (reports?.length) await supa.storage.from("reports").remove(reports.map((f) => `${s.uid}/${f.name}`));
  await supa.from("photos").delete().eq("user_id", s.uid);
  await supa.from("photo_consents").delete().eq("user_id", s.uid);
  await supa.from("consultations").delete().eq("user_id", s.uid);
  await supa.from("audit_log").insert({ actor: s.uid, action: "delete_my_data" });
  return NextResponse.json({ ok: true });
}
