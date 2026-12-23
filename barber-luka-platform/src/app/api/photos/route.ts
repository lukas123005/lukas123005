import { NextRequest, NextResponse } from "next/server";
import { requireAccess } from "@/lib/access";
import { db } from "@/lib/supabase";

const CONSENT_VERSION = "2026-12-v1";
const KINDS = new Set(["front", "left", "right", "back", "top"]);
const MAX = 8 * 1024 * 1024;

/**
 * Photo upload. Requires paid access AND explicit consent in the same request.
 * Photos go to a private bucket under the customer's own folder. No image generation is done.
 */
export async function POST(req: NextRequest) {
  const gate = await requireAccess();
  if ("error" in gate) return NextResponse.json({ error: gate.error }, { status: 401 });
  const form = await req.formData();
  if (form.get("consent") !== "yes") return NextResponse.json({ error: "consent_required" }, { status: 400 });
  const kind = String(form.get("kind"));
  const consultationId = String(form.get("consultationId") ?? "");
  const file = form.get("file");
  if (!KINDS.has(kind) || !(file instanceof File)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX)
    return NextResponse.json({ error: "file_type_or_size" }, { status: 400 });

  const supa = db();
  const uid = gate.session.uid;
  const { data: c } = await supa.from("consultations").select("id").eq("id", consultationId).eq("user_id", uid).maybeSingle();
  if (!c) return NextResponse.json({ error: "consultation_not_found" }, { status: 404 });
  await supa.from("photo_consents").insert({ user_id: uid, consultation_id: c.id, consent_text_version: CONSENT_VERSION });
  const path = `${uid}/${c.id}/${kind}-${Date.now()}.${file.type.split("/")[1]}`;
  const up = await supa.storage.from("customer-photos").upload(path, file, { contentType: file.type, upsert: false });
  if (up.error) return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  await supa.from("photos").insert({ user_id: uid, consultation_id: c.id, kind, storage_path: path });
  return NextResponse.json({ ok: true });
}
