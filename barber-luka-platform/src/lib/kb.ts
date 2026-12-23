import "server-only";
import type { KnowledgeBase } from "@/engine/recommend";
import { SEED_KB } from "@/knowledge";
import { db } from "./supabase";

/**
 * Loads APPROVED records from Postgres. Until the admin has imported the seed (npm run seed),
 * the bundled seed records are used, so results always come from approved, documented records.
 */
export async function loadKnowledge(): Promise<KnowledgeBase> {
  const supa = db();
  const get = async (t: string) => (await supa.from(t).select("data").eq("status", "approved")).data?.map((r) => r.data) ?? [];
  const [haircuts, beards, products, faceShapes, hairTypes] = await Promise.all(
    ["haircuts", "beards", "product_types", "face_shapes", "hair_types"].map(get),
  );
  const { data: sources } = await supa.from("sources").select("*");
  return {
    haircuts: haircuts.length ? haircuts : SEED_KB.haircuts,
    beards: beards.length ? beards : SEED_KB.beards,
    products: products.length ? products : SEED_KB.products,
    faceShapes: faceShapes.length ? faceShapes : SEED_KB.faceShapes,
    hairTypes: hairTypes.length ? hairTypes : SEED_KB.hairTypes,
    sources: sources?.length ? sources : SEED_KB.sources,
  };
}
