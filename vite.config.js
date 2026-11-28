import { defineConfig } from 'vite';

// URL pública absoluta para las etiquetas Open Graph (LinkedIn exige URLs absolutas).
// Orden: SITE_URL manual → dominio de producción de Vercel → URL de Cloudflare Pages → vacío.
function siteUrl() {
  const raw = process.env.SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || process.env.CF_PAGES_URL
    || '';
  return raw.replace(/\/$/, '');
}

export default defineConfig({
  plugins: [{
    name: 'site-url',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', siteUrl());
    },
  }],
});
