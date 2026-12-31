/* Mi panel · service worker: la app abre sin internet. Los datos viven en el celular (localStorage), no acá. */
const V = 'mipanel-202612311644';
const BASE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './fuentes/plex-400.woff2', './fuentes/plex-500.woff2', './fuentes/plex-600.woff2', './fuentes/manrope-500.woff2', './fuentes/manrope-600.woff2', './fuentes/manrope-700.woff2', './fuentes/manrope-800.woff2'];
/* 11 nov 2026 · al instalar una versión nueva se piden los archivos al servidor, nunca a la copia del navegador */
/* 29 dic 2026 · los modelos de la tarjeta de Inicio, para que se vean sin internet. Si alguno no baja, la versión se instala igual. */
const CUERPO = 'e_abductor e_cuerpo e_espalda e_gemelos e_gluteo e_hombro e_hombro_lat e_hombro_post e_piernas e_triceps f_abductor f_biceps f_core f_cuerpo f_gemelos f_hombro f_hombro_ant f_hombro_lat f_pecho f_piernas'.split(' ').reduce((l, n) => l.concat('./cuerpo/' + n + '.webp', './cuerpo/mujer/' + n + '.webp'), []);
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' }))).then(() => Promise.all(CUERPO.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mipanel-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;          // el puente (Google) va siempre directo, nunca se guarda acá
  // primero lo guardado (no gasta datos); si hay internet, se refresca por detrás para la próxima vez
  e.respondWith(caches.open(V).then(c => c.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true }).then(hit => {
    const red = fetch(r.mode === 'navigate' ? new Request('./index.html', { cache: 'no-cache' }) : new Request(r, { cache: 'no-cache' })).then(res => { if (res && res.ok) c.put(r.mode === 'navigate' ? './index.html' : r, res.clone()); return res; }).catch(() => hit);
    return hit || red;
  })));
});
