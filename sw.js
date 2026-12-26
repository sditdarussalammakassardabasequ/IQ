const CACHE_NAME = 'iq-qurani-shell-v5'; // Naikkan versi setiap ada rilis besar
const STATIC_ASSETS = [
  './',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting(); // Langsung siapkan SW baru tanpa nunggu tab lama tutup semua
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)) // Bersihkan cache versi lama
      )
    )
  );
  self.clients.claim(); // Langsung kontrol halaman yang sedang terbuka
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Jangan cache request API Apps Script agar data selalu segar
  if (request.url.includes('script.google.com')) return;

  const isHTML =
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');

  if (isHTML) {
    // Network-first untuk HTML: selalu cek versi terbaru dari GitHub Pages
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Cache-first untuk icon & aset statis
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});
