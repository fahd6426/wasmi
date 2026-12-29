/* وسمي: يخلي صفحة القارمن تفتح بدون نت (الخرائط نفسها محفوظة لحالها في map-gl.js) */
var C = 'wsm-garmin-14';
var PRE = ['/garmin.html', '/data/names-index.json', '/data/places-index.json', '/assets/js/map-gl.js?v=6', '/assets/js/compass.js?v=3', '/assets/js/bar-tools.js?v=12', '/assets/v2/tool.css?v=20261222', '/assets/ml/maplibre-gl.js', '/assets/ml/maplibre-gl.css', '/assets/ml/pmtiles.js', '/assets/ml/rtl.js'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return Promise.all(PRE.map(function (u) { return c.add(u).catch(function () {}); }).concat(fonts(c))); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('wsm-garmin-') === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range')) return;
  var own = u.origin === location.origin, font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  if (own && /\.pmtiles$/.test(u.pathname)) return;
  var nav = r.mode === 'navigate', key = nav ? u.pathname : r;
  if (nav && !/^\/garmin(\.html)?$/.test(u.pathname)) return;
  var stat = font || /^\/(assets|data\/names)\//.test(u.pathname);
  function net() { return fetch(r).then(function (p) { if (p.ok || p.type === 'opaque') { var q = p.clone(); caches.open(C).then(function (c) { return c.put(key, q); }).catch(function () {}); } return p; }); }
  e.respondWith(caches.open(C).then(function (c) { return c.match(key); }).then(function (h) {
    if (stat && h) return h;
    return net().catch(function () { return h || Response.error(); });
  }));
});
/* خطوط الصفحة */
function fonts(c) {
  return fetch('/garmin.html').then(function (r) { return r.text(); }).then(function (h) {
    var m = h.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/); if (!m) return;
    var u = m[0].replace(/&amp;/g, '&');
    return fetch(u).then(function (r) { var q = r.clone(); return r.text().then(function (s) { return c.put(u, q).then(function () { return Promise.all((s.match(/https:\/\/fonts\.gstatic\.com[^)]+/g) || []).map(function (f) { return c.add(f).catch(function () {}); })); }); }); });
  }).catch(function () {});
}
