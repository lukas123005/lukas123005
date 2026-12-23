const STEPS = [
  ["01", "Profili", "Mosha, puna, stili i jetës dhe sa kohë ke në mëngjes."],
  ["02", "Flokët & fytyra", "Lloji, dendësia, trashësia, lëkura e kokës, forma e fytyrës."],
  ["03", "Foto (opsionale)", "Me pëlqimin tënd, për ta konfirmuar formën e fytyrës. I fshin kur të duash."],
  ["04", "Rezultati", "3 prerje, mjekra, shampo, kondicioner, produkte dhe rutina ditore. PDF për berberin."],
];

export default function Home() {
  const checkout = process.env.WHOP_CHECKOUT_URL ?? "#";
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-10 md:grid-cols-[1.3fr_1fr] md:pt-20">
        <div>
          <p className="eyebrow mb-6">Konsulenti personal i flokëve & grooming</p>
          <h1 className="display text-[56px] leading-[0.95] md:text-[92px]">Prerja e duhur.<br /><em className="text-stone-3">Për ty.</em></h1>
          <p className="mt-8 max-w-md text-[17px] leading-relaxed text-stone-4">
            Përgjigju pyetjeve për flokët, fytyrën dhe stilin tënd. Merr rekomandime nga baza profesionale e të dhënave e Barber Luka,
            me arsyen pas çdo zgjedhjeje.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a className="btn" href={checkout}>Bli aksesin</a>
            <a className="btn btn-ghost" href="/api/auth/login">Kam blerë, hyr me Whop</a>
            <a className="self-center text-[12px] uppercase tracking-[0.22em] underline" href="/demo">Shiko një shembull</a>
          </div>
        </div>
        <div className="relative aspect-[4/5] bg-ink text-paper">
          <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden>
            <g fill="none" stroke="#f6f5f2" strokeWidth="1.2" opacity=".9">
              <path d="M200 70c-70 0-112 48-112 128 0 40 6 78 18 112 18 52 52 92 94 92s76-40 94-92c12-34 18-72 18-112 0-80-42-128-112-128z" />
              <path d="M92 190c10-70 52-104 108-104s98 34 108 104" strokeDasharray="3 5" />
              <line x1="70" y1="235" x2="330" y2="235" opacity=".4" />
              <line x1="70" y1="290" x2="330" y2="290" opacity=".4" />
              <line x1="200" y1="40" x2="200" y2="460" opacity=".25" />
            </g>
            <text x="28" y="470" fill="#8a8780" fontSize="11" letterSpacing="3">FAQE · NOFULL · BALLË · PROPORCION</text>
          </svg>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6">
        <div className="rule" />
        <div className="grid gap-10 py-14 md:grid-cols-4">
          {STEPS.map(([n, t, d]) => (
            <div key={n}>
              <p className="display text-5xl text-stone-2">{n}</p>
              <h3 className="mt-3 text-[13px] uppercase tracking-[0.22em]">{t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-stone-4">{d}</p>
            </div>
          ))}
        </div>
        <div className="rule" />
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-3">
        <div>
          <p className="eyebrow mb-4">Pa hamendje</p>
          <p className="display text-3xl leading-tight">Çdo rekomandim vjen nga një regjistrim i aprovuar, me burim.</p>
        </div>
        <p className="text-[15px] leading-relaxed text-stone-4">
          Ndajmë qartë faktet e verifikuara, rekomandimet profesionale të berberit dhe preferencat e stilit. Nuk shpikim përbërës produktesh
          dhe nuk premtojmë rezultate mjekësore.
        </p>
        <p className="text-[15px] leading-relaxed text-stone-4">
          Fotot janë opsionale, ruhen privatisht dhe i fshin me një klik. Nuk gjenerojmë fotografi imagjinare të prerjeve.
        </p>
      </section>
    </main>
  );
}
