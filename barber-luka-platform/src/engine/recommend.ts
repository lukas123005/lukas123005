/**
 * Rule-based recommendation engine (brief, section 6).
 *
 * Every recommendation comes from an approved knowledge-base record. The engine only scores,
 * filters and explains; it never writes new advice. Explanations are built from the matched
 * dimensions and the record's own text, so a result can always be traced back to the record.
 */
import type {
  Beard,
  BeardDensity,
  Density,
  FaceShape,
  FaceShapeInfo,
  Haircut,
  HairLength,
  HairType,
  HairTypeInfo,
  Profile,
  ProductType,
  Score,
  Source,
  Statement,
  T,
} from "../knowledge/types";
import { BEARD_DENSITY, LENGTHS } from "../knowledge/types";

export interface KnowledgeBase {
  haircuts: Haircut[];
  beards: Beard[];
  products: ProductType[];
  faceShapes: FaceShapeInfo[];
  hairTypes: HairTypeInfo[];
  sources: Source[];
}

export const WEIGHTS = {
  face: 0.28,
  hairType: 0.22,
  density: 0.12,
  thickness: 0.06,
  appearance: 0.14,
  time: 0.09,
  maintenance: 0.09,
} as const;

export interface ScoredHaircut {
  haircut: Haircut;
  score: number; // 0–100
  breakdown: Record<keyof typeof WEIGHTS, number>;
  reasons: T[];
  cautions: T[];
}

export interface ProductPick {
  product: ProductType;
  reasons: T[];
}

export interface Consultation {
  haircuts: ScoredHaircut[];
  excluded: { id: string; reason: T }[];
  beard: { primary: Beard; alternative?: Beard; reasons: T[] } | null;
  beardNote?: T;
  products: {
    shampoo: ProductPick | null;
    conditioner: ProductPick | null;
    conditionerNote?: T;
    styling: ProductPick | null;
    finishing: ProductPick | null;
    beard: ProductPick[];
  };
  routine: { morning: T[]; evening: T[]; weekly: T[] };
  barberSummary: T;
  needsConfirmation: T[];
  engineVersion: string;
}

export const ENGINE_VERSION = "1.0.0";

const s3 = (x: Score | undefined) => (x ?? 0) / 3;
const idx = <X extends string>(arr: readonly X[], v: X) => arr.indexOf(v);

/* ---------------------------------------------------------------- labels for explanations */
const FACE_LABEL: Record<FaceShape, T> = {
  oval: { sq: "fytyrë ovale", en: "an oval face" },
  round: { sq: "fytyrë të rrumbullakët", en: "a round face" },
  square: { sq: "fytyrë katrore", en: "a square face" },
  rectangle: { sq: "fytyrë të zgjatur", en: "a rectangle face" },
  heart: { sq: "fytyrë zemër", en: "a heart-shaped face" },
  diamond: { sq: "fytyrë diamant", en: "a diamond face" },
};
const HAIR_LABEL: Record<HairType, T> = {
  straight: { sq: "flokë të drejtë", en: "straight hair" },
  wavy: { sq: "flokë me valë", en: "wavy hair" },
  curly: { sq: "kaçurrela", en: "curly hair" },
  coily: { sq: "flokë shumë kaçurrela", en: "coily hair" },
};
const DENSITY_LABEL: Record<Density, T> = {
  low: { sq: "dendësi të ulët", en: "low density" },
  medium: { sq: "dendësi mesatare", en: "medium density" },
  high: { sq: "dendësi të lartë", en: "high density" },
};
const tt = (sq: string, en: string): T => ({ sq, en });

/** a conditional statement applies when every listed field contains the customer's value */
export function applies(st: Statement, p: Profile): boolean {
  const w = st.when;
  if (!w) return true;
  return (!w.density || w.density.includes(p.density)) && (!w.scalp || w.scalp.includes(p.scalp)) &&
    (!w.faceShape || w.faceShape.includes(p.faceShape)) && (!w.hairType || w.hairType.includes(p.hairType)) &&
    (!w.thickness || w.thickness.includes(p.thickness));
}

/* ---------------------------------------------------------------- haircuts */
export function scoreHaircut(cut: Haircut, p: Profile): ScoredHaircut | { excluded: T } {
  const face = cut.faceShapes[p.faceShape];
  if (cut.hairTypes[p.hairType] === 0)
    return { excluded: tt(`Nuk përshtatet me ${HAIR_LABEL[p.hairType].sq}.`, `Not suited to ${HAIR_LABEL[p.hairType].en}.`) };
  if (cut.density[p.density] === 0)
    return { excluded: tt(`Kërkon më shumë dendësi se ${DENSITY_LABEL[p.density].sq}.`, `Needs more than ${DENSITY_LABEL[p.density].en}.`) };
  if (face === 0 && p.faceShapeConfirmed)
    return { excluded: tt(`Zakonisht nuk i shkon ${FACE_LABEL[p.faceShape].sq}.`, `Usually not flattering on ${FACE_LABEL[p.faceShape].en}.`) };

  const appearance = p.appearance.length
    ? Math.max(...p.appearance.map((a) => s3(cut.appearance[a] ?? 1)))
    : 2 / 3;
  const time = p.stylingMinutes >= cut.stylingMinutes ? 1 : Math.max(0, 1 - (cut.stylingMinutes - p.stylingMinutes) / Math.max(cut.stylingMinutes, 1));
  let maintenance = 1;
  if (p.maxBarberWeeks) maintenance = cut.barberWeeks[1] >= p.maxBarberWeeks ? 1 : cut.barberWeeks[1] / p.maxBarberWeeks;
  if (p.lifestyle === "busy") maintenance *= cut.maintenance >= 4 ? 0.4 : cut.maintenance === 3 ? 0.8 : 1;

  const breakdown = {
    face: s3(face),
    hairType: s3(cut.hairTypes[p.hairType]),
    density: s3(cut.density[p.density]),
    thickness: s3(cut.thickness[p.thickness]),
    appearance,
    time,
    maintenance,
  };
  // an unconfirmed face shape counts half; the rest of the weight is shared out
  const w = { ...WEIGHTS } as Record<keyof typeof WEIGHTS, number>;
  if (!p.faceShapeConfirmed) {
    const spare = w.face / 2;
    w.face /= 2;
    const others = (Object.keys(w) as (keyof typeof w)[]).filter((k) => k !== "face");
    const sum = others.reduce((a, k) => a + w[k], 0);
    others.forEach((k) => (w[k] += (spare * w[k]) / sum));
  }
  let score = (Object.keys(w) as (keyof typeof w)[]).reduce((a, k) => a + w[k] * breakdown[k], 0);

  const reasons: T[] = [];
  const cautions: T[] = [];
  if (face === 3) reasons.push(tt(`I shkon shumë mirë ${FACE_LABEL[p.faceShape].sq}.`, `Works very well with ${FACE_LABEL[p.faceShape].en}.`));
  if (cut.hairTypes[p.hairType] === 3) reasons.push(tt(`Funksionon natyrshëm me ${HAIR_LABEL[p.hairType].sq}.`, `Works naturally with ${HAIR_LABEL[p.hairType].en}.`));
  if (cut.density[p.density] === 3) reasons.push(tt(`E mbështet mirë ${DENSITY_LABEL[p.density].sq}.`, `Suits ${DENSITY_LABEL[p.density].en}.`));
  if (time === 1 && cut.stylingMinutes === 0) reasons.push(tt("Nuk ka nevojë për stilim.", "No styling needed."));
  else if (time === 1)
    reasons.push(tt(`Stilohet në rreth ${cut.stylingMinutes} ${cut.stylingMinutes === 1 ? "minutë" : "minuta"}, brenda kohës që ke.`, `Styles in about ${cut.stylingMinutes} ${cut.stylingMinutes === 1 ? "minute" : "minutes"}, within your time.`));
  else cautions.push(tt(`Kërkon rreth ${cut.stylingMinutes} minuta stilim, më shumë se sa ke zgjedhur.`, `Needs about ${cut.stylingMinutes} minutes of styling, more than you chose.`));
  if (appearance === 1 && p.appearance.length) reasons.push(tt("Përputhet me pamjen që kërkon.", "Matches the look you want."));
  if (face === 1) cautions.push(tt(`Me ${FACE_LABEL[p.faceShape].sq} funksionon, por kërkon kujdes te proporcionet.`, `Can work with ${FACE_LABEL[p.faceShape].en}, with care over proportions.`));

  if (idx(LENGTHS, p.length) < idx(LENGTHS, cut.minLength)) {
    score *= 0.9;
    cautions.push(tt("Flokët e tu janë ende shumë të shkurtër për këtë stil; duhet t'i lësh të rriten.", "Your hair is currently too short for this style; it needs to grow first."));
  }
  const hl = (cut.hairlineCaution ?? []).filter((h) => p.hairline.includes(h));
  if (hl.length) {
    score *= 0.85;
    cautions.push(tt("Vija e flokëve (p.sh. tëmthat ose kaçurrela në ballë) e bën këtë stil më të vështirë; pyet berberin.", "Your hairline (for example temples or a front cowlick) makes this style harder; ask your barber."));
  }
  for (const n of cut.notSuitable) if (applies(n, p)) cautions.push(n.text);
  if (p.preferredStyle === cut.id) {
    score = Math.min(1, score + 0.05);
    reasons.push(tt("Është stili që ke zgjedhur vetë.", "It is the style you chose yourself."));
  }
  return { haircut: cut, score: Math.round(score * 100), breakdown, reasons, cautions };
}

/* ---------------------------------------------------------------- beard */
function beardDensity(p: Profile): BeardDensity {
  return p.patchy && idx(BEARD_DENSITY, p.beardDensity) > idx(BEARD_DENSITY, "patchy") ? "patchy" : p.beardDensity;
}

export function recommendBeard(p: Profile, kb: KnowledgeBase): Consultation["beard"] {
  if (!p.wantsBeard || p.beardDensity === "none") return null;
  const d = idx(BEARD_DENSITY, beardDensity(p));
  const ranked = kb.beards
    .filter((b) => idx(BEARD_DENSITY, b.minDensity) <= d && b.faceShapes[p.faceShape] > 0)
    .map((b) => {
      const maint = b.maintenance <= p.beardMaintenance ? 1 : p.beardMaintenance / b.maintenance;
      const score = 0.6 * s3(b.faceShapes[p.faceShape]) + 0.4 * maint + (p.preferredBeard === b.id ? 0.08 : 0);
      return { b, score };
    })
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) return null;
  const primary = ranked[0].b;
  const reasons: T[] = [
    tt(`Rritja e mjekrës sate e mbështet këtë stil.`, `Your beard growth supports this style.`),
  ];
  if (primary.faceShapes[p.faceShape] === 3) reasons.push(tt(`I shkon ${FACE_LABEL[p.faceShape].sq}.`, `Flatters ${FACE_LABEL[p.faceShape].en}.`));
  if (primary.maintenance <= p.beardMaintenance) reasons.push(tt("Mirëmbajtja përputhet me kohën që do t'i kushtosh.", "The upkeep fits the effort you want to put in."));
  return { primary, alternative: ranked[1]?.b, reasons };
}

/* ---------------------------------------------------------------- products */
function suit(prod: ProductType, p: Profile): number {
  if (prod.hairTypes[p.hairType] === 0 || prod.thickness[p.thickness] === 0) return -1;
  if (prod.scalp && !prod.scalp.includes(p.scalp)) return -1;
  const concern = prod.concerns.filter((c) => p.concerns.includes(c)).length;
  return s3(prod.hairTypes[p.hairType]) + s3(prod.thickness[p.thickness]) + concern * 0.6;
}

function pickProduct(cands: ProductType[], p: Profile, extra?: (x: ProductType) => number): ProductType | null {
  const ranked = cands
    .map((x) => ({ x, s: suit(x, p) + (extra ? extra(x) : 0) }))
    .filter((r) => r.s >= 0)
    .sort((a, b) => b.s - a.s);
  return ranked[0]?.x ?? null;
}

function productReasons(prod: ProductType, p: Profile): T[] {
  const r: T[] = [prod.whatItDoes];
  if (prod.hairTypes[p.hairType] === 3) r.push(tt(`E përshtatshme për ${HAIR_LABEL[p.hairType].sq}.`, `Suited to ${HAIR_LABEL[p.hairType].en}.`));
  const c = prod.concerns.filter((x) => p.concerns.includes(x));
  if (c.length) r.push(tt("Adreson shqetësimin që zgjodhe.", "Addresses the concern you selected."));
  return r;
}

export function recommendProducts(p: Profile, top: Haircut | undefined, beard: Consultation["beard"], kb: KnowledgeBase): Consultation["products"] {
  const by = (cat: ProductType["category"]) => kb.products.filter((x) => x.category === cat);
  const shampoo = p.concerns.includes("dandruff")
    ? kb.products.find((x) => x.id === "shampoo-anti-dandruff") ?? null
    : pickProduct(by("shampoo").filter((x) => x.id !== "shampoo-anti-dandruff"), p, (x) => (x.scalp?.includes(p.scalp) ? 1 : 0));

  let conditioner: ProductType | null = null;
  let conditionerNote: T | undefined;
  const needsCond = p.length !== "buzz" || p.concerns.includes("dryness") || p.concerns.includes("frizz");
  if (needsCond) conditioner = pickProduct([...by("conditioner")], p);
  else conditionerNote = tt("Me flokë kaq të shkurtër, zakonisht mjafton shampoja.", "With hair this short, shampoo is usually enough.");

  const wanted = top?.products ?? [];
  const stylingCands = kb.products.filter((x) => x.category === "styling" && wanted.includes(x.id));
  const styling = top && top.stylingMinutes > 0 ? pickProduct(stylingCands, p, (x) => (wanted.length - wanted.indexOf(x.id)) * 0.15) : null;

  const lowVolume = p.concerns.includes("low_volume") || p.density === "low" || p.thickness === "fine";
  const finishCands = kb.products.filter((x) => (x.category === "finishing" || x.category === "prestyler") && (wanted.includes(x.id) || (lowVolume && x.id === "powder")));
  const finishing = top && top.stylingMinutes > 0 ? pickProduct(finishCands, p, (x) => (lowVolume && x.concerns.includes("low_volume") ? 0.5 : 0)) : null;

  const beardProducts = beard ? beard.primary.products.map((id) => kb.products.find((x) => x.id === id)).filter(Boolean) as ProductType[] : [];
  const pick = (x: ProductType | null) => (x ? { product: x, reasons: productReasons(x, p) } : null);
  return {
    shampoo: pick(shampoo),
    conditioner: pick(conditioner),
    conditionerNote,
    styling: pick(styling),
    finishing: pick(finishing),
    beard: beardProducts.map((x) => ({ product: x, reasons: [x.whatItDoes] })),
  };
}

/* ---------------------------------------------------------------- routine + barber summary */
function washFrequency(p: Profile): T {
  if (p.scalp === "oily") return tt("çdo ditë ose çdo dy ditë", "daily or every other day");
  if (p.hairType === "curly" || p.hairType === "coily" || p.scalp === "dry") return tt("1–2 herë në javë", "once or twice a week");
  return tt("2–3 herë në javë", "two or three times a week");
}

const noDot = (s: string) => s.replace(/\.\s*$/, "");

function routine(p: Profile, prods: Consultation["products"], top?: Haircut): Consultation["routine"] {
  const m: T[] = [];
  const e: T[] = [];
  const w: T[] = [];
  const f = washFrequency(p);
  const n = (x: ProductPick) => x.product.name;
  if (prods.shampoo) m.push(tt(`Larja (${f.sq}): ${n(prods.shampoo).sq}.`, `Wash (${f.en}): ${n(prods.shampoo).en}.`));
  if (prods.conditioner) m.push(tt(`Pas larjes: ${n(prods.conditioner).sq}, nga mesi te majat.`, `After washing: ${n(prods.conditioner).en}, mid-lengths to ends.`));
  if (prods.finishing?.product.category === "prestyler") m.push(tt(`Në flokë të lagur: ${n(prods.finishing).sq}.`, `On damp hair: ${n(prods.finishing).en}.`));
  if (top?.stylingSteps.length) m.push(...top.stylingSteps);
  if (prods.styling) m.push(tt(`Produkti yt: ${n(prods.styling).sq} (${noDot(prods.styling.product.amount.sq.toLowerCase())}).`, `Your product: ${n(prods.styling).en} (${noDot(prods.styling.product.amount.en.toLowerCase())}).`));
  if (prods.finishing && prods.finishing.product.category === "finishing") m.push(tt(`Në fund: ${n(prods.finishing).sq}.`, `To finish: ${n(prods.finishing).en}.`));
  for (const b of prods.beard.filter((x) => x.product.id !== "beard-wash"))
    m.push(tt(`Mjekra: ${n(b).sq} (${noDot(b.product.amount.sq.toLowerCase())}).`, `Beard: ${n(b).en} (${noDot(b.product.amount.en.toLowerCase())}).`));

  if (prods.styling?.product.id === "pomade-oil") e.push(tt("Në mbrëmje lan pomadën me shampo pastruese, dy herë.", "In the evening, wash out the pomade with clarifying shampoo, twice."));
  else if (prods.styling) e.push(tt("Mos fli me shumë produkt në flokë; shpëlaje nëse e ke përdorur shumë.", "Don't sleep with a lot of product in; rinse it out if you used a lot."));
  if (prods.beard.length) e.push(tt("Krihe mjekrën dhe kontrollo vijat.", "Comb your beard and check the lines."));
  if (prods.beard.some((x) => x.product.id === "beard-wash")) w.push(tt("Shampo mjekre 2–3 herë në javë.", "Beard shampoo two or three times a week."));
  if (p.concerns.includes("dryness") || p.hairType === "curly" || p.hairType === "coily") w.push(tt("Maskë flokësh 1 herë në javë.", "A hair mask once a week."));
  if (top) w.push(tt(`Te berberi çdo ${top.barberWeeks[0]}–${top.barberWeeks[1]} javë.`, `See your barber every ${top.barberWeeks[0]}–${top.barberWeeks[1]} weeks.`));
  return { morning: m, evening: e, weekly: w };
}

function barberSummary(p: Profile, cuts: ScoredHaircut[], beard: Consultation["beard"]): T {
  const top = cuts[0]?.haircut;
  const alt = cuts.slice(1).map((c) => c.haircut.name);
  const parts = {
    sq: [
      `Profili: ${HAIR_LABEL[p.hairType].sq}, ${DENSITY_LABEL[p.density].sq}, ${FACE_LABEL[p.faceShape].sq}${p.faceShapeConfirmed ? "" : " (e pakonfirmuar)"}.`,
      top ? `Prerja e zgjedhur: ${top.name.sq}. ${top.barberNotes.sq}` : "",
      alt.length ? `Alternativa: ${alt.map((a) => a.sq).join(", ")}.` : "",
      beard ? `Mjekra: ${beard.primary.name.sq}, ${beard.primary.length.sq}. ${beard.primary.trimming.sq}` : "",
    ],
    en: [
      `Profile: ${HAIR_LABEL[p.hairType].en}, ${DENSITY_LABEL[p.density].en}, ${FACE_LABEL[p.faceShape].en}${p.faceShapeConfirmed ? "" : " (unconfirmed)"}.`,
      top ? `Chosen cut: ${top.name.en}. ${top.barberNotes.en}` : "",
      alt.length ? `Alternatives: ${alt.map((a) => a.en).join(", ")}.` : "",
      beard ? `Beard: ${beard.primary.name.en}, ${beard.primary.length.en}. ${beard.primary.trimming.en}` : "",
    ],
  };
  return { sq: parts.sq.filter(Boolean).join(" "), en: parts.en.filter(Boolean).join(" ") };
}

/* ---------------------------------------------------------------- entry point */
export function recommend(p: Profile, kb: KnowledgeBase, count = 3): Consultation {
  const excluded: Consultation["excluded"] = [];
  const scored: ScoredHaircut[] = [];
  for (const cut of kb.haircuts) {
    const r = scoreHaircut(cut, p);
    if ("excluded" in r) excluded.push({ id: cut.id, reason: r.excluded });
    else scored.push(r);
  }
  scored.sort((a, b) => b.score - a.score || a.haircut.maintenance - b.haircut.maintenance);
  const haircuts = scored.slice(0, count);
  const beard = recommendBeard(p, kb);
  const products = recommendProducts(p, haircuts[0]?.haircut, beard, kb);
  const needsConfirmation: T[] = [];
  if (!p.faceShapeConfirmed)
    needsConfirmation.push(tt("Konfirmo formën e fytyrës që rekomandimet të jenë më të sakta.", "Confirm your face shape to make the recommendations more accurate."));
  return {
    haircuts,
    excluded,
    beard,
    beardNote: !p.wantsBeard ? tt("Nuk zgjodhe mjekër, ndaj nuk ka rekomandim mjekre.", "You chose no beard, so there is no beard recommendation.") : beard ? undefined : tt("Nuk gjetëm stil mjekre që përputhet me rritjen dhe fytyrën; flit me berberin.", "No beard style matched your growth and face shape; talk to your barber."),
    products,
    routine: routine(p, products, haircuts[0]?.haircut),
    barberSummary: barberSummary(p, haircuts, beard),
    needsConfirmation,
    engineVersion: ENGINE_VERSION,
  };
}

export type { HairLength };
