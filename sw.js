/* 芽芽学习工作台 · 离线缓存 Service Worker
 * 由 工具\生成离线缓存.js 自动生成，请勿手改；改完网页文件后重跑生成器。
 * 策略：安装时预缓存页面、数据与全部本地素材；页面导航优先用缓存（离线也能打开选择门）；
 *       其它同源 GET 请求缓存优先、联网成功则回填；新版本激活后清理旧缓存。
 */
const CACHE_PREFIX = "yaya-workbench-";
const CACHE_VERSION = "2f3c31fa971c";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const PRECACHE = [
  "app.js",
  "assets/books/books.json",
  "assets/books/covers/c_honey_bear.webp",
  "assets/books/covers/c_seed.webp",
  "assets/books/covers/c_three_pigs.webp",
  "assets/books/covers/c_ugly_duck.webp",
  "assets/books/covers/crow_water.webp",
  "assets/books/covers/little_horse.webp",
  "assets/books/covers/pull_turnip.webp",
  "assets/books/covers/s2_bear.webp",
  "assets/books/covers/s2_crow.webp",
  "assets/books/covers/s2_duck.webp",
  "assets/books/covers/s2_horse.webp",
  "assets/books/covers/s2_pigs.webp",
  "assets/books/covers/s2_seed.webp",
  "assets/books/covers/s2_tortoise.webp",
  "assets/books/covers/s2_turnip.webp",
  "assets/books/covers/s3_bear.webp",
  "assets/books/covers/s3_crow.webp",
  "assets/books/covers/s3_duck.webp",
  "assets/books/covers/s3_horse.webp",
  "assets/books/covers/s3_pigs.webp",
  "assets/books/covers/s3_seed.webp",
  "assets/books/covers/s3_tortoise.webp",
  "assets/books/covers/s3_turnip.webp",
  "assets/books/covers/s4_bear.webp",
  "assets/books/covers/s4_crow.webp",
  "assets/books/covers/s4_duck.webp",
  "assets/books/covers/s4_horse.webp",
  "assets/books/covers/s4_pigs.webp",
  "assets/books/covers/s4_seed.webp",
  "assets/books/covers/s4_tortoise.webp",
  "assets/books/covers/s4_turnip.webp",
  "assets/books/covers/s_honey_bear.webp",
  "assets/books/covers/s_seed.webp",
  "assets/books/covers/s_three_pigs.webp",
  "assets/books/covers/s_ugly_duck.webp",
  "assets/books/covers/scene_crow.webp",
  "assets/books/covers/scene_horse.webp",
  "assets/books/covers/scene_tortoise.webp",
  "assets/books/covers/scene_turnip.webp",
  "assets/books/covers/tortoise_hare.webp",
  "assets/books/lulu/p01.webp",
  "assets/books/lulu/p02.webp",
  "assets/books/lulu/p03.webp",
  "assets/books/lulu/p04.webp",
  "assets/books/lulu/p05.webp",
  "assets/books/lulu/p06.webp",
  "assets/books/lulu/p07.webp",
  "assets/books/lulu/p08.webp",
  "assets/books/lulu/p09.webp",
  "assets/books/lulu/p10.webp",
  "assets/books/rocket/p01.webp",
  "assets/books/rocket/p02.webp",
  "assets/books/rocket/p03.webp",
  "assets/books/rocket/p04.webp",
  "assets/books/rocket/p05.webp",
  "assets/books/rocket/p06.webp",
  "assets/books/rocket/p07.webp",
  "assets/books/rocket/p08.webp",
  "assets/books/rocket/p09.webp",
  "assets/books/rocket/p10.webp",
  "assets/books/rocket/p11.webp",
  "assets/books/rocket/p12.webp",
  "assets/books/rocket/p13.webp",
  "assets/books/rocket/p14.webp",
  "assets/books/rocket/p15.webp",
  "assets/books/rocket/p16.webp",
  "assets/books/rocket/p17.webp",
  "assets/books/rocket/p18.webp",
  "assets/books/roots/p01.webp",
  "assets/books/roots/p02.webp",
  "assets/books/roots/p03.webp",
  "assets/books/roots/p04.webp",
  "assets/books/roots/p05.webp",
  "assets/books/roots/p06.webp",
  "assets/books/roots/p07.webp",
  "assets/books/roots/p08.webp",
  "assets/books/roots/p09.webp",
  "assets/books/roots/p10.webp",
  "assets/books/roots/p11.webp",
  "assets/books/roots/p12.webp",
  "assets/books/roots/p13.webp",
  "assets/books/tortoise/p01.webp",
  "assets/books/tortoise/p02.webp",
  "assets/books/tortoise/p03.webp",
  "assets/books/tortoise/p04.webp",
  "assets/books/tortoise/p05.webp",
  "assets/books/tortoise/p06.webp",
  "assets/books/tortoise/p07.webp",
  "assets/books/tortoise/p08.webp",
  "assets/books/tortoise/p09.webp",
  "assets/books/tortoise/p10.webp",
  "assets/books/tortoise/p11.webp",
  "assets/books/tortoise/p12.webp",
  "assets/books/tortoise/p13.webp",
  "assets/books/tortoise/p14.webp",
  "assets/echarts.min.js",
  "assets/gallery/appletree.webp",
  "assets/gallery/bird.webp",
  "assets/gallery/cat.webp",
  "assets/gallery/dog.webp",
  "assets/gallery/elephant.webp",
  "assets/gallery/fish.webp",
  "assets/gallery/flower.webp",
  "assets/gallery/moon.webp",
  "assets/gallery/panda.webp",
  "assets/gallery/rabbit.webp",
  "assets/gallery/rainbow.webp",
  "assets/gallery/sun.webp",
  "assets/icon-512.png",
  "assets/icon.ico",
  "assets/icon.png",
  "assets/poems/chi_shang.webp",
  "assets/poems/chun_xiao.webp",
  "assets/poems/cun_ju.webp",
  "assets/poems/deng_guan_que_lou.webp",
  "assets/poems/hua.webp",
  "assets/poems/jing_ye_si.webp",
  "assets/poems/min_nong.webp",
  "assets/poems/suo_jian.webp",
  "assets/poems/xiao_chi.webp",
  "assets/poems/yong_e.webp",
  "data.js",
  "focus_games.js",
  "index.html",
  "manifest.json",
  "styles.css"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE.map((rel) => new URL(rel, self.registration.scope).href)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scope.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      caches.match(new URL("index.html", scope).href)
        .then((cached) => cached || fetch(request))
        .catch(() => new Response("<!doctype html><meta charset=utf-8><title>暂时离线</title><p>芽芽工作台还没缓存好，请联网后再打开一次。</p>", { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }))
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true })
      .then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
      .catch(() => new Response("离线状态下暂无这个资源，请先联网打开一次。", { status: 504, headers: { "Content-Type": "text/plain; charset=utf-8" } }))
  );
});
