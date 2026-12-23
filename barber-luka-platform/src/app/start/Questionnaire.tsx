"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Profile } from "@/knowledge/types";

type Opt<V> = { v: V; sq: string; hint?: string };

const Q = {
  lifestyle: [
    { v: "busy", sq: "I zënë" },
    { v: "active", sq: "Aktiv / sport" },
    { v: "relaxed", sq: "I qetë" },
  ] as Opt<Profile["lifestyle"]>[],
  minutes: [
    { v: 0, sq: "0 min", hint: "pa stilim" },
    { v: 2, sq: "2 min" },
    { v: 5, sq: "5 min" },
    { v: 10, sq: "10 min" },
    { v: 15, sq: "15+ min" },
  ] as Opt<number>[],
  weeks: [
    { v: 2, sq: "Çdo 2 javë" },
    { v: 3, sq: "Çdo 3 javë" },
    { v: 4, sq: "Çdo 4 javë" },
    { v: 6, sq: "Çdo 6+ javë" },
  ] as Opt<number>[],
  appearance: [
    { v: "professional", sq: "Profesionale" },
    { v: "modern", sq: "Moderne" },
    { v: "classic", sq: "Klasike" },
    { v: "casual", sq: "Casual" },
    { v: "fashionable", sq: "Në modë" },
  ] as Opt<Profile["appearance"][number]>[],
  hairType: [
    { v: "straight", sq: "I drejtë", hint: "bie rrafsh" },
    { v: "wavy", sq: "Me valë", hint: "formë S e lehtë" },
    { v: "curly", sq: "Kaçurrela", hint: "unaza të qarta" },
    { v: "coily", sq: "Shumë kaçurrela", hint: "spirale të ngushta" },
  ] as Opt<Profile["hairType"]>[],
  thickness: [
    { v: "fine", sq: "E hollë", hint: "fija mezi ndihet mes gishtave" },
    { v: "medium", sq: "Mesatare" },
    { v: "thick", sq: "E trashë", hint: "fija ndihet qartë" },
  ] as Opt<Profile["thickness"]>[],
  density: [
    { v: "low", sq: "E ulët", hint: "lëkura duket lehtë" },
    { v: "medium", sq: "Mesatare" },
    { v: "high", sq: "E lartë", hint: "lëkura nuk duket" },
  ] as Opt<Profile["density"]>[],
  length: [
    { v: "buzz", sq: "< 1 cm" },
    { v: "short", sq: "1–5 cm" },
    { v: "medium", sq: "5–10 cm" },
    { v: "long", sq: "> 10 cm" },
  ] as Opt<Profile["length"]>[],
  scalp: [
    { v: "normal", sq: "Normale" },
    { v: "oily", sq: "Me yndyrë", hint: "duket e yndyrshme brenda 1 dite" },
    { v: "dry", sq: "E thatë", hint: "shtrëngohet, kruhet" },
    { v: "sensitive", sq: "E ndjeshme", hint: "skuqet lehtë" },
  ] as Opt<Profile["scalp"]>[],
  concerns: [
    { v: "dandruff", sq: "Zbokth" },
    { v: "dryness", sq: "Thatësi" },
    { v: "frizz", sq: "Frizz" },
    { v: "low_volume", sq: "Pa volum" },
    { v: "oiliness", sq: "Yndyrë" },
  ] as Opt<Profile["concerns"][number]>[],
  hairline: [
    { v: "receding_temples", sq: "Tëmthat tërhiqen" },
    { v: "widows_peak", sq: "Majë në ballë (widow's peak)" },
    { v: "cowlick_front", sq: "Vorbull përpara" },
    { v: "cowlick_crown", sq: "Vorbull në kurorë" },
  ] as Opt<Profile["hairline"][number]>[],
  face: [
    { v: "oval", sq: "Ovale", hint: "pak më e gjatë se e gjerë, e balancuar" },
    { v: "round", sq: "E rrumbullakët", hint: "gjatësi ≈ gjerësi, nofull e butë" },
    { v: "square", sq: "Katrore", hint: "nofull me kënde, ballë i gjerë" },
    { v: "rectangle", sq: "E zgjatur", hint: "dukshëm më e gjatë se e gjerë" },
    { v: "heart", sq: "Zemër", hint: "ballë i gjerë, mjekër e ngushtë" },
    { v: "diamond", sq: "Diamant", hint: "mollëza të gjera, ballë dhe mjekër të ngushta" },
  ] as Opt<Profile["faceShape"]>[],
  beardDensity: [
    { v: "none", sq: "Nuk rritet" },
    { v: "low", sq: "E rrallë" },
    { v: "medium", sq: "Mesatare" },
    { v: "high", sq: "E dendur" },
  ] as Opt<Profile["beardDensity"]>[],
  beardMaintenance: [
    { v: 1, sq: "Minimale" },
    { v: 3, sq: "Mesatare" },
    { v: 5, sq: "Sa të duhet" },
  ] as Opt<Profile["beardMaintenance"]>[],
};

function Single<V>({ opts, value, onChange }: { opts: Opt<V>[]; value: V | undefined; onChange: (v: V) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {opts.map((o) => (
        <button key={String(o.v)} type="button" className="chip" aria-pressed={value === o.v} onClick={() => onChange(o.v)}>
          <span className="block">{o.sq}</span>
          {o.hint && <span className="block text-[12px] opacity-60">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function Multi<V>({ opts, value, onChange, max }: { opts: Opt<V>[]; value: V[]; onChange: (v: V[]) => void; max?: number }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {opts.map((o) => {
        const on = value.includes(o.v);
        return (
          <button key={String(o.v)} type="button" className="chip" aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o.v) : max && value.length >= max ? value : [...value, o.v])}>
            {o.sq}
          </button>
        );
      })}
    </div>
  );
}

const Field = ({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) => (
  <div className="border-t hair py-8">
    <p className="mb-1 text-[13px] uppercase tracking-[0.2em]">{label}</p>
    {note && <p className="mb-4 text-[14px] text-stone-3">{note}</p>}
    <div className={note ? "" : "mt-4"}>{children}</div>
  </div>
);

const STEPS = ["Profili", "Flokët", "Fytyra", "Mjekra", "Konfirmo"];

export default function Questionnaire() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [p, setP] = useState<Partial<Profile>>({ appearance: [], concerns: [], hairline: [], patchy: false, wantsBeard: true, faceShapeConfirmed: true });
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));

  const ready = [
    p.stylingMinutes !== undefined && (p.appearance?.length ?? 0) > 0,
    !!(p.hairType && p.thickness && p.density && p.length && p.scalp),
    !!p.faceShape,
    !!p.beardDensity && (p.beardDensity === "none" || p.beardMaintenance !== undefined || !p.wantsBeard),
    true,
  ];

  async function submit() {
    setBusy(true);
    setError("");
    const body = { ...p, beardMaintenance: p.beardMaintenance ?? 1, wantsBeard: p.beardDensity === "none" ? false : p.wantsBeard };
    const r = await fetch("/api/consultation", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) router.push(`/results/${j.id}`);
    else setError(j.error === "payment" ? "Aksesi nuk u gjet. Kontrollo blerjen në Whop." : "Diçka nuk shkoi. Kontrollo përgjigjet dhe provo përsëri.");
  }

  return (
    <div>
      <ol className="mb-10 flex gap-4 text-[11px] uppercase tracking-[0.22em]">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? "text-ink" : "text-stone-3"}>
            <span className="mr-2 display text-lg">{String(i + 1).padStart(2, "0")}</span>{s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <>
          <Field label="Mosha">
            <input type="number" min={12} max={100} className="w-32 border hair bg-white px-3 py-2" value={p.age ?? ""}
              onChange={(e) => set("age", e.target.value ? Number(e.target.value) : undefined)} />
          </Field>
          <Field label="Profesioni">
            <input className="w-full max-w-sm border hair bg-white px-3 py-2" value={p.profession ?? ""} maxLength={80}
              onChange={(e) => set("profession", e.target.value || undefined)} />
          </Field>
          <Field label="Stili i jetës"><Single opts={Q.lifestyle} value={p.lifestyle} onChange={(v) => set("lifestyle", v)} /></Field>
          <Field label="Sa kohë ke çdo mëngjes për flokët?"><Single opts={Q.minutes} value={p.stylingMinutes} onChange={(v) => set("stylingMinutes", v)} /></Field>
          <Field label="Sa shpesh mund të vish te berberi?"><Single opts={Q.weeks} value={p.maxBarberWeeks} onChange={(v) => set("maxBarberWeeks", v)} /></Field>
          <Field label="Çfarë pamje kërkon?" note="Deri në 3."><Multi opts={Q.appearance} value={p.appearance ?? []} onChange={(v) => set("appearance", v)} max={3} /></Field>
        </>
      )}

      {step === 1 && (
        <>
          <Field label="Lloji i flokëve" note="Shiko flokët kur thahen vetë, pa produkt."><Single opts={Q.hairType} value={p.hairType} onChange={(v) => set("hairType", v)} /></Field>
          <Field label="Trashësia e fijes"><Single opts={Q.thickness} value={p.thickness} onChange={(v) => set("thickness", v)} /></Field>
          <Field label="Dendësia" note="Sa flokë ke: shiko majën e kokës nën dritë."><Single opts={Q.density} value={p.density} onChange={(v) => set("density", v)} /></Field>
          <Field label="Gjatësia aktuale sipër"><Single opts={Q.length} value={p.length} onChange={(v) => set("length", v)} /></Field>
          <Field label="Lëkura e kokës"><Single opts={Q.scalp} value={p.scalp} onChange={(v) => set("scalp", v)} /></Field>
          <Field label="Shqetësime" note="Zgjidh sa të duash, ose asnjë."><Multi opts={Q.concerns} value={p.concerns ?? []} onChange={(v) => set("concerns", v)} /></Field>
          <Field label="Vija e flokëve dhe vorbullat"><Multi opts={Q.hairline} value={p.hairline ?? []} onChange={(v) => set("hairline", v)} /></Field>
        </>
      )}

      {step === 2 && (
        <>
          <Field label="Forma e fytyrës" note="Tërhiqi flokët prapa dhe shiko fytyrën në pasqyrë, drejt.">
            <Single opts={Q.face} value={p.faceShape} onChange={(v) => set("faceShape", v)} />
          </Field>
          <Field label="Sa i sigurt je?">
            <Single opts={[{ v: true, sq: "I sigurt" }, { v: false, sq: "Nuk jam i sigurt" }]} value={p.faceShapeConfirmed} onChange={(v) => set("faceShapeConfirmed", v)} />
          </Field>
          <p className="text-[14px] text-stone-3">Fotot për konfirmim mund t&apos;i ngarkosh pas rezultatit, me pëlqimin tënd.</p>
        </>
      )}

      {step === 3 && (
        <>
          <Field label="Si rritet mjekra?"><Single opts={Q.beardDensity} value={p.beardDensity} onChange={(v) => set("beardDensity", v)} /></Field>
          {p.beardDensity && p.beardDensity !== "none" && (
            <>
              <Field label="Ka zona bosh (patchy)?"><Single opts={[{ v: false, sq: "Jo" }, { v: true, sq: "Po" }]} value={p.patchy} onChange={(v) => set("patchy", v)} /></Field>
              <Field label="Do mjekër?"><Single opts={[{ v: true, sq: "Po" }, { v: false, sq: "Jo, rruhem" }]} value={p.wantsBeard} onChange={(v) => set("wantsBeard", v)} /></Field>
              {p.wantsBeard && <Field label="Sa mirëmbajtje pranon?"><Single opts={Q.beardMaintenance} value={p.beardMaintenance} onChange={(v) => set("beardMaintenance", v)} /></Field>}
            </>
          )}
        </>
      )}

      {step === 4 && (
        <div className="border-t hair py-8 text-[15px] leading-relaxed text-stone-4">
          <p>Kontrollo përgjigjet. Rekomandimet llogariten në server nga baza e të dhënave e aprovuar e Barber Luka.</p>
          {error && <p className="mt-4 text-ink">{error}</p>}
        </div>
      )}

      <div className="mt-6 flex justify-between border-t hair pt-8">
        <button type="button" className="btn btn-ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Mbrapa</button>
        {step < 4 ? (
          <button type="button" className="btn disabled:opacity-30" disabled={!ready[step]} onClick={() => setStep((s) => s + 1)}>Vazhdo</button>
        ) : (
          <button type="button" className="btn" disabled={busy} onClick={submit}>{busy ? "Duke llogaritur…" : "Shiko rezultatin"}</button>
        )}
      </div>
    </div>
  );
}
