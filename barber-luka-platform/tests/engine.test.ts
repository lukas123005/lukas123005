import { describe, expect, it } from "vitest";
import { recommend } from "../src/engine/recommend";
import { SEED_KB } from "../src/knowledge";
import type { Profile } from "../src/knowledge/types";

const base: Profile = {
  age: 28, profession: "Office worker", lifestyle: "busy", stylingMinutes: 5, appearance: ["professional", "modern"],
  hairType: "wavy", thickness: "medium", density: "medium", length: "short", scalp: "normal", concerns: [], hairline: [],
  faceShape: "round", faceShapeConfirmed: true,
  beardDensity: "medium", patchy: false, wantsBeard: true, beardMaintenance: 3,
};

describe("knowledge base integrity", () => {
  const ids = new Set(SEED_KB.products.map((p) => p.id));
  const src = new Set(SEED_KB.sources.map((s) => s.id));
  it("haircut and beard product references exist", () => {
    for (const h of SEED_KB.haircuts) for (const p of h.products) expect(ids, `${h.id} -> ${p}`).toContain(p);
    for (const b of SEED_KB.beards) for (const p of b.products) expect(ids, `${b.id} -> ${p}`).toContain(p);
  });
  it("every record cites a registered source", () => {
    for (const r of [...SEED_KB.haircuts, ...SEED_KB.beards, ...SEED_KB.products]) {
      expect(r.sources.length).toBeGreaterThan(0);
      for (const s of r.sources) expect(src, `${r.id} -> ${s}`).toContain(s);
    }
  });
  it("has the minimum sample sizes from the brief", () => {
    expect(SEED_KB.haircuts.length).toBeGreaterThanOrEqual(10);
    expect(SEED_KB.beards.length).toBeGreaterThanOrEqual(5);
    expect(SEED_KB.products.length).toBeGreaterThanOrEqual(10);
  });
});

describe("recommendation engine", () => {
  it("brief example: busy office worker, wavy, round face", () => {
    const r = recommend(base, SEED_KB);
    expect(r.haircuts).toHaveLength(3);
    const ids = r.haircuts.map((h) => h.haircut.id);
    expect(ids).not.toContain("slick-back"); // weak on round faces
    expect(r.haircuts[0].score).toBeGreaterThanOrEqual(r.haircuts[2].score);
    expect(r.haircuts[0].haircut.stylingMinutes).toBeLessThanOrEqual(5);
    expect(r.beard?.primary).toBeTruthy();
    expect(r.products.shampoo?.product.id).toBe("shampoo-gentle");
    expect(r.products.styling).toBeTruthy();
    expect(r.barberSummary.en).toContain("Chosen cut");
  });
  it("hard-excludes styles that cannot work (coily hair, side part / slick back / pompadour)", () => {
    const r = recommend({ ...base, hairType: "coily" }, SEED_KB, 20);
    const ids = r.haircuts.map((h) => h.haircut.id);
    for (const x of ["side-part", "slick-back", "pompadour", "quiff"]) expect(ids).not.toContain(x);
    expect(r.excluded.map((e) => e.id)).toContain("side-part");
  });
  it("dandruff always gets the anti-dandruff shampoo", () => {
    const r = recommend({ ...base, concerns: ["dandruff"] }, SEED_KB);
    expect(r.products.shampoo?.product.id).toBe("shampoo-anti-dandruff");
  });
  it("oily scalp never gets oil-based pomade", () => {
    const r = recommend({ ...base, scalp: "oily", faceShape: "oval", stylingMinutes: 10, appearance: ["classic"], length: "medium", thickness: "thick" }, SEED_KB);
    expect(r.products.styling?.product.id).not.toBe("pomade-oil");
    expect(r.products.shampoo?.product.id).toBe("shampoo-balancing");
  });
  it("patchy beards are never told to grow a full beard", () => {
    const r = recommend({ ...base, beardDensity: "high", patchy: true, faceShape: "heart" }, SEED_KB);
    expect(["full-beard", "short-boxed", "corporate"]).not.toContain(r.beard?.primary.id);
  });
  it("an unconfirmed face shape asks the customer to confirm and does not hard-exclude", () => {
    const r = recommend({ ...base, faceShape: "rectangle", faceShapeConfirmed: false }, SEED_KB, 20);
    expect(r.needsConfirmation.length).toBe(1);
    expect(r.excluded.map((e) => e.id)).not.toContain("high-fade");
  });
  it("buzz length without dryness skips conditioner", () => {
    const r = recommend({ ...base, length: "buzz" }, SEED_KB);
    expect(r.products.conditioner).toBeNull();
    expect(r.products.conditionerNote).toBeTruthy();
  });
  it("no beard wanted gives no beard recommendation", () => {
    const r = recommend({ ...base, wantsBeard: false }, SEED_KB);
    expect(r.beard).toBeNull();
    expect(r.products.beard).toHaveLength(0);
  });
});
