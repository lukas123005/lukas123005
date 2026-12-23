import { z } from "zod";
import { APPEARANCE, BEARD_DENSITY, CONCERNS, DENSITY, FACE_SHAPES, HAIR_TYPES, HAIRLINE, LENGTHS, SCALP, THICKNESS } from "../knowledge/types";

/** Questionnaire validation. Shared by the form (client) and the API (server). */
export const profileSchema = z.object({
  age: z.number().int().min(12).max(100).optional(),
  profession: z.string().max(80).optional(),
  lifestyle: z.enum(["active", "busy", "relaxed"]).optional(),
  stylingMinutes: z.number().int().min(0).max(30),
  maxBarberWeeks: z.number().int().min(1).max(12).optional(),
  appearance: z.array(z.enum(APPEARANCE)).max(3),
  preferredStyle: z.string().max(40).optional(),
  hairType: z.enum(HAIR_TYPES),
  thickness: z.enum(THICKNESS),
  density: z.enum(DENSITY),
  length: z.enum(LENGTHS),
  scalp: z.enum(SCALP),
  concerns: z.array(z.enum(CONCERNS)),
  hairline: z.array(z.enum(HAIRLINE)),
  faceShape: z.enum(FACE_SHAPES),
  faceShapeConfirmed: z.boolean(),
  beardDensity: z.enum(BEARD_DENSITY),
  patchy: z.boolean(),
  wantsBeard: z.boolean(),
  preferredBeard: z.string().max(40).optional(),
  beardMaintenance: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
});
