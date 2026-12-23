import ResultsView from "@/components/ResultsView";
import { recommend } from "@/engine/recommend";
import { SEED_KB } from "@/knowledge";
import type { Lang } from "@/knowledge/types";

export const dynamic = "force-dynamic";

/** Public sample result (fictional profile) used as visual concept and marketing preview. */
export default async function Demo({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang: Lang = (await searchParams).lang === "en" ? "en" : "sq";
  const r = recommend({ age: 28, profession: "Office", lifestyle: "busy", stylingMinutes: 5, appearance: ["professional", "modern"],
    hairType: "wavy", thickness: "medium", density: "medium", length: "short", scalp: "normal", concerns: [], hairline: [],
    faceShape: "round", faceShapeConfirmed: true, beardDensity: "medium", patchy: false, wantsBeard: true, beardMaintenance: 3 }, SEED_KB);
  return <ResultsView r={r} lang={lang} date={new Date().toISOString()} demo />;
}
