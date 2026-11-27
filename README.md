# wrapped.

Tu Spotify o Netflix convertido en un *Wrapped* de 7 pantallas, cuando quieras y no solo en diciembre.
**Todo se calcula en el navegador: los datos nunca salen del dispositivo.**

## Qué hace

1. Subes la exportación de tus datos (Spotify `.zip`/`.json`, Netflix `.csv`). El formato se detecta solo.
2. Se generan 7 pantallas tipo historia:
   portada con periodo y aviso de privacidad · horas totales con equivalencias · top 5 (artistas/canciones o series) · día y hora favoritos · racha más larga · dato curioso · resumen final.
3. Cada pantalla se descarga como PNG de **1080×1350** (4:5, el formato vertical de LinkedIn e Instagram), una a una o las 7 en un `.zip`. En móvil abre el menú nativo de compartir.

Además: guía paso a paso para pedir cada exportación, periodo por defecto «último año» con selector de años y todo el historial, selector de perfil en Netflix, español e inglés, y modo demo con datos inventados.

## Formatos admitidos

| Plataforma | Archivo | Notas |
|---|---|---|
| Spotify | `Streaming_History_Audio_*.json` (historial ampliado) o el `.zip` | Duración exacta de cada escucha, desde que se abrió la cuenta |
| Spotify | `StreamingHistory_music_*.json` / `StreamingHistory*.json` (datos de cuenta) | Último año, menos detalle |
| Netflix | `ViewingActivity.csv` (descarga de información personal) o el `.zip` | Hora y duración exactas, varios perfiles |
| Netflix | `NetflixViewingHistory.csv` (página de actividad) | Sin hora ni duración: las horas se estiman (45 min episodio, 105 min película) |

## Privacidad, comprobable

- No hay backend: es un sitio estático. Los archivos se leen con `FileReader`/`fflate` en el navegador.
- Cabecera `Content-Security-Policy` con `connect-src 'self'` (en `vercel.json` y `public/_headers`): aunque alguien quisiera, el navegador bloquearía cualquier envío a otro dominio.
- Sin cookies ni analítica. Las fuentes van incluidas en el propio sitio (sin Google Fonts).

## Desarrollo

```bash
npm install
npm run dev        # servidor local
npm run build      # genera dist/
npm test           # comprueba lectores y estadísticas con los archivos de ejemplo
npm run samples    # regenera public/samples/ con datos inventados
```

Stack: Vite + JavaScript sin framework, `html-to-image` para exportar, `fflate` para leer/crear zips.

```
src/
  parsers/   detección y lectura de cada formato (csv, spotify, netflix)
  stats.js   cálculo de horas, top, momentos, rachas y datos curiosos
  story.js   las 7 pantallas
  export.js  PNG 1080×1350 y zip
  demo.js    generador de datos de ejemplo con semilla fija
  i18n.js    textos ES/EN
```

## Despliegue

Sitio estático: comando `npm run build`, carpeta `dist`.
- **Vercel**: importar el repo; detecta Vite. `vercel.json` añade las cabeceras de seguridad.
- **Cloudflare Pages**: preset Vite; `public/_headers` añade las mismas cabeceras.

No está afiliado a Spotify ni a Netflix.
