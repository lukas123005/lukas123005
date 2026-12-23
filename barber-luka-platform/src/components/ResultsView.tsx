import type { Consultation } from "@/engine/recommend";
import type { Lang, T } from "@/knowledge/types";
import PrintButton from "@/app/results/[id]/PrintButton";

const L = {
  sq: { top: "Prerjet e rekomanduara", why: "Pse", care: "Kujdes", beard: "Mjekra", products: "Produktet", routine: "Rutina", morning: "Mëngjes", evening: "Mbrëmje", weekly: "Çdo javë", barber: "Për berberin", length: "Gjatësia", every: "Te berberi", weeks: "javë", alt: "Alternativa", shampoo: "Shampo", conditioner: "Kondicioner", styling: "Stilim", finishing: "Përfundim", how: "Si", amount: "Sasia", match: "përputhje", min: "min stilim" },
  en: { top: "Recommended haircuts", why: "Why", care: "Note", beard: "Beard", products: "Products", routine: "Routine", morning: "Morning", evening: "Evening", weekly: "Weekly", barber: "For your barber", length: "Length", every: "Barber visits", weeks: "weeks", alt: "Alternative", shampoo: "Shampoo", conditioner: "Conditioner", styling: "Styling", finishing: "Finishing", how: "How", amount: "Amount", match: "match", min: "min styling" },
};

export default function ResultsView({ r, lang, date, demo }: { r: Consultation; lang: Lang; date: string; demo?: boolean }) {
  const t = (x: T) => x[lang];
  const l = L[lang];
  const P = r.products;
  return (
    <main className="mx-auto max-w-4xl px-6 pt-6">
      <div className="no-print mb-10 flex items-center justify-between">
        <a className="eyebrow underline" href={`?lang=${lang === "sq" ? "en" : "sq"}`}>{lang === "sq" ? "English" : "Shqip"}</a>
        <PrintButton label={lang === "sq" ? "Shkarko PDF" : "Download PDF"} />
      </div>
      {demo && <p className="no-print mb-6 border border-ink p-4 text-[14px]">{lang === "sq" ? "Shembull me një profil fiktiv: 28 vjeç, punë zyre, flokë me valë, fytyrë e rrumbullakët, 5 minuta në mëngjes." : "Example with a fictional profile: 28, office job, wavy hair, round face, 5 minutes in the morning."}</p>}
      <p className="eyebrow">Barber Luka · {new Date(date).toLocaleDateString(lang === "sq" ? "sq-AL" : "en-GB")}</p>
      <h1 className="display mt-3 text-6xl">{l.top}</h1>

      {r.needsConfirmation.map((n, i) => <p key={i} className="mt-6 border-l-2 border-ink pl-4 text-[15px]">{t(n)}</p>)}

      <div className="mt-10 space-y-0">
        {r.haircuts.map((h, i) => (
          <section key={h.haircut.id} className="grid gap-6 border-t border-ink py-10 md:grid-cols-[120px_1fr]">
            <div>
              <p className="display text-6xl text-stone-2">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-2 text-[12px] uppercase tracking-[0.2em] text-stone-3">{h.score}% {l.match}</p>
            </div>
            <div>
              <h2 className="display text-4xl">{t(h.haircut.name)}</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-stone-4">{t(h.haircut.description)}</p>
              <dl className="mt-6 grid grid-cols-3 gap-4 border-y hair py-4 text-[13px]">
                <div><dt className="text-stone-3">{l.length}</dt><dd>{t(h.haircut.recommendedLength)}</dd></div>
                <div><dt className="text-stone-3">{l.every}</dt><dd>{h.haircut.barberWeeks[0]}–{h.haircut.barberWeeks[1]} {l.weeks}</dd></div>
                <div><dt className="text-stone-3">{l.styling}</dt><dd>{h.haircut.stylingMinutes} {l.min}</dd></div>
              </dl>
              <p className="mt-6 text-[12px] uppercase tracking-[0.2em]">{l.why}</p>
              <ul className="mt-2 list-disc pl-5 text-[15px] leading-relaxed">{h.reasons.map((x, j) => <li key={j}>{t(x)}</li>)}</ul>
              {h.cautions.length > 0 && (
                <>
                  <p className="mt-4 text-[12px] uppercase tracking-[0.2em] text-stone-3">{l.care}</p>
                  <ul className="mt-2 list-disc pl-5 text-[14px] text-stone-4">{h.cautions.map((x, j) => <li key={j}>{t(x)}</li>)}</ul>
                </>
              )}
            </div>
          </section>
        ))}
      </div>

      {(r.beard || r.beardNote) && (
        <section className="border-t border-ink py-10">
          <p className="eyebrow">{l.beard}</p>
          {r.beard ? (
            <>
              <h2 className="display mt-2 text-4xl">{t(r.beard.primary.name)} <span className="text-stone-3 text-2xl">· {t(r.beard.primary.length)}</span></h2>
              <p className="mt-3 text-[16px] text-stone-4">{t(r.beard.primary.description)}</p>
              <ul className="mt-4 list-disc pl-5 text-[15px]">{r.beard.reasons.map((x, j) => <li key={j}>{t(x)}</li>)}</ul>
              <p className="mt-4 text-[14px]">{t(r.beard.primary.trimming)}</p>
              {r.beard.alternative && <p className="mt-2 text-[14px] text-stone-3">{l.alt}: {t(r.beard.alternative.name)}</p>}
            </>
          ) : <p className="mt-2 text-[15px]">{t(r.beardNote!)}</p>}
        </section>
      )}

      <section className="border-t border-ink py-10">
        <p className="eyebrow">{l.products}</p>
        <div className="mt-6 grid gap-px bg-stone-2 md:grid-cols-2">
          {([[l.shampoo, P.shampoo], [l.conditioner, P.conditioner], [l.styling, P.styling], [l.finishing, P.finishing], ...P.beard.map((b) => [l.beard, b] as const)] as const)
            .filter(([, x]) => x)
            .map(([label, x], i) => (
              <div key={i} className="bg-paper p-6">
                <p className="text-[11px] uppercase tracking-[0.22em] text-stone-3">{label}</p>
                <h3 className="display mt-1 text-2xl">{t(x!.product.name)}</h3>
                <p className="mt-2 text-[14px] text-stone-4">{t(x!.product.whatItDoes)}</p>
                <p className="mt-3 text-[13px]"><b className="font-medium">{l.amount}:</b> {t(x!.product.amount)}</p>
                <p className="text-[13px]"><b className="font-medium">{l.how}:</b> {t(x!.product.howToApply)}</p>
              </div>
            ))}
        </div>
        {P.conditionerNote && <p className="mt-4 text-[14px] text-stone-3">{t(P.conditionerNote)}</p>}
      </section>

      <section className="border-t border-ink py-10">
        <p className="eyebrow">{l.routine}</p>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          {([[l.morning, r.routine.morning], [l.evening, r.routine.evening], [l.weekly, r.routine.weekly]] as const).map(([k, items]) => (
            <div key={k}>
              <h3 className="text-[13px] uppercase tracking-[0.2em]">{k}</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14px] leading-relaxed">{items.map((x, j) => <li key={j}>{t(x)}</li>)}</ol>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-ink bg-ink p-8 text-paper">
        <p className="eyebrow">{l.barber}</p>
        <p className="mt-3 text-[15px] leading-relaxed">{t(r.barberSummary)}</p>
      </section>
    </main>
  );
}
