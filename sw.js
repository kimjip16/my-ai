/* 마이 AI 오프라인 앱(Service Worker) — v16
 * - 앱 껍데기(./, index.html, manifest.json, icon.svg)를 캐시해 오프라인에서도 열려요.
 * - 구버전 마이 AI 캐시(my-ai-*)는 새 버전 설치 시 자동 삭제해요. 같은 도메인의 다른 앱 캐시는 건드리지 않아요.
 * - 위키백과·Gemini API·글꼴 CDN 같은 외부 요청은 캐시하지 않고 네트워크로 그대로 통과시켜요.
 *   (오프라인에서 외부 요청이 실패해도 respondWith를 쓰지 않으므로 페이지가 멈추지 않아요)
 * - Service Worker를 지원하지 않는 환경(file:// 등)에서는 등록 코드가 조용히 건너뛰어요.
 */
var CACHE_NAME = 'my-ai-v16';
var CORE_ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME && key.indexOf('my-ai-') === 0) return caches.delete(key);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function isCacheableSameOrigin(url) {
  if (!url || url.origin !== self.location.origin) return false;
  return /\/$|\.(?:html|json|svg|css|js|png|ico|webmanifest)$/i.test(url.pathname);
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') return;

  var url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  /* 외부 요청(위키백과, Gemini API, 글꼴 CDN 등): 손대지 않고 네트워크로 그대로 통과 */
  if (url.origin !== self.location.origin) return;

  /* 페이지 열기(내비게이션): 네트워크 우선, 실패하면 캐시된 앱 껍데기로 */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put('./index.html', copy);
          }).catch(function () { /* ignore */ });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          return caches.match('./index.html');
        }).then(function (cached) {
          if (cached) return cached;
          return new Response(
            '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>마이 AI — 오프라인</title></head><body style="font-family:sans-serif;padding:24px;text-align:center"><h1>마이 AI</h1><p>아직 오프라인 캐시가 준비되지 않았어요. 인터넷에 연결해 한 번 열어 주세요.</p></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        });
      })
    );
    return;
  }

  /* 같은 출처의 정적 파일: 캐시 우선, 없으면 네트워크에서 받아 캐시에 저장 */
  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && isCacheableSameOrigin(url)) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          }).catch(function () { /* ignore */ });
        }
        return res;
      }).catch(function () {
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
