// Contador de uso anónimo (Umami Cloud). Sin cookies ni identificadores guardados.
// Solo se envían el nombre de la pantalla o acción y datos genéricos
// (plataforma, número de pantalla, idioma). Nunca el contenido de tus archivos.
// Para que no cuente tus propias visitas: abre la web con ?nocontar (y ?contar para deshacerlo).

const WEBSITE_ID = '1d5217ee-bb3a-4816-8a85-1dec014d2d78'; // Website ID de Umami (público). Vacío = no se envía nada.
const ENDPOINT = 'https://gateway.umami.is/api/send';
const PROD_HOST = 'wrapped-three-rho.vercel.app';
const OPT_OUT = 'umami.disabled';

function optOutFromUrl() {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('nocontar')) localStorage.setItem(OPT_OUT, '1');
    if (q.has('contar')) localStorage.removeItem(OPT_OUT);
  } catch { /* ignorar */ }
}
optOutFromUrl();

function enabled() {
  if (!WEBSITE_ID || location.hostname !== PROD_HOST) return false;
  if (navigator.doNotTrack === '1' || window.globalPrivacyControl) return false;
  try { if (localStorage.getItem(OPT_OUT)) return false; } catch { /* ignorar */ }
  return true;
}

// Ruta "virtual" a partir del hash (#/guia/spotify → /guia/spotify), sin parámetros.
const path = () => '/' + location.hash.replace(/^#\/?/, '').split('?')[0];
let lastPath = null;

function send(payload) {
  if (!enabled()) return;
  const body = {
    type: 'event',
    payload: {
      website: WEBSITE_ID,
      hostname: location.hostname,
      url: path(),
      title: document.title,
      language: document.documentElement.lang || '',
      screen: `${screen.width}x${screen.height}`,
      referrer: lastPath === null ? document.referrer : '',
      ...payload,
    },
  };
  fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    credentials: 'omit',
    keepalive: true,
  }).catch(() => { /* el contador nunca debe romper la web */ });
}

/** Visita a una página (portada, guía, historia). Ignora repeticiones de la misma ruta. */
export function trackView() {
  const p = path();
  if (p === lastPath) return;
  send({});
  lastPath = p;
}

/** Acción con datos genéricos (sin contenido de archivos). */
export function track(name, data) {
  send(data ? { name, data } : { name });
}
