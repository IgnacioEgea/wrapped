# wrapped.

**Your Spotify or Netflix year, in 7 shareable screens, computed 100% in your browser.**

[Live demo](https://wrapped-three-rho.vercel.app) · [Case study (ES)](docs/caso-de-estudio/caso-de-estudio.md) · [Versión en español](#español)

![Six of the seven story screens generated from demo data](docs/screens.png)

Spotify Wrapped comes once a year, only for Spotify, and only on Spotify's terms. **wrapped.** turns the data export that every platform is legally required to give you into a story-style recap, whenever you want. The data never leaves your device: no backend, no accounts, no analytics.

---

## Features

- **Drop in your export, and the format is detected for you.** Spotify `.zip` / `.json` (extended or basic history) and Netflix `.csv` (full `ViewingActivity` or the quick `NetflixViewingHistory`). You can drop several files at once. Duplicates and trailers are filtered out.
- **7 story screens:** cover with period and privacy notice → total hours with real-world equivalences → top 5 (artists/songs or shows) → favourite weekday and hour → longest daily streak → fun fact → shareable summary.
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
2. **The browser enforces it.** A `Content-Security-Policy` header with `connect-src 'self'` blocks any request to another origin, so the page can't send your data elsewhere even by mistake.
3. **Nothing third-party.** Fonts are self-hosted (no Google Fonts), and there are no cookies or analytics.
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

**Tu año en Spotify o Netflix en 7 pantallas para compartir, calculado al 100 % en tu navegador.**

Subes la exportación de tus datos (Spotify `.zip`/`.json`, Netflix `.csv`) y la web detecta el formato sola. Te genera 7 pantallas tipo historia:

1. Portada con el periodo y el aviso de privacidad
2. Horas totales con equivalencias
3. Top 5
4. Día y hora favoritos
5. Racha más larga
6. Dato curioso
7. Resumen final

Cada pantalla se descarga como imagen de 1080×1350, lista para LinkedIn.

- **Privacidad comprobable:** no hay servidor, la cabecera CSP impide enviar datos a otros dominios, las fuentes van incluidas en la web y no hay cookies ni analítica. Si desconectas internet después de abrirla, sigue funcionando.
- **Guía paso a paso** para pedir cada exportación.
- **Periodo** por defecto del último año, con selector de años y de todo el historial. En Netflix, selector de perfil.
- **Español e inglés**, modo demo y archivos de ejemplo.

```bash
npm install && npm run dev
```

---

Designed and built by **Ignacio Egea** as part of a portfolio of interactive data projects. Not affiliated with Spotify or Netflix.
