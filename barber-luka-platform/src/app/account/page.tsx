import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";
import DeleteData from "./DeleteData";

export const dynamic = "force-dynamic";

export default async function Account({ searchParams }: { searchParams: Promise<{ need?: string }> }) {
  const s = await getSession();
  const need = (await searchParams).need;
  const checkout = process.env.WHOP_CHECKOUT_URL ?? "#";
  if (!s)
    return (
      <main className="mx-auto max-w-3xl px-6 pt-10">
        <h1 className="display text-5xl">Llogaria</h1>
        <a className="btn mt-8" href="/api/auth/login">Hyr me Whop</a>
      </main>
    );
  const { data: list } = await db().from("consultations").select("id, created_at").eq("user_id", s.uid).order("created_at", { ascending: false });
  return (
    <main className="mx-auto max-w-3xl px-6 pt-10">
      <h1 className="display text-5xl">Llogaria</h1>
      {need === "payment" && (
        <div className="mt-8 border border-ink p-6">
          <p>Nuk gjetëm blerje aktive për llogarinë tënde Whop.</p>
          <a className="btn mt-4" href={checkout}>Bli aksesin</a>
          <p className="mt-3 text-[13px] text-stone-3">Nëse sapo bleve, prit pak sekonda dhe rifresko faqen.</p>
        </div>
      )}
      <h2 className="mt-12 text-[13px] uppercase tracking-[0.2em]">Konsultat e tua</h2>
      <ul className="mt-4 divide-y divide-stone-2 border-y hair">
        {(list ?? []).map((c) => (
          <li key={c.id} className="flex justify-between py-4">
            <span>{new Date(c.created_at).toLocaleDateString("sq-AL")}</span>
            <a className="underline" href={`/results/${c.id}`}>Shiko</a>
          </li>
        ))}
        {!list?.length && <li className="py-4 text-stone-3">Ende asnjë. <a className="underline" href="/start">Fillo konsultën</a></li>}
      </ul>
      <div className="mt-12 flex flex-wrap gap-4">
        <form action="/api/auth/logout" method="post"><button className="btn btn-ghost">Dil</button></form>
        <DeleteData />
      </div>
    </main>
  );
}
