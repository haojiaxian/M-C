/* HKC MC 网页版 · 客户端缓存 Service Worker
   作用：把 games/*.html 这些几十兆的单文件客户端缓存到本地，
   第二次进入同一个版本时直接从缓存返回，做到秒开。
   只拦截 /games/ 下的 .html 文档请求，其它请求一律走网络，不影响首页与壁纸。 */
var CACHE = 'mc-games-v1';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var isDoc = req.mode === 'navigate' || req.destination === 'document';
  if (!isDoc) return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (!/\/games\/[^\/]+\.html$/.test(url.pathname)) return;

  event.respondWith((async function () {
    var cache = null;
    try { cache = await caches.open(CACHE); } catch (err) { cache = null; }
    if (cache) {
      var hit = await cache.match(req, { ignoreSearch: true });
      if (hit) {
        var headers = new Headers(hit.headers);
        headers.set('X-HKC-Cache', 'hit');
        return new Response(hit.body, { status: 200, statusText: 'OK', headers: headers });
      }
    }
    try {
      return await fetch(req);
    } catch (err) {
      return new Response(
        '<!doctype html><meta charset="utf-8"><body style="background:#0b1024;color:#eaf6ff;font:16px/1.7 system-ui;padding:48px;text-align:center">' +
        '<h2>这个版本还没缓存到本地</h2><p>现在连不上服务器，请联网后重试。</p></body>',
        { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }
  })());
});
