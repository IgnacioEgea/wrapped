// Genera public/og.png (1200×630). Requiere 'npm run preview' en marcha (puerto 4173) y Playwright.
// Uso: node scripts/make-og.cjs public/og.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, locale: 'es-ES' });
  await p.goto('http://localhost:4173/');
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    const cards = [...document.querySelectorAll('.stack .card')].map((c) => c.outerHTML).join('');
    document.body.innerHTML = `
    <style>
      body{margin:0;overflow:hidden}
      .og{position:relative;width:1200px;height:630px;background:radial-gradient(90% 120% at 100% 50%,#2a0b5c 0%,#0b0b0f 60%);display:grid;grid-template-columns:620px 1fr;align-items:center;overflow:hidden}
      .og-copy{padding:0 0 0 72px}
      .og-copy .logo{font-size:44px;display:block;margin-bottom:34px}
      .og-copy h1{font-family:var(--display);font-weight:800;letter-spacing:-0.045em;line-height:.92;font-size:82px;margin:0 0 26px;white-space:nowrap}
      .og-copy h1 em{font-style:normal;display:block;background:linear-gradient(92deg,var(--lime),var(--yellow) 40%,var(--pink) 75%,var(--violet));-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.06em}
      .og-copy p{font-size:26px;color:var(--fg-dim);margin:0 0 30px}
      .og-copy .badge{font-size:20px;padding:10px 18px}
      .og-copy .badge svg{width:22px;height:22px}
      .og-art{position:relative;height:630px}
      .og-art .stack{position:absolute;left:150px;top:120px;width:300px}
      .og-art .card{animation:none!important}
    </style>
    <div class="og">
      <div class="og-copy">
        <span class="logo">wrapped.</span>
        <h1>Tu año,<em>en 7 pantallas.</em></h1>
        <p>Tu Spotify o Netflix, listo para compartir.</p>
        <span class="badge"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="2.5"/></svg>100% en tu navegador · tus datos no salen</span>
      </div>
      <div class="og-art"><div class="stack">${cards}</div></div>
    </div>`;
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: process.argv[2] });
  await b.close();
})();
