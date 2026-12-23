/**
 * Imports the documented seed records into Supabase as APPROVED records.
 * Usage: NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
 */
import { createClient } from "@supabase/supabase-js";
import { SEED_KB } from "../src/knowledge";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
const db = createClient(url, key, { auth: { persistSession: false } });

async function put(table: string, rows: { id: string }[]) {
  const now = new Date().toISOString();
  const { error } = await db.from(table).upsert(rows.map((r) => ({ id: r.id, data: r, status: "approved", approved_at: now, updated_at: now })));
  if (error) throw error;
  console.log(`${table}: ${rows.length}`);
}

(async () => {
  const { error } = await db.from("sources").upsert(SEED_KB.sources.map((s) => ({ ...s, url: s.url ?? null })));
  if (error) throw error;
  await put("haircuts", SEED_KB.haircuts);
  await put("beards", SEED_KB.beards);
  await put("product_types", SEED_KB.products);
  await put("face_shapes", SEED_KB.faceShapes);
  await put("hair_types", SEED_KB.hairTypes);
})();
