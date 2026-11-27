// Exporta tarjetas a PNG 1080×1350 (4:5, el formato vertical que mejor funciona en LinkedIn e Instagram).
import { toPng } from 'html-to-image';
import { zipSync } from 'fflate';

const EXPORT_W = 540; // se renderiza a 540 px CSS con pixelRatio 2 → 1080 px

function stage() {
  let el = document.getElementById('export-stage');
  if (!el) {
    el = document.createElement('div');
    el.id = 'export-stage';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  return el;
}

export async function cardToBlob(html) {
  const host = stage();
  host.innerHTML = html;
  const card = host.firstElementChild;
  card.classList.add('exporting');
  card.style.width = EXPORT_W + 'px';
  await document.fonts.ready;
  const dataUrl = await toPng(card, {
    pixelRatio: 1080 / EXPORT_W,
    width: EXPORT_W,
    height: EXPORT_W * 1.25,
    cacheBust: false,
  });
  host.innerHTML = '';
  const res = await fetch(dataUrl);
  return res.blob();
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function shareOrDownload(blob, name, title) {
  const file = new File([blob], name, { type: 'image/png' });
  // En móvil abre el menú nativo de compartir (LinkedIn, Instagram…); en escritorio descarga.
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file], title }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'aborted'; }
  }
  downloadBlob(blob, name);
  return 'downloaded';
}

export async function zipCards(htmlList, baseName) {
  const files = {};
  for (let i = 0; i < htmlList.length; i++) {
    const blob = await cardToBlob(htmlList[i]);
    files[`${baseName}-${i + 1}.png`] = new Uint8Array(await blob.arrayBuffer());
  }
  const zip = zipSync(files, { level: 0 });
  return new Blob([zip], { type: 'application/zip' });
}
