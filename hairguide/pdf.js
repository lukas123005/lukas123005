// guide_sq.html / guide_en.html -> PDFs, and reports pages whose content overflows
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const lang of ['sq', 'en']) {
    const p = await b.newPage();
    await p.goto('file://' + path.join(__dirname, `guide_${lang}.html`), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((el, i) => {
      const r = el.getBoundingClientRect(); let maxB = 0;
      el.querySelectorAll('*').forEach(c => { if (c.classList.contains('folio') || c.closest('.folio')) return; const cr = c.getBoundingClientRect(); if (cr.height) maxB = Math.max(maxB, cr.bottom - r.top); });
      return [i + 1, Math.round(maxB)];
    }).filter(([i, m]) => m > 9 * 96 - 0.42 * 96));
    console.log(lang, 'overflow pages:', JSON.stringify(over));
    const name = lang === 'sq' ? 'Udhezuesi_i_Flokeve_SQ.pdf' : 'The_Hair_Guide_EN.pdf';
    await p.pdf({ path: path.join(__dirname, name), width: '6in', height: '9in', printBackground: true });
  }
  await b.close();
})();
