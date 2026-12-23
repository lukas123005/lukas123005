const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const lang of ['sq', 'en']) {
    const p = await b.newPage();
    await p.goto('file://' + path.join(__dirname, `book_${lang}.html`), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((el, i) => {
      const r = el.getBoundingClientRect(); let maxB = 0; const nx = el.querySelector('.next');
      const limit = nx ? nx.getBoundingClientRect().top - r.top : 9 * 96 - 0.45 * 96;
      el.querySelectorAll('*').forEach(c => { if (c.closest('.folio') || c.closest('.next') || c.closest('.back')) return; const cr = c.getBoundingClientRect(); if (cr.height) maxB = Math.max(maxB, cr.bottom - r.top); });
      return [i + 1, el.id, Math.round(maxB - limit)];
    }).filter(x => x[2] > 0));
    console.log(lang, 'overflow:', JSON.stringify(over));
    const name = lang === 'sq' ? 'Konsulta_Personale_Barber_Luka_SQ.pdf' : 'Personal_Consultation_Barber_Luka_EN.pdf';
    await p.pdf({ path: path.join(__dirname, name), width: '6in', height: '9in', printBackground: true });
  }
  await b.close();
})();
