import { redirect } from "next/navigation";
import { SEED_KB } from "@/knowledge";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const s = await getSession();
  if (!s) redirect("/api/auth/login");
  if (s.role === "customer") redirect("/");
  const supa = db();
  const count = async (t: string, approved = false) => {
    let q = supa.from(t).select("*", { count: "exact", head: true });
    if (approved) q = q.eq("status", "approved");
    return (await q).count ?? 0;
  };
  const [cuts, beards, prods, customers, active, consults] = await Promise.all([
    count("haircuts", true), count("beards", true), count("product_types", true), count("profiles"),
    supa.from("entitlements").select("*", { count: "exact", head: true }).eq("valid", true).then((r) => r.count ?? 0), count("consultations"),
  ]);
  const { data: recent } = await supa.from("consultations").select("id, created_at, face_shape_final, profiles(display_name, email)").order("created_at", { ascending: false }).limit(20);
  const toVerify = SEED_KB.sources.filter((x) => x.status === "to_verify");

  return (
    <main className="mx-auto max-w-6xl px-6 pt-6">
      <p className="eyebrow">Admin</p>
      <h1 className="display mt-2 text-5xl">Paneli</h1>
      <div className="mt-10 grid grid-cols-2 gap-px bg-stone-2 md:grid-cols-6">
        {[["Prerje (aprovuar)", cuts || `${SEED_KB.haircuts.length} seed`], ["Mjekra", beards || `${SEED_KB.beards.length} seed`], ["Produkte", prods || `${SEED_KB.products.length} seed`],
          ["Klientë", customers], ["Akses aktiv", active], ["Konsulta", consults]].map(([k, v]) => (
          <div key={String(k)} className="bg-paper p-5"><p className="text-[11px] uppercase tracking-[0.2em] text-stone-3">{k}</p><p className="display mt-2 text-4xl">{v}</p></div>
        ))}
      </div>
      <h2 className="mt-14 text-[13px] uppercase tracking-[0.2em]">Konsultat e fundit</h2>
      <table className="mt-4 w-full text-left text-[14px]">
        <thead className="text-stone-3"><tr><th className="py-2">Data</th><th>Klienti</th><th>Fytyra</th><th /></tr></thead>
        <tbody>
          {(recent ?? []).map((c) => {
            const pr = c.profiles as unknown as { display_name: string | null; email: string | null } | null;
            return (
              <tr key={c.id} className="border-t hair">
                <td className="py-3">{new Date(c.created_at).toLocaleDateString("sq-AL")}</td>
                <td>{pr?.display_name ?? pr?.email ?? "—"}</td><td>{c.face_shape_final}</td>
                <td><a className="underline" href={`/results/${c.id}`}>Hap</a></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h2 className="mt-14 text-[13px] uppercase tracking-[0.2em]">Burime për t&apos;u verifikuar para lançimit</h2>
      <ul className="mt-4 list-disc pl-5 text-[14px]">{toVerify.map((x) => <li key={x.id}>{x.publisher}: <a className="underline" href={x.url}>{x.title}</a></li>)}</ul>
      <p className="mt-10 text-[13px] text-stone-3">Redaktimi i regjistrave (prerje, mjekra, produkte) bëhet në fazën 7. Deri atëherë: Supabase → Table editor, kolona <code>data</code> + <code>status=approved</code>.</p>
    </main>
  );
}
