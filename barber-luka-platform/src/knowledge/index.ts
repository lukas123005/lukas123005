import type { KnowledgeBase } from "../engine/recommend";
import { BEARDS } from "./beards";
import { FACE_SHAPE_GUIDE, HAIR_TYPE_GUIDE } from "./guides";
import { HAIRCUTS } from "./haircuts";
import { PRODUCTS } from "./products";
import { SOURCES } from "./sources";

/** Seed knowledge base. In production the same records live in Postgres and are edited from /admin. */
export const SEED_KB: KnowledgeBase = {
  haircuts: HAIRCUTS,
  beards: BEARDS,
  products: PRODUCTS,
  faceShapes: FACE_SHAPE_GUIDE,
  hairTypes: HAIR_TYPE_GUIDE,
  sources: SOURCES,
};
