/* AI 비서실 서비스 워커 (v17 — 일곱 비서 체제: 폰 4 + 웹 채팅 2 + 네이버 버드 1(수동), 오르카 4자리 영구 제외)
 *
 * 목적 1) 안드로이드/iOS 홈 화면에 "앱처럼" 설치할 수 있는 조건 충족
 * 목적 2) 전파가 끊겼을 때 마지막 화면이라도 열리게 하는 최소 오프라인 폴백
 *
 * 원칙: 네트워크 우선(network-first). 온라인일 때는 언제나 서버 응답을 그대로 쓰고,
 * 캐시가 응답을 대신하지 않는다. 릴레이 API(다른 도메인)와 Google 로그인은 가로채지 않아
 * 항상 최신 상태로 동작한다. 캐시는 오프라인 폴백용 껍데기(index.html 등)에만 쓴다.
 */
'use strict';

const VERSION = 'v17';
const CACHE = 'ai-office-shell-' + VERSION;
const SHELL = [
  './',
  './index.html',
  './config.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

/* 설치: 껍데기 파일을 담아 두되, 하나가 실패해도 설치를 막지 않는다. */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(SHELL.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) await cache.put(url, res);
      } catch (err) {
        /* 오프라인 설치 시도 등 — 조용히 넘어간다. */
      }
    }));
    await self.skipWaiting();
  })());
});

/* 활성화: 이전 버전 껍데기 캐시만 정리하고 바로 제어권을 잡는다. */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter((n) => n.indexOf('ai-office-shell-') === 0 && n !== CACHE)
        .map((n) => caches.delete(n))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* 다른 도메인(릴레이 API, Google OAuth·GSI, 폰트 등)은 손대지 않는다. */
  if (url.origin !== self.location.origin) return;
  /* OAuth 콜백처럼 쿼리가 붙은 요청도 그대로 통과. */
  if (url.search) return;

  event.respondWith((async () => {
    try {
      const res = await fetch(req);
      /* 껍데기 파일만 조용히 최신본으로 갱신(오프라인 폴백 품질 유지).
       * 기다리지 않고 백그라운드로 — 응답은 항상 네트워크 결과 그대로. */
      const rel = './' + url.pathname.replace(/^\/ai-office-web\//, '');
      if (res && res.ok && SHELL.indexOf(rel) !== -1) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      /* 네트워크 실패 때만 캐시 사용 */
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const shell = await caches.match('./index.html');
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
