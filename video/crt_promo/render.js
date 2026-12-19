// node render.js [--stills t1 t2 ...] | [--from F --to F --out dir]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FPS = 30, PORT = process.env.PORT || 8765;
(async () => {
  const args = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(`http://127.0.0.1:${PORT}/index.html`);
  await p.waitForFunction(() => window.ready).then(() => p.evaluate(() => window.ready));
  if (args[0] === '--stills') {
    for (const t of args.slice(1)) { await p.evaluate(t => window.renderAt(t), +t); await p.screenshot({ path: `stills/s_${t}.jpg`, type: 'jpeg', quality: 90 }); console.log('still', t); }
  } else {
    const get = k => +args[args.indexOf(k) + 1]; const from = get('--from'), to = get('--to'), out = args[args.indexOf('--out') + 1];
    fs.mkdirSync(out, { recursive: true });
    const t0 = Date.now();
    for (let f = from; f < to; f++) {
      await p.evaluate(t => window.renderAt(t), f / FPS);
      await p.screenshot({ path: path.join(out, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
      if (f % 30 === 0) console.log(`frame ${f} (${((Date.now() - t0) / (f - from + 1)).toFixed(0)} ms/f)`);
    }
  }
  await b.close();
})();
