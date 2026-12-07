# wrapped.

**Your Spotify, Netflix or YouTube year, in 7 shareable screens, computed 100% in your browser.**

[Live demo](https://wrapped-three-rho.vercel.app) · [Case study (ES)](docs/caso-de-estudio/caso-de-estudio.md) · [Versión en español](#español)

![Six of the seven story screens generated from demo data](docs/screens.png)

Spotify Wrapped comes once a year, only for Spotify, and only on Spotify's terms. **wrapped.** turns the data export that every platform is legally required to give you into a story-style recap, whenever you want. The data never leaves your device: no backend, no accounts, no cookies; only an anonymous visit counter.

---

## What it is, how it works, and why

**What it is.** Spotify, Netflix and YouTube keep a record of everything you play and watch, and by law (GDPR) they must give you a copy on request. That copy arrives as JSON/CSV files almost nobody can read. **wrapped.** turns them into 7 story screens: your hours, favourites, best moment of the week, longest streak and a fun fact. It supports **Spotify** (music and podcasts), **Netflix** (shows and films) and **YouTube** (videos and YouTube Music). Twitch, Steam and consoles were evaluated and left out: their exports either have no dated history or an undocumented format.

**How it works for users**
1. **Pick a platform**: Spotify, Netflix or YouTube.
2. **Request your data** with the built-in step-by-step guide. On Netflix it downloads instantly and YouTube (Google Takeout) usually takes minutes. Spotify emails the full history within a few days.
3. **Upload the file** as it arrives (even the .zip). It's processed in the browser and never sent anywhere.
4. **Go through the 7 screens.** The last 12 months by default, or switch to a specific year or the whole history.
5. **Download and share** each screen as a 1080×1350 image, or all 7 at once.

No data yet? A demo mode with made-up data shows the whole experience.

**What it's for**
- *For users:* curiosity and fun. You get your own Wrapped whenever you like, including for Netflix and YouTube, which don't have one, without handing your data to anyone, plus images ready to share.
- *As a project:* it shows end-to-end work with real-world messy data (five export formats), data visualisation and storytelling, interaction design for mobile and social sharing, and privacy by design that can actually be verified.

## Features

- **Drop in your export, and the format is detected for you.** Spotify `.zip` / `.json` (extended or basic history) Netflix `.csv` (full `ViewingActivity` or the quick `NetflixViewingHistory`) and YouTube's Google Takeout `.zip` / `watch-history.json`. If YouTube history was exported as HTML, the site explains how to request JSON instead. You can drop several files at once. Duplicates and trailers are filtered out.
- **7 story screens:** cover with period and privacy notice → total hours with real-world equivalences → top 5 (artists/songs, shows, or channels/videos) → favourite weekday and hour → longest daily streak → fun fact → shareable summary.
- **Export to 1080×1350 PNG** (4:5 portrait, the format that performs best on LinkedIn and Instagram). Download one screen or all 7 as a `.zip`. On mobile, the native share sheet opens.
- **Step-by-step guide** to request each export, with links and an estimate of how long each takes to arrive.
- **Periods:** the last 12 months by default, plus each calendar year and your full history. **Profile picker** for shared Netflix accounts.
- **Spanish and English**, auto-detected from the browser.
- **Demo mode** with realistic, seeded fake data, plus downloadable sample files in the exact real formats.

| Story view | Mobile |
|---|---|
| ![Story view on desktop](docs/story.jpg) | ![Story view on mobile](docs/mobile.jpg) |

## Privacy you can verify

Promising privacy is easy. This project tries to make it checkable:

1. **There is no server.** It's a static site. Files are read with the File API and unzipped with `fflate` inside the page.
2. **The browser enforces it.** A `Content-Security-Policy` header limits `connect-src` to the site itself plus the anonymous counter, so the page can't send your data anywhere else even by mistake.
3. **Almost nothing third-party.** Fonts are self-hosted (no Google Fonts) and there are no cookies. The only outside request is a cookieless [Umami](https://umami.is) counter (`src/analytics.js`, about 60 lines) that records which screens and features are used: never file contents or anything that identifies you. It respects Do Not Track / Global Privacy Control.
4. **Try it offline.** Load the page, turn off your Wi-Fi, and it keeps working.

## Design notes

- Each screen has its own colour world (violet, lime, coral, navy, yellow, pink, black). They're bold enough to stand out in a feed and keep contrast high for legibility.
- The cards use **container query units** (`cqw`), so the layout scales identically from a 320 px phone to the 1080 px export. What you see is exactly what you download.
- Motion is purposeful: numbers count up, bars grow and the streak calendar pops in day by day. All of it respects `prefers-reduced-motion`.
- Typography: Bricolage Grotesque for display, Inter for text.
- Every exported image carries its own context (brand, platform and period), so it still makes sense out of the app.

## Tech

Vite · vanilla JavaScript (no framework, ~33 kB gzipped) · `html-to-image` · `fflate`

```
src/
  parsers/   format detection and readers (csv, spotify, netflix)
  stats.js   hours, top 5, weekday/hour, streaks, fun-fact scoring
  story.js   the 7 screens
  export.js  1080×1350 PNG and zip export
  demo.js    seeded generator for demo and sample data
  i18n.js    Spanish / English copy
```

Some edge cases are handled explicitly:
- Netflix's quick history has no time or duration. Hours are estimated (45 min per episode, 105 min per film) and the cards say so.
- YouTube's history has no watch duration either, so the headline number is videos opened and hours are a labelled estimate (7 min per video, 3.5 per YouTube Music song). Ads, searches and removed videos are filtered out, and the "Watched…" prefix is stripped in several languages.
- Day-first vs month-first dates are inferred from the whole file.
- Show and episode titles are split with a heuristic that works in several languages.
- Spotify plays under 30 s don't count towards top songs, which matches how Spotify counts streams.
- Fun facts are scored, so the most surprising one comes first.

## Run it locally

```bash
npm install
npm run dev       # local dev server
npm test          # parser + stats checks against the sample files
npm run build     # static build in dist/
npm run samples   # regenerate public/samples/
```

Deploy anywhere static. `vercel.json` (Vercel) and `public/_headers` (Cloudflare Pages) ship the security headers.
Open Graph tags need an absolute URL. It's filled in automatically on Vercel and Cloudflare Pages. For a custom domain, set `SITE_URL=https://your-domain` at build time.

---

## Español

**Tu año en Spotify, Netflix o YouTube en 7 pantallas para compartir, calculado al 100 % en tu navegador.**

**Qué es.** Spotify, Netflix y YouTube guardan todo lo que escuchas y ves, y por ley (RGPD) te tienen que dar una copia si la pides. Llega como archivos JSON/CSV que casi nadie sabe leer. wrapped. los convierte en 7 pantallas tipo historia. Funciona con **Spotify** (música y pódcast), **Netflix** (series y películas) y **YouTube** (vídeos y YouTube Music). Twitch, Steam y las consolas se estudiaron y se descartaron por ahora: o no exportan un historial con fechas, o su formato no está documentado.

**Cómo funciona para quien la usa**
1. **Elige plataforma:** Spotify, Netflix o YouTube.
2. **Pide tus datos** con la guía paso a paso. En Netflix se descargan al momento y en YouTube (Google Takeout) suelen tardar minutos. Spotify envía el historial completo por correo en unos días.
3. **Sube el archivo** tal cual llega, aunque sea el .zip. Se procesa en el navegador y no se envía a ningún sitio.
4. **Recorre las 7 pantallas:**
   1. Portada
   2. Horas totales
   3. Top 5
   4. Día y hora favoritos
   5. Racha más larga
   6. Dato curioso
   7. Resumen

   Por defecto ves el último año, y puedes cambiar a un año concreto o a todo tu historial.
5. **Descarga y comparte** cada pantalla como imagen de 1080×1350, o las 7 de golpe.

¿Sin datos todavía? El modo demo enseña la experiencia completa con datos inventados.

**Para qué sirve**
- *Para quien la usa:* curiosidad y entretenimiento. Tienes tu Wrapped cuando quieras, también de Netflix y YouTube, sin ceder tus datos a nadie y con imágenes listas para compartir.
- *Como proyecto:* demuestra el tratamiento de datos reales y desordenados (cinco formatos de exportación), la visualización y la narrativa con datos, el diseño de interacción pensado para el móvil y para compartir, y una privacidad desde el diseño que se puede comprobar.

**Privacidad comprobable:** no hay servidor y la cabecera CSP impide enviar datos a otros dominios salvo un contador anónimo de visitas (Umami, sin cookies) que solo registra qué pantallas y funciones se usan. Las fuentes van incluidas en la web. Si desconectas internet después de abrirla, sigue funcionando.

```bash
npm install && npm run dev
```

---

Designed and built by **Ignacio Egea** as part of a portfolio of interactive data projects. Not affiliated with Spotify, Netflix or YouTube.
