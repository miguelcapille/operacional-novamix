// Service worker: permite abrir o app sem internet. Nunca guarda dados dos formulários.
// Ao publicar uma versão nova, mude o nome do CACHE. Ao criar ou remover um arquivo, ajuste FILES.
const CACHE = 'novamix-hub-v20-refatoracao';
const FILES = [
  './',
  './index.html',
  './checklist/index.html',
  './rupturas/index.html',
  './validade/index.html',
  './validade/validades.html',
  './manifest.webmanifest',
  './assets/css/public-sans.css',
  './assets/css/base.css',
  './assets/css/inicio.css',
  './assets/css/formulario.css',
  './assets/css/checklist.css',
  './assets/css/rupturas.css',
  './assets/css/validade.css',
  './assets/fonts/public-sans.woff2',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './js/inicio.js',
  './js/comum/utils.js',
  './js/comum/datas.js',
  './js/comum/busca-produtos.js',
  './js/comum/pdf.js',
  './js/comum/logo-pdf.js',
  './js/comum/resultado.js',
  './js/checklist/main.js',
  './js/checklist/perguntas.js',
  './js/checklist/pdf.js',
  './js/rupturas/main.js',
  './js/rupturas/lista.js',
  './js/rupturas/pdf.js',
  './js/validade/regras.js',
  './js/validade/main.js',
  './js/validade/validades.js',
  './js/validade/pdf.js',
  './js/validade/calendario.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

// Apaga os caches de versões anteriores.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('novamix-hub-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Busca sempre a versão publicada; o cache só é usado quando não há internet.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (!FILES.some((f) => new URL(f, self.registration.scope).href === url.href)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copia = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copia)));
        }
        return response;
      })
      .catch(() => caches.match(request).then((salvo) => salvo || Response.error())),
  );
});
