/**
 * Barber Luka knowledge base: shared types.
 *
 * Every record separates three kinds of statement (brief, section 11):
 *  - "verified":     a fact backed by a cited source (dermatology, hair science).
 *  - "professional": a barbering recommendation (Barber Luka's professional judgement).
 *  - "subjective":   a style preference that depends on taste.
 *
 * Customer-facing text is bilingual: Albanian (sq) and English (en).
 */

export type Lang = "sq" | "en";
export type T = { sq: string; en: string };

export const FACE_SHAPES = ["oval", "round", "square", "rectangle", "heart", "diamond"] as const;
export type FaceShape = (typeof FACE_SHAPES)[number];

export const HAIR_TYPES = ["straight", "wavy", "curly", "coily"] as const;
export type HairType = (typeof HAIR_TYPES)[number];

export const THICKNESS = ["fine", "medium", "thick"] as const;
export type Thickness = (typeof THICKNESS)[number];

export const DENSITY = ["low", "medium", "high"] as const;
export type Density = (typeof DENSITY)[number];

/** Current length on top. buzz < 1 cm, short 1–5 cm, medium 5–10 cm, long > 10 cm. */
export const LENGTHS = ["buzz", "short", "medium", "long"] as const;
export type HairLength = (typeof LENGTHS)[number];

export const SCALP = ["normal", "oily", "dry", "sensitive"] as const;
export type Scalp = (typeof SCALP)[number];

export const CONCERNS = ["dandruff", "dryness", "frizz", "low_volume", "oiliness"] as const;
export type Concern = (typeof CONCERNS)[number];

export const APPEARANCE = ["professional", "modern", "classic", "casual", "fashionable"] as const;
export type Appearance = (typeof APPEARANCE)[number];

export const HAIRLINE = ["straight", "rounded", "widows_peak", "receding_temples", "cowlick_front", "cowlick_crown"] as const;
export type Hairline = (typeof HAIRLINE)[number];

export const BEARD_DENSITY = ["none", "patchy", "low", "medium", "high"] as const;
export type BeardDensity = (typeof BEARD_DENSITY)[number];

export const FINISH = ["matte", "natural", "shiny"] as const;
export type Finish = (typeof FINISH)[number];

/** 0 = not recommended, 1 = possible with care, 2 = good, 3 = excellent. */
export type Score = 0 | 1 | 2 | 3;

export type Evidence = "verified" | "professional" | "subjective";

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url?: string;
  /** verified: checked against the live page. to_verify: reputable source, page not yet checked. internal: Barber Luka's own professional practice. */
  status: "verified" | "to_verify" | "internal";
}

export interface Statement {
  text: T;
  evidence: Evidence;
  sources: string[]; // Source ids
  /** show this statement only when the customer's profile matches every listed field */
  when?: Partial<{ density: Density[]; scalp: Scalp[]; faceShape: FaceShape[]; hairType: HairType[]; thickness: Thickness[] }>;
}

export interface Haircut {
  id: string;
  name: T;
  description: T;
  faceShapes: Record<FaceShape, Score>;
  hairTypes: Record<HairType, Score>;
  density: Record<Density, Score>;
  thickness: Record<Thickness, Score>;
  appearance: Partial<Record<Appearance, Score>>;
  /** minimum length the customer needs on top to get this cut today */
  minLength: HairLength;
  recommendedLength: T;
  maintenance: 1 | 2 | 3 | 4 | 5; // 1 = very easy
  stylingMinutes: number;
  products: string[]; // ProductType ids, best first
  barberWeeks: [number, number];
  barberNotes: T; // instructions the customer can show to the barber
  stylingSteps: T[];
  notSuitable: Statement[];
  hairlineCaution?: Hairline[];
  referencePhotos: string[]; // storage paths, uploaded from the admin dashboard
  sources: string[];
}

export interface Beard {
  id: string;
  name: T;
  description: T;
  faceShapes: Record<FaceShape, Score>;
  minDensity: BeardDensity;
  length: T;
  lengthMm: [number, number];
  maintenance: 1 | 2 | 3 | 4 | 5;
  trimming: T;
  styling: T;
  products: string[];
  sources: string[];
}

export type ProductCategory =
  | "styling"
  | "finishing"
  | "prestyler"
  | "shampoo"
  | "conditioner"
  | "treatment"
  | "beard";

export interface ProductType {
  id: string;
  name: T;
  category: ProductCategory;
  whatItDoes: T;
  hairTypes: Record<HairType, Score>;
  thickness: Record<Thickness, Score>;
  concerns: Concern[];
  scalp?: Scalp[]; // shampoos and treatments
  whenToUse: T;
  amount: T;
  howToApply: T;
  finish: Finish | null;
  hold: 0 | 1 | 2 | 3 | 4 | 5 | null;
  notRecommended: Statement[];
  examples: { brand: string; product: string; status: "verified" | "to_verify" }[];
  sources: string[];
}

export interface FaceShapeInfo {
  id: FaceShape;
  name: T;
  characteristics: T;
  complements: T;
  lessSuitable: T;
  volumeAndLength: T;
  styling: T;
}

export interface HairTypeInfo {
  id: HairType;
  name: T;
  behaviour: T;
  techniques: T;
  products: T;
}

/* ---------------------------------------------------------------- customer profile */

export interface Profile {
  age?: number;
  profession?: string;
  lifestyle?: "active" | "busy" | "relaxed";
  stylingMinutes: number; // daily time the customer is willing to spend
  maxBarberWeeks?: number; // how often they are willing to visit
  appearance: Appearance[];
  preferredStyle?: string; // haircut id, optional

  hairType: HairType;
  thickness: Thickness;
  density: Density;
  length: HairLength;
  scalp: Scalp;
  concerns: Concern[];
  hairline: Hairline[];

  faceShape: FaceShape;
  faceShapeConfirmed: boolean;

  beardDensity: BeardDensity;
  patchy: boolean;
  wantsBeard: boolean;
  preferredBeard?: string;
  beardMaintenance: 1 | 2 | 3 | 4 | 5; // effort they accept
}
