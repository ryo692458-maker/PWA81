const CACHE_NAME = 'kaix-sim-wide-v5.5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  // アイコン画像がある場合はキャッシュ対象に含めます
  // './icon-192.png', 
  // './icon-512.png'
];

// インストール処理
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// アクティベート処理（旧バージョンのキャッシュ削除）
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            // 古いバージョンのキャッシュを削除
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// フェッチ処理（キャッシュ優先、なければネットワーク）
self.addEventListener('fetch', (event) => {
  // POSTリクエストなどはキャッシュしない
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((networkResponse) => {
        return networkResponse;
      });
    })
  );
});
