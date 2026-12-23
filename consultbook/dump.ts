/** Runs the Barber Luka engine for every eBook path and writes data.json. */
import { writeFileSync } from "fs";
import { recommend, recommendBeard, recommendProducts } from "../barber-luka-platform/src/engine/recommend";
import { SEED_KB } from "../barber-luka-platform/src/knowledge";
import { BEARD_DENSITY, FACE_SHAPES, HAIR_TYPES, type Profile } from "../barber-luka-platform/src/knowledge/types";

const base: Profile = {
  stylingMinutes: 10, appearance: [], hairType: "straight", thickness: "medium", density: "medium", length: "long",
  scalp: "normal", concerns: [], hairline: [], faceShape: "oval", faceShapeConfirmed: true,
  beardDensity: "none", patchy: false, wantsBeard: false, beardMaintenance: 5,
};
const kb = SEED_KB;
const LANES = {
  pro: { appearance: ["professional", "classic"], stylingMinutes: 6 },
  modern: { appearance: ["modern", "fashionable"], stylingMinutes: 10 },
  minimal: { appearance: ["casual"], stylingMinutes: 1, lifestyle: "busy" },
} as const;

function lanes(p: Profile) {
  const used = new Set<string>();
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(LANES)) {
    const q = { ...p, appearance: [...v.appearance], stylingMinutes: v.stylingMinutes, lifestyle: "lifestyle" in v ? v.lifestyle : undefined } as Profile;
    const all = recommend(q, kb, 20).haircuts;
    const pick = all.find((h) => !used.has(h.haircut.id))!;
    used.add(pick.haircut.id);
    const alt = all.find((h) => !used.has(h.haircut.id) && h.haircut.id !== pick.haircut.id);
    const pr = recommendProducts(q, pick.haircut, null, kb);
    out[k] = { id: pick.haircut.id, score: pick.score, reasons: pick.reasons, cautions: pick.cautions, alt: alt?.haircut.id ?? null,
      styling: pr.styling?.product.id ?? null, finishing: pr.finishing?.product.id ?? null };
  }
  return out;
}

const results: Record<string, unknown> = {};
for (const f of FACE_SHAPES) for (const h of HAIR_TYPES) {
  const p = { ...base, faceShape: f, hairType: h };
  const thin = recommend({ ...p, density: "low", thickness: "fine", appearance: ["modern", "professional"] }, kb).haircuts[0];
  const thinPr = recommendProducts({ ...p, density: "low", thickness: "fine" }, thin.haircut, null, kb);
  results[`${f}-${h}`] = { lanes: lanes(p), thin: { id: thin.haircut.id, styling: thinPr.styling?.product.id ?? null, finishing: thinPr.finishing?.product.id ?? null },
    excluded: recommend(p, kb, 20).excluded.map((e) => ({ id: e.id, reason: e.reason })) };
}

const scalps = { normal: { scalp: "normal", concerns: [] }, oily: { scalp: "oily", concerns: [] }, dry: { scalp: "dry", concerns: ["dryness"] },
  sensitive: { scalp: "sensitive", concerns: [] }, dandruff: { scalp: "normal", concerns: ["dandruff"] } } as const;
const wash: Record<string, unknown> = {};
for (const [k, v] of Object.entries(scalps)) {
  const rows = HAIR_TYPES.map((h) => {
    const p = { ...base, hairType: h, length: "short" as const, scalp: v.scalp, concerns: [...v.concerns] };
    const pr = recommendProducts(p, undefined, null, kb);
    const fine = recommendProducts({ ...p, thickness: "fine" }, undefined, null, kb);
    const freq = v.scalp === "oily" ? "oily" : h === "curly" || h === "coily" || v.scalp === "dry" ? "low" : "mid";
    return { hair: h, shampoo: pr.shampoo?.product.id, conditioner: pr.conditioner?.product.id, conditionerFine: fine.conditioner?.product.id, freq };
  });
  wash[k] = rows;
}

const beards: Record<string, unknown> = {};
for (const d of ["patchy", "low", "medium", "high"] as const) {
  beards[d] = FACE_SHAPES.map((f) => {
    const p = { ...base, faceShape: f, wantsBeard: true, beardDensity: d === "patchy" ? "low" as const : d, patchy: d === "patchy" };
    const easy = recommendBeard(p, { ...kb, beards: kb.beards.filter((x) => x.maintenance <= 2) });
    const fullKb = { ...kb, beards: kb.beards.filter((x) => x.maintenance >= 3) };
    const full = recommendBeard(p, fullKb);
    return { face: f, easy: easy?.primary.id ?? null, full: full?.primary.id ?? null, fullAlt: full?.alternative?.id ?? null };
  });
}
void BEARD_DENSITY;
writeFileSync("data.json", JSON.stringify({ results, wash, beards, kb: { haircuts: kb.haircuts, beards: kb.beards, products: kb.products, faces: kb.faceShapes, hairTypes: kb.hairTypes } }, null, 1));
console.log("ok", Object.keys(results).length);
