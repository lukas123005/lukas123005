import { NextRequest, NextResponse } from "next/server";
import { recommend } from "@/engine/recommend";
import { profileSchema } from "@/engine/profileSchema";
import { requireAccess } from "@/lib/access";
import { loadKnowledge } from "@/lib/kb";
import { db } from "@/lib/supabase";

/** Runs the recommendation engine on the server and stores the frozen result. */
export async function POST(req: NextRequest) {
  const gate = await requireAccess();
  if ("error" in gate) return NextResponse.json({ error: gate.error }, { status: gate.error === "signin" ? 401 : 402 });

  const parsed = profileSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid", issues: parsed.error.issues }, { status: 400 });

  const kb = await loadKnowledge();
  const results = recommend(parsed.data, kb);
  const snapshot = {
    haircuts: results.haircuts.map((h) => h.haircut.id),
    beard: results.beard?.primary.id ?? null,
    products: Object.values(results.products).flat().filter(Boolean).map((p) => (p as { product: { id: string } }).product?.id).filter(Boolean),
  };
  const { data, error } = await db().from("consultations").insert({
    user_id: gate.session.uid, status: "completed", answers: parsed.data, face_shape_final: parsed.data.faceShape,
    results, engine_version: results.engineVersion, kb_snapshot: snapshot, completed_at: new Date().toISOString(),
  }).select("id").single();
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });
  return NextResponse.json({ id: data.id });
}
