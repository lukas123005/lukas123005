import { notFound, redirect } from "next/navigation";
import type { Consultation } from "@/engine/recommend";
import type { Lang } from "@/knowledge/types";
import ResultsView from "@/components/ResultsView";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Results({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  const s = await getSession();
  if (!s) redirect("/api/auth/login");
  const { id } = await params;
  const lang: Lang = (await searchParams).lang === "en" ? "en" : "sq";
  let q = db().from("consultations").select("results, created_at, user_id").eq("id", id);
  if (s.role === "customer") q = q.eq("user_id", s.uid);
  const { data } = await q.maybeSingle();
  if (!data?.results) notFound();
  return <ResultsView r={data.results as Consultation} lang={lang} date={data.created_at} />;
}
