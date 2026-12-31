/* محرك خريطة وسمي الجديد: MapLibre (رسم مباشر مثل قوقل) + خرائط OpenStreetMap محفوظة عندنا وتشتغل بدون نت.
   يعطي نفس أوامر Leaflet اللي يستخدمها القارمن (window.L) عشان باقي الكود ما يتغيّر. */
(function () {
  var A = '/assets/ml/', HOST = /(^|\.)wasmii\.com$|^localhost$/.test(location.hostname) && !window.Capacitor ? '/maps/' : 'https://wasmii.com/maps/';
  var R = Math.PI / 180;

  /* ===== التخزين على الجوال (IndexedDB) ===== */
  var dbp;
  function db() { return dbp || (dbp = new Promise(function (ok, no) { var q = indexedDB.open('wasmii-maps', 1); q.onupgradeneeded = function () { q.result.createObjectStore('c'); }; q.onsuccess = function () { ok(q.result); }; q.onerror = function () { no(q.error); }; })); }
  function tx(mode, f) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('c', mode), r = f(t.objectStore('c')); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  var idx = null, idxP = null, have = {}, haveP = tx('readonly', function (s) { return s.getAllKeys(); }).then(function (k) { k.forEach(function (x) { have[x] = 1; }); }).catch(function () {});
  /* عناوين التنزيل تنقرأ من الموقع، فننقل الخرائط لأي سيرفر بدون تحديث للتطبيق */
  var hsP = null, HK = '';
  function hosts() {
    if (!window.Capacitor) return Promise.resolve();
    return hsP || (hsP = fetch('/data/hosts.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var ok = /^https:\/\/[\w.-]+\/([\w./-]*\/)?$/; if (ok.test(j.maps)) HOST = j.maps; if (ok.test(j.sat)) SH = j.sat; HK = String(j.k || '').replace(/[^\w.-]/g, ''); }).catch(function () { hsP = null; }));
  }
  function index() {
    return idxP || (idxP = hosts().then(function () { return fetch(HOST + 'index.json' + (HK ? '?k=' + HK : '')); }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { idx = j; try { localStorage.setItem('w_mapi', JSON.stringify(j)); } catch (e) {} return j; })
      .catch(function () { try { idx = JSON.parse(localStorage.getItem('w_mapi')); } catch (e) {} if (idx) return idx; idxP = null; return window.Capacitor ? fetch('/maps/index.json').then(function (r) { return r.json(); }).then(function (j) { return idx = j; }).catch(function () { return null; }) : null; }));
  }
  function Mem(k, buf) { this.k = k; this.b = buf; }
  Mem.prototype.getKey = function () { return this.k; };
  Mem.prototype.getBytes = function (o, l) { return Promise.resolve({ data: this.b.slice(o, o + l) }); };
  var arch = {};
  /* التطبيق: الخرائط المحفوظة ضمن درب وسمي الكامل، واللي نزّلها قبل يبقى له */
  function lk(k) { try { return k !== 'base' && !!window.wPay && !wPay.safe() && localStorage.getItem('w_gf') !== '1'; } catch (e) { return false; } }
  function open(k) {
    if (arch[k]) return arch[k];
    return arch[k] = haveP.then(function () {
      if (!have[k] || lk(k)) return null; return tx('readonly', function (s) { return s.get(k); });
    }).catch(function () { return null; }).then(function (b) {
      if (b) return (b.arrayBuffer ? b.arrayBuffer() : Promise.resolve(b)).then(function (a) { return new pmtiles.PMTiles(new Mem(k, a)); });
      var net = function () { return new pmtiles.PMTiles(new pmtiles.FetchSource(HOST + k + '.pmtiles' + (HK ? '?k=' + HK : ''))); };
      if (k !== 'base' || !window.Capacitor) return net();
      /* بالتطبيق: الخريطة العامة موجودة داخله */
      return fetch('/maps/base.pmtiles').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { return new pmtiles.PMTiles(new Mem(k, a)); }).catch(net);
    });
  }
  function tile(z, x, y, sig) {
    return index().then(function (ix) {
      var k = z <= 9 ? 'base' : (x >> (z - 8)) + '_' + (y >> (z - 8));
      if (ix && !(k in ix.cells)) return { data: new Uint8Array() };
      return open(k).then(function (p) { return p.getZxy(z, x, y, sig); }).then(function (r) { return { data: r ? new Uint8Array(r.data) : new Uint8Array() }; });
    });
  }

  /* ===== صور القمر بدون نت (سنتينل-٢، صنعناها حنا): العامة داخل التطبيق والتفصيل ينزل مع المنطقة ===== */
  var SH = 'https://raw.githubusercontent.com/fahd6426/wasmi/sat/', AP = !!window.Capacitor, sx = null, sxP = null;
  function sIndex() {
    if (!AP) return Promise.resolve(null);
    return sxP || (sxP = hosts().then(function () { return fetch(SH + 'index.json' + (HK ? '?k=' + HK : '')); }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { try { localStorage.setItem('w_sati', JSON.stringify(j)); } catch (e) {} return sx = j; })
      .catch(function () { sxP = null; try { sx = JSON.parse(localStorage.getItem('w_sati')); } catch (e) {} return sx || fetch('/maps/sat.json').then(function (r) { return r.json(); }).then(function (j) { return sx = j; }).catch(function () { return null; }); }));
  }
  function sTile(z, x, y) {
    var k = z <= 9 ? 'sbase' : 's' + (x >> (z - 8)) + '_' + (y >> (z - 8));
    return haveP.then(function () {
      if (arch[k]) return arch[k];
      if (k === 'sbase') return arch[k] = fetch('/maps/sat.pmtiles').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { return new pmtiles.PMTiles(new Mem(k, a)); }).catch(function (e) { delete arch[k]; throw e; });
      if (!have[k] || lk(k)) throw new Error('none');
      return arch[k] = tx('readonly', function (s) { return s.get(k); }).then(function (b) { return b.arrayBuffer ? b.arrayBuffer() : b; }).then(function (a) { return new pmtiles.PMTiles(new Mem(k, a)); });
    }).then(function (p) { return p.getZxy(z, x, y); }).then(function (r) { if (!r) throw new Error('none'); return { data: new Uint8Array(r.data) }; });
  }

  /* ===== شكل الخريطة ===== */
  var AR = ['coalesce', ['get', 'name:ar'], ['get', 'name']], F = ['Tajawal Medium', 'Tajawal'], FB = ['Tajawal Bold', 'Tajawal'];
  function K() { return ['match', ['get', 'kind'], Array.prototype.slice.call(arguments), true, false]; }
  function KD() { return ['match', ['get', 'kind_detail'], Array.prototype.slice.call(arguments), true, false]; }
  function W() { return ['interpolate', ['exponential', 1.6], ['zoom']].concat(Array.prototype.slice.call(arguments)); }
  var MO = KD('motorway', 'trunk'), ML = KD('motorway_link', 'trunk_link'), PR = KD('primary', 'secondary', 'primary_link', 'secondary_link'), TE = KD('tertiary', 'tertiary_link'), TR = KD('track');
  var notTr = ['!', TR];
  function road(id, f, col, w, o) { var l = { id: id, type: 'line', source: 'w', 'source-layer': 'roads', filter: f, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': col, 'line-width': w } }; for (var k in o || {}) { if (k === 'minzoom') l.minzoom = o[k]; else if (k === 'cap') l.layout['line-cap'] = o[k]; else l.paint[k] = o[k]; } return l; }
  function vec() {
    var S = { source: 'w' };
    return [
      { id: 'v-earth', type: 'fill', source: 'w', 'source-layer': 'earth', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#f5efe2' } },
      { id: 'v-lu', type: 'fill', source: 'w', 'source-layer': 'landuse', paint: { 'fill-color': ['match', ['get', 'kind'], ['park', 'garden', 'golf_course', 'forest', 'wood', 'grass', 'nature_reserve', 'national_park', 'protected_area', 'recreation_ground', 'pitch', 'playground', 'grassland'], '#d9e8c4', ['farmland', 'orchard', 'farm', 'vineyard', 'allotments'], '#e3e9c9', ['industrial', 'commercial', 'railway'], '#ece4d6', ['residential', 'neighbourhood'], '#efe7d8', ['hospital', 'clinic'], '#f6dedb', ['school', 'university', 'college', 'kindergarten'], '#efe6c9', ['sand', 'beach', 'dune'], '#f3e3bd', ['aerodrome', 'runway', 'military', 'airfield'], '#e6e0dc', '#f5efe2'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.5, 11, 1] } },
      { id: 'v-water', type: 'fill', source: 'w', 'source-layer': 'water', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#a9d3e6' } },
      { id: 'v-wadi', type: 'line', source: 'w', 'source-layer': 'water', filter: ['==', ['geometry-type'], 'LineString'], minzoom: 9, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#7fb6d3', 'line-width': W(9, 0.6, 13, 1.6, 17, 4), 'line-dasharray': [3, 1.6] } },
      { id: 'v-bld', type: 'fill', source: 'w', 'source-layer': 'buildings', minzoom: 14, paint: { 'fill-color': '#e2d8c6', 'fill-outline-color': '#cfc3ad' } },
      road('v-tr', TR, '#b07a3c', W(9, 0.6, 12, 1.3, 15, 2.6, 18, 6), { 'line-dasharray': [2.4, 1.4], cap: 'butt', minzoom: 9 }),
      road('v-pa', ['all', K('path', 'other'), notTr], '#cbb896', W(13, 0.6, 18, 4), { 'line-dasharray': [2, 1.5], minzoom: 13 }),
      road('v-mi0', ['all', K('minor_road'), notTr], '#d3c6ae', W(12, 0.8, 14, 3.2, 16, 9, 18, 26, 20, 60), { minzoom: 12 }),
      road('v-te0', TE, '#cdbd9f', W(10, 1.2, 14, 6, 16, 13, 18, 34, 20, 76), { minzoom: 10 }),
      road('v-pr0', PR, '#c9a96a', W(8, 1, 12, 4, 14, 8, 16, 17, 18, 42, 20, 90), { minzoom: 8 }),
      road('v-ml0', ML, '#c07f3e', W(11, 1.4, 14, 5.5, 16, 12, 18, 28, 20, 60), { minzoom: 11 }),
      road('v-mo0', MO, '#b8702f', W(5, 0.8, 8, 2.4, 12, 6, 14, 10, 16, 20, 18, 48, 20, 100)),
      road('v-mi', ['all', K('minor_road'), notTr], '#ffffff', W(12, 0.4, 14, 2.2, 16, 7.4, 18, 23, 20, 56), { minzoom: 12 }),
      road('v-te', TE, '#ffffff', W(10, 0.7, 14, 4.6, 16, 11, 18, 31, 20, 72), { minzoom: 10 }),
      road('v-pr', PR, '#ffe3a3', W(8, 0.5, 12, 2.8, 14, 6.4, 16, 14.6, 18, 38, 20, 85), { minzoom: 8 }),
      road('v-ml', ML, '#ffc27a', W(11, 0.8, 14, 4, 16, 9.8, 18, 25, 20, 56), { minzoom: 11 }),
      road('v-mo', MO, '#ffb35c', W(5, 0.5, 8, 1.4, 12, 4.4, 14, 8, 16, 17.4, 18, 44, 20, 95)),
      { id: 'v-rail', type: 'line', source: 'w', 'source-layer': 'roads', filter: K('rail'), minzoom: 11, paint: { 'line-color': '#a69a88', 'line-width': 1.2, 'line-dasharray': [5, 2.5] } },
      { id: 'v-bd', type: 'line', source: 'w', 'source-layer': 'boundaries', filter: ['<=', ['get', 'kind_detail'], 2], paint: { 'line-color': '#9a8468', 'line-width': 1.3, 'line-dasharray': [4, 2] } }
    ].concat(labels('v', '#4a3018', '#fffaf0', 1.6));
  }
  /* طرق شفافة وأسماء فوق القمر الصناعي */
  function hyb() {
    return [
      road('h-tr', TR, '#ffd89a', W(10, 0.6, 14, 1.6, 18, 4), { 'line-dasharray': [2.4, 1.6], 'line-opacity': 0.85, cap: 'butt', minzoom: 10 }),
      road('h-mi', ['all', K('minor_road'), notTr], '#ffffff', W(13, 0.5, 16, 2, 19, 6), { 'line-opacity': 0.45, minzoom: 13 }),
      road('h-pr', ['any', PR, TE], '#fff2cf', W(8, 0.6, 13, 1.8, 17, 6), { 'line-opacity': 0.7, minzoom: 8 }),
      road('h-mo', ['any', MO, ML], '#ffbf73', W(5, 0.7, 12, 2.4, 17, 8), { 'line-opacity': 0.85 }),
      { id: 'h-bd', type: 'line', source: 'w', 'source-layer': 'boundaries', filter: ['<=', ['get', 'kind_detail'], 2], paint: { 'line-color': '#ffffff', 'line-width': 1.2, 'line-opacity': 0.8 } }
    ].concat(labels('h', '#ffffff', 'rgba(20,10,4,.9)', 1.5));
  }
  function labels(p, c, h, w) {
    var P = { 'text-color': c, 'text-halo-color': h, 'text-halo-width': w };
    function sym(id, sl, f, mn, size, extra) { var l = { id: p + '-' + id, type: 'symbol', source: 'w', 'source-layer': sl, minzoom: mn, filter: ['all', ['has', 'name'], f], layout: { 'text-field': AR, 'text-font': F, 'text-size': size, 'text-padding': 3, 'text-max-width': 8 }, paint: Object.assign({}, P) }; for (var k in extra || {}) (k.indexOf('color') > 0 ? l.paint : l.layout)[k] = extra[k]; return l; }
    return [
      sym('lwa', 'water', ['==', ['geometry-type'], 'LineString'], 11, 12, { 'symbol-placement': 'line', 'text-color': p === 'v' ? '#2f7391' : '#a7e0f7', 'symbol-spacing': 320 }),
      sym('lro', 'roads', ['any', K('minor_road'), K('path'), K('other')], 14.5, ['interpolate', ['linear'], ['zoom'], 14, 11, 18, 14], { 'symbol-placement': 'line', 'symbol-spacing': 260 }),
      sym('lma', 'roads', ['any', MO, PR, TE], 11, ['interpolate', ['linear'], ['zoom'], 11, 11.5, 17, 15.5], { 'symbol-placement': 'line', 'symbol-spacing': 320 }),
      sym('lpoi', 'pois', K('hospital', 'university', 'aerodrome', 'fuel', 'supermarket', 'mall', 'stadium', 'park', 'police', 'school', 'hotel', 'museum'), 14, 11.5, { 'text-color': p === 'v' ? '#7a5b38' : '#ffe9c2' }),
      sym('lnb', 'places', K('neighbourhood', 'macrohood', 'borough'), 11.5, 13, { 'text-color': p === 'v' ? '#8a6a45' : '#ffe9c2' }),
      sym('lto', 'places', ['all', K('locality'), ['!', KD('city')]], 8, ['interpolate', ['linear'], ['zoom'], 8, 11.5, 13, 15], { 'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'population_rank'], 0]] }),
      sym('lci', 'places', ['all', K('locality'), KD('city')], 4, ['interpolate', ['linear'], ['zoom'], 4, 12, 8, 17, 12, 21], { 'text-font': FB, 'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'population_rank'], 0]] }),
      sym('lco', 'places', K('country'), 2, 15, { 'text-font': FB })
    ];
  }
  var ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  function style() {
    var base = [{ id: 'bg', type: 'background', paint: { 'background-color': '#eadfc8' } }, { id: 'os', type: 'raster', source: 'os', paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-fade-duration': 120 } }, { id: 'hs', type: 'raster', source: 'hs', paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }], tp = [{ id: 'topo', type: 'raster', source: 'topo', paint: { 'raster-fade-duration': 120 } }];
    var ls = base.concat(vec(), tp, hyb());
    ls.forEach(function (l) { if (l.id !== 'bg') { l.layout = l.layout || {}; l.layout.visibility = 'none'; } });
    ls.push({ id: 'ov', type: 'background', paint: { 'background-opacity': 0 } });
    return { version: 8, sources: { w: { type: 'vector', tiles: ['wsm://{z}/{x}/{y}'], minzoom: 0, maxzoom: 14 }, sat: { type: 'raster', tiles: [ESRI], tileSize: 256, maxzoom: 17 }, topo: { type: 'raster', tiles: ['a', 'b', 'c'].map(function (s) { return 'https://' + s + '.tile.opentopomap.org/{z}/{x}/{y}.png'; }), tileSize: 256, maxzoom: 16 }, os: { type: 'raster', tiles: ['wso://{z}/{x}/{y}'], tileSize: 512, minzoom: 4, maxzoom: 12, bounds: [34, 15.9, 56, 32.6] }, hs: { type: 'raster', tiles: ['wsh://{z}/{x}/{y}'], tileSize: 512, minzoom: 4, maxzoom: 10, bounds: [34, 15.9, 56, 32.6] } }, layers: ls };
  }

  /* ===== أوامر Leaflet ===== */
  function LL(a, b) { this.lat = +a; this.lng = +b; }
  function ll(a) { return a instanceof LL ? a : Array.isArray(a) ? new LL(a[0], a[1]) : new LL(a.lat, a.lng); }
  function Pt(x, y) { this.x = x; this.y = y; }
  Pt.prototype.add = function (p) { return new Pt(this.x + p.x, this.y + p.y); };
  Pt.prototype.subtract = function (p) { return new Pt(this.x - p.x, this.y - p.y); };
  function Bd(a) { var t = this; t.s = 90; t.n = -90; t.w = 180; t.e = -180; (a || []).forEach(function (p) { p = ll(p); t.s = Math.min(t.s, p.lat); t.n = Math.max(t.n, p.lat); t.w = Math.min(t.w, p.lng); t.e = Math.max(t.e, p.lng); }); }
  Bd.prototype = {
    pad: function (r) { var h = (this.n - this.s) * r, w = (this.e - this.w) * r; return new Bd([[this.s - h, this.w - w], [this.n + h, this.e + w]]); },
    contains: function (o) { if (o instanceof Bd) return o.s >= this.s && o.n <= this.n && o.w >= this.w && o.e <= this.e; o = ll(o); return o.lat >= this.s && o.lat <= this.n && o.lng >= this.w && o.lng <= this.e; },
    getSouth: function () { return this.s; }, getNorth: function () { return this.n; }, getWest: function () { return this.w; }, getEast: function () { return this.e; }
  };
  var uid = 0;
  function on(o, ev, f) { ev.split(' ').forEach(function (e) { (o._ev[e] = o._ev[e] || []).push(f); }); return o; }
  function fire(o, ev, a) { (o._ev[ev] || []).forEach(function (f) { f(a || {}); }); }
  function merc(la, lo) { return [(lo + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + la * R / 2)) / Math.PI) / 2]; }
  function unmerc(x, y) { return new LL(Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / R, x * 360 - 180); }
  /* المركز اللي يخلي نقطة معيّنة ثابتة على نفس البكسل */
  function centerFor(a, off, z, b) { var s = 512 * Math.pow(2, z), m = merc(a.lat, a.lng), c = Math.cos(b * R), n = Math.sin(b * R); return unmerc(m[0] - (off.x * c - off.y * n) / s, m[1] - (off.x * n + off.y * c) / s); }

  function Map(id, o) {
    var t = this, el = document.getElementById(id); t._ev = {}; t._el = el; t._q = []; t._ls = []; el.classList.add('leaflet-container', 'wgl'); el.innerHTML = '';
    var inn = document.createElement('div'); inn.style.cssText = 'position:absolute;inset:0'; el.appendChild(inn);
    var g = t.g = new maplibregl.Map({ container: inn, style: style(), center: [43.97, 26.3], zoom: 5, minZoom: 3, maxZoom: 19, maxPitch: 0, pitchWithRotate: false, touchPitch: false, attributionControl: false, fadeDuration: 150, renderWorldCopies: false, maxTileCacheSize: 120,
      transformCameraUpdate: function (n) { var a = t._gest; if (!a) return {}; var c = centerFor(a.ll, a.off, n.zoom, n.bearing); return { center: new maplibregl.LngLat(c.lng, c.lat) }; } });
    ['bottom', 'top'].forEach(function (v) { ['left', 'right'].forEach(function (h) { var d = document.createElement('div'); d.className = 'leaflet-' + v + ' leaflet-' + h; el.appendChild(d); }); });
    var at = document.createElement('div'); at.className = 'leaflet-control-attribution'; at.textContent = '© OpenStreetMap · Esri' + (AP ? ' · Copernicus' : ''); el.querySelector('.leaflet-bottom.leaflet-right').appendChild(at);
    function touch() { var a = t._pinchAnchor && t._pinchAnchor(); t._gest = null; if (a) { var p = g.project([a.lng, a.lat]), s = t.getSize(); t._gest = { ll: a, off: { x: p.x - s.x / 2, y: p.y - s.y / 2 } }; } }
    var tn = 0;
    inn.addEventListener('touchstart', function (e) { tn = e.touches.length; if (tn > 1) touch(); else t._gest = null; }, { capture: true, passive: true });
    inn.addEventListener('touchend', function (e) { tn = e.touches.length; }, { capture: true, passive: true });
    inn.addEventListener('wheel', function () { if (!t._gest) touch(); }, { capture: true, passive: true });
    inn.addEventListener('mousedown', function () { t._gest = null; }, true);
    g.on('moveend', function () { if (!tn) t._gest = null; fire(t, 'moveend'); });
    g.on('dragstart', function (e) { var o = e.originalEvent; if (o && o.touches && o.touches.length > 1) return; if (tn > 1) return; fire(t, 'dragstart'); });
    g.on('zoom', function () { fire(t, 'zoom'); }); g.on('zoomend', function () { fire(t, 'zoomend'); }); g.on('rotate', function (e) { fire(t, 'rotate', { user: !!(e && e.originalEvent) }); });
    g.on('click', function (e) {
      var f = t._gl ? g.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ['nvnm'] }) : [];
      if (f.length) { var m = t._gl.m[f[0].properties.i]; if (m && m._ev.click) { fire(m, 'click', e); return; } }
      fire(t, 'click', { latlng: new LL(e.lngLat.lat, e.lngLat.lng), originalEvent: e.originalEvent });
    });
    g.on('error', function (e) { if (window.__mapErr) console.warn(e && e.error && e.error.message); });
    g.once('style.load', function () { t._rdy = true; t._q.splice(0).forEach(function (f) { f(); }); });
  }
  Map.prototype = {
    _do: function (f) { if (this._rdy) f(); else this._q.push(f); },
    on: function (e, f) { return on(this, e, f); }, getContainer: function () { return this._el; },
    getZoom: function () { return Math.round((this.g.getZoom() + 1) * 100) / 100; }, getZoomScale: function (a, b) { return Math.pow(2, a - b); },
    getCenter: function () { var c = this.g.getCenter(); return new LL(c.lat, c.lng); },
    getSize: function () { return new Pt(this._el.clientWidth, this._el.clientHeight); },
    getBounds: function () { var b = this.g.getBounds(); return new Bd([[b.getSouth(), b.getWest()], [b.getNorth(), b.getEast()]]); },
    latLngToContainerPoint: function (p) { p = ll(p); var q = this.g.project([p.lng, p.lat]); return new Pt(q.x, q.y); },
    containerPointToLatLng: function (p) { var q = this.g.unproject([p.x, p.y]); return new LL(q.lat, q.lng); },
    getBearing: function () { return -this.g.getBearing(); },
    setBearing: function (b) { var d = ((-b - this.g.getBearing()) % 360 + 540) % 360 - 180; if (this.g.isEasing && this.g.isEasing() && Math.abs(d) < 1) return this; this.g.setBearing(-b); return this; },
    setView: function (c, z, o) { c = ll(c); var q = { center: [c.lng, c.lat] }; if (z != null) q.zoom = z - 1; this._gest = null; if (o && o.animate === false || !this._rdy) this.g.jumpTo(q); else this.g.easeTo(Object.assign(q, { duration: 450 })); return this; },
    panTo: function (c, o) { if (this._gest) return this; c = ll(c); var q = { center: [c.lng, c.lat] }; if (o && o.animate === false) this.g.jumpTo(q); else this.g.easeTo(Object.assign(q, { duration: (o && o.duration || .4) * 1000, easing: o && o.easeLinearity === 1 ? function (x) { return x; } : undefined, essential: true })); return this; },
    setZoomAround: function (a, z) { a = ll(a); var s = this.getSize(), p = this.latLngToContainerPoint(a); this._gest = { ll: a, off: { x: p.x - s.x / 2, y: p.y - s.y / 2 } }; this.g.easeTo({ zoom: z - 1, duration: 300 }); return this; },
    fitBounds: function (b, o) { this._gest = null; var h = this._el.clientHeight; this.g.fitBounds([[b.w, b.s], [b.e, b.n]], { padding: { top: Math.min(110, h * .22), bottom: 30, left: 30, right: 60 }, maxZoom: o && o.maxZoom ? o.maxZoom - 1 : 18, bearing: this.g.getBearing(), duration: this._rdy ? 500 : 0 }); return this; },
    invalidateSize: function () { this.g.resize(); return this; },
    /* كاميرا التوجيه: موقعك تحت بمكان ثابت، والطريق قدامك لفوق */
    navTo: function (c, dy, z, br, ms) { if (this._gest) return this; c = ll(c); var q = { center: [c.lng, c.lat], offset: [0, dy], duration: ms, easing: function (x) { return x; }, essential: true }; if (z != null) q.zoom = z - 1; if (br != null) q.bearing = br; this.g.easeTo(q); return this; },
    spin: function (on) { var h = this.g.touchZoomRotate; on ? h.enableRotation() : h.disableRotation(); return this; },
    /* بعد التنزيل: اطلب البلاطات اللي ما كانت موجودة */
refresh: function () { var g = this.g; this._do(function () { if (!g.getLayer('os')) return; var st = g.getStyle(), l = st.layers.filter(function (x) { return x.id === 'os'; })[0], s = st.sources.os; g.removeLayer('os'); g.removeSource('os'); g.addSource('os', s); g.addLayer(l, 'sat'); }); return this; },
    removeLayer: function (l) { l._rem(this); return this; },
    _mode: function (k, onv) { var t = this; t._do(function () { var pre = { sat: AP ? ['os', 'h-'].concat(navigator.onLine || !onv ? ['sat'] : []) : ['sat', 'h-'], topo: window.Capacitor ? ['hs', 'v-'].concat(onv ? [] : ['topo']) : ['topo'], vec: ['v-'] }[k] || []; t.g.getStyle().layers.forEach(function (l) { if (k === 'topo' && onv && /^v-(earth|lu)$/.test(l.id)) return; if (pre.some(function (p) { return l.id === p || p.slice(-1) === '-' && l.id.indexOf(p) === 0; })) t.g.setLayoutProperty(l.id, 'visibility', onv ? 'visible' : 'none'); }); }); }
  };
  function base(o) { o._ev = {}; o.on = function (e, f) { on(this, e, f); if (this._hot) this._hot(); return this; }; o.addTo = function (m) { if (m instanceof Grp) { m.addLayer(this); return this; } if (!this._m) { this._m = m; this._add(m); } return this; }; o._rem = function () { if (this._m) { var m = this._m; this._m = null; this._del(m); } }; return o; }
  function Grp(a) { base(this); this.a = []; var t = this; (a || []).forEach(function (l) { t.a.push(l); }); }
  Grp.prototype = {
    addLayer: function (l) { this.a.push(l); if (this._m) l.addTo(this._m); return this; }, clearLayers: function () { this.a.splice(0).forEach(function (l) { l._rem(); }); return this; },
    _add: function (m) { this.a.forEach(function (l) { l.addTo(m); }); }, _del: function () { this.a.forEach(function (l) { l._rem(); }); }
  };
  function Tile(u) { base(this); this.k = /World_Imagery/.test(u) ? 'sat' : /opentopomap/.test(u) ? 'topo' : /World_Street|openstreetmap\.org/.test(u) ? 'vec' : ''; }
  Tile.prototype = { _add: function (m) { if (this.k) m._mode(this.k, true); }, _del: function (m) { if (this.k) m._mode(this.k, false); } };

  /* خطوط ودوائر */
  function Vec(kind, p, o) { base(this); this.k = kind; this.p = p; this.o = Object.assign({ color: '#3388ff', weight: 3, opacity: 1, fillOpacity: .2 }, o); this.id = 'x' + (++uid); }
  Vec.prototype = {
    _gj: function () { var t = this, g;
      if (t.k === 'line') g = { type: 'LineString', coordinates: t.p.map(function (q) { q = ll(q); return [q.lng, q.lat]; }) };
      else if (t.k === 'dot') { var q = ll(t.p); g = { type: 'Point', coordinates: [q.lng, q.lat] }; }
      else { var c = ll(t.p), r = t.o.radius || 0, a = [], i; for (i = 0; i <= 48; i++) a.push([c.lng + r * Math.sin(i * 7.5 * R) / (111320 * Math.cos(c.lat * R)), c.lat + r * Math.cos(i * 7.5 * R) / 110540]); g = { type: 'Polygon', coordinates: [a] }; }
      return { type: 'Feature', properties: {}, geometry: t.k === 'line' && t.p.length < 2 ? { type: 'LineString', coordinates: [] } : g }; },
    _add: function (m) { var t = this; m._do(function () { if (t._m !== m || m.g.getSource(t.id)) return; m.g.addSource(t.id, { type: 'geojson', data: t._gj() }); var o = t.o;
      if (t.k === 'dot') m.g.addLayer({ id: t.id, type: 'circle', source: t.id, paint: { 'circle-radius': o.radius, 'circle-color': o.fillColor || o.color, 'circle-opacity': o.fillOpacity, 'circle-stroke-color': o.color, 'circle-stroke-width': o.weight } });
      else { if (t.k === 'circle') m.g.addLayer({ id: t.id + 'f', type: 'fill', source: t.id, paint: { 'fill-color': o.color, 'fill-opacity': o.fillOpacity } }); var L1 = { id: t.id, type: 'line', source: t.id, layout: { 'line-cap': o.dashArray ? 'butt' : 'round', 'line-join': 'round' }, paint: { 'line-color': o.color, 'line-width': o.weight, 'line-opacity': o.opacity } }; if (o.dashArray) L1.paint['line-dasharray'] = o.dashArray.split(' ').map(function (d) { return d / o.weight; }); m.g.addLayer(L1); } }); },
    _del: function (m) { var t = this; m._do(function () { [t.id, t.id + 'f'].forEach(function (i) { if (m.g.getLayer(i)) m.g.removeLayer(i); }); if (m.g.getSource(t.id)) m.g.removeSource(t.id); }); },
    _up: function () { var t = this, m = t._m; if (m) m._do(function () { var s = m.g.getSource(t.id); if (s) s.setData(t._gj()); }); return t; },
    setLatLngs: function (p) { this.p = p; return this._up(); }, setLatLng: function (p) { this.p = p; return this._up(); }, setRadius: function (r) { this.o.radius = r; return this._up(); },
    setStyle: function (s) { var t = this, m = t._m, ch = Object.keys(s).some(function (k) { return t.o[k] !== s[k]; }); if (!ch) return t; Object.assign(t.o, s); if (m) m._do(function () { if (!m.g.getLayer(t.id) || t.k === 'dot') return; m.g.setPaintProperty(t.id, 'line-width', t.o.weight); m.g.setPaintProperty(t.id, 'line-opacity', t.o.opacity); m.g.setPaintProperty(t.id, 'line-color', t.o.color); if (t.k === 'circle') m.g.setPaintProperty(t.id + 'f', 'fill-opacity', t.o.fillOpacity); }); return t; }
  };

  /* العلامات */
  function Mk(p, o) { base(this); this.p = ll(p); this.o = o || {}; this.ic = this.o.icon || { html: '<div class="nvpin">📍</div>', iconSize: [28, 28] }; this.nm = this.ic.className === 'nvnm'; }
  Mk.prototype = {
    _mk: function () { var i = this.ic, d = this._in; d.className = 'wmk ' + (i.className || ''); d.innerHTML = i.html || ''; if (i.iconSize) { var a = i.iconAnchor || [i.iconSize[0] / 2, i.iconSize[1] / 2]; d.style.cssText = 'left:' + -a[0] + 'px;top:' + -a[1] + 'px;width:' + i.iconSize[0] + 'px;height:' + i.iconSize[1] + 'px'; } else d.style.cssText = 'left:0;top:0'; if (this._tt) { var s = document.createElement('span'); s.className = 'wtt'; s.textContent = this._tt; d.appendChild(s); } this._hot(); },
    _hot: function () { if (this._in) this._in.style.pointerEvents = this._ev.click ? 'auto' : 'none'; },
    _add: function (m) { var t = this; if (t.nm) { names(m).add(t); return; } var w = document.createElement('div'); w.className = 'wmko'; if (t.o.zIndexOffset) w.style.zIndex = t.o.zIndexOffset; t._in = document.createElement('div'); w.appendChild(t._in); t._mk(); t._in.addEventListener('click', function (e) { if (t._ev.click) { e.stopPropagation(); fire(t, 'click', { originalEvent: e, latlng: t.p }); } }); t._g = new maplibregl.Marker({ element: w, anchor: 'top-left', subpixelPositioning: true }).setLngLat([t.p.lng, t.p.lat]).addTo(m.g); },
    _del: function (m) { if (this.nm) { names(m).del(this); return; } if (this._g) this._g.remove(); this._g = this._in = null; },
    getElement: function () { return this._in; }, getLatLng: function () { return this.p; },
    setLatLng: function (p) { this.p = ll(p); if (this._g) this._g.setLngLat([this.p.lng, this.p.lat]); return this; },
    setIcon: function (i) { this.ic = i; if (this._in) this._mk(); return this; }, bindTooltip: function (s) { this._tt = s; if (this._in) this._mk(); return this; }
  };
  /* أسماء معالم البر: طبقة نص وحدة بدل مئات العناصر، والمتراكب يختفي لحاله */
  function names(m) {
    if (m._gl) return m._gl; var G = m._gl = { m: {}, n: 0, add: function (k) { k._i = ++G.n; G.m[k._i] = k; G.up(); }, del: function (k) { delete G.m[k._i]; G.up(); }, up: function () { clearTimeout(G.t); G.t = setTimeout(function () { m._do(draw); }, 30); } };
    var C = { peak: ['#6b3f1d', '#ffd9b0'], wadi: ['#1f5f8c', '#9fdcff'], water: ['#14707f', '#9ff0ff'], sand: ['#8a5a12', '#ffe2a1'], place: ['#4a3018', '#ffffff'], other: ['#4a3018', '#ffffff'] };
    function draw() {
      var lt = m._el.classList.contains('nvlt'), fs = Object.keys(G.m).map(function (i) { var k = G.m[i], x = /class="c-(\w+)">([\s\S]*)<\/span>/.exec(k.ic.html) || [0, 'other', ''], d = document.createElement('textarea'); d.innerHTML = x[2]; return { type: 'Feature', properties: { i: +i, t: d.value, c: (C[x[1]] || C.other)[lt ? 0 : 1] }, geometry: { type: 'Point', coordinates: [k.p.lng, k.p.lat] } }; });
      var s = m.g.getSource('nvnm'), dt = { type: 'FeatureCollection', features: fs };
      if (!s) { m.g.addSource('nvnm', { type: 'geojson', data: dt }); m.g.addLayer({ id: 'nvnm', type: 'symbol', source: 'nvnm', layout: { 'text-field': ['get', 't'], 'text-font': FB, 'text-size': 13.5, 'text-padding': 4, 'text-max-width': 9 }, paint: { 'text-color': ['get', 'c'], 'text-halo-width': 1.6, 'text-halo-color': '#fff' } }); } else s.setData(dt);
      m.g.setPaintProperty('nvnm', 'text-halo-color', lt ? '#fffaf0' : 'rgba(20,10,4,.9)');
    }
    return G;
  }

  function build() {
    maplibregl.setRTLTextPlugin(A + 'rtl.js', false); maplibregl.addProtocol('wsm', function (q, ac) { var a = /(\d+)\/(\d+)\/(\d+)/.exec(q.url); return tile(+a[1], +a[2], +a[3], ac.signal); });
    /* التضاريس: محفوظة داخل التطبيق وتشتغل بدون نت */
    maplibregl.addProtocol('wso', function (q) { var a = /(\d+)\/(\d+)\/(\d+)/.exec(q.url); return sTile(+a[1], +a[2], +a[3]); });
    var hs; maplibregl.addProtocol('wsh', function (q) { var a = /(\d+)\/(\d+)\/(\d+)/.exec(q.url); hs = hs || fetch('/maps/topo.pmtiles').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new pmtiles.PMTiles(new Mem('topo', b)); }).catch(function (e) { hs = null; throw e; });
      return hs.then(function (p) { return p.getZxy(+a[1], +a[2], +a[3]); }).then(function (r) { if (!r) throw new Error('404'); return { data: new Uint8Array(r.data) }; }); });
    window.L = {
      map: function (id, o) { return new Map(id, o); }, tileLayer: function (u) { return new Tile(u); }, layerGroup: function (a) { return new Grp(a); }, marker: function (p, o) { return new Mk(p, o); }, divIcon: function (o) { return o; },
      polyline: function (p, o) { return new Vec('line', p, o); }, circle: function (p, o) { return new Vec('circle', p, o); }, circleMarker: function (p, o) { return new Vec('dot', p, o); },
      latLng: ll, latLngBounds: function (a) { return new Bd(a); }, point: function (x, y) { return new Pt(x, y); }, DomEvent: { stopPropagation: function (e) { e = e.originalEvent || e; e.stopPropagation && e.stopPropagation(); }, disableClickPropagation: function (el) { ['click', 'mousedown', 'touchstart', 'dblclick'].forEach(function (k) { el.addEventListener(k, function (e) { e.stopPropagation(); }); }); } },
      control: { zoom: function () { return { addTo: function (m) { var d = document.createElement('div'); d.className = 'leaflet-control-zoom leaflet-control'; d.innerHTML = '<a class="leaflet-control-zoom-in" role="button" aria-label="تكبير">+</a><a class="leaflet-control-zoom-out" role="button" aria-label="تصغير">−</a>'; d.addEventListener('click', function (e) { var i = e.target.closest('.leaflet-control-zoom-in'), o = e.target.closest('.leaflet-control-zoom-out'); if (i || o) m.setZoomAround(m.getCenter(), m.getZoom() + (i ? 1 : -1)); }); m._el.querySelector('.leaflet-bottom.leaflet-left').appendChild(d); return this; } }; } }
    };
  }
  /* ===== التنزيل بدون نت ===== */
  function cellsIn(s, w, n, e) { var a = merc(n, w), b = merc(s, e), o = [], x, y; for (x = Math.floor(a[0] * 256); x <= Math.floor(b[0] * 256); x++) for (y = Math.floor(a[1] * 256); y <= Math.floor(b[1] * 256); y++) if (idx && x + '_' + y in idx.cells) o.push(x + '_' + y); return o; }
  function size1(k) { return (k.charAt(0) === 's' ? sx && sx.cells[k.slice(1)] : idx && idx.cells[k]) || 0; }
  window.wOff = {
    ready: function () { return Promise.all([haveP, index(), sIndex()]).then(function () { return !!idx; }); }, cellsIn: cellsIn, all: function () { return Object.keys(idx.cells); }, has: function (k) { return !!have[k]; },
    list: function () { return Object.keys(have); }, size: function (a) { return a.reduce(function (s, k) { return s + size1(k); }, 0); },
    /* صور القمر لنفس المناطق */
    sat: function (a) { return sx ? a.filter(function (k) { return k in sx.cells; }).map(function (k) { return 's' + k; }) : []; }, satAt: function (la, lo) { var m = merc(la, lo); if (lk('s')) return false; return !!have['s' + Math.floor(m[0] * 256) + '_' + Math.floor(m[1] * 256)]; }, need: function (a) { return ['base'].concat(a).filter(function (k, i, l) { return !have[k] && l.indexOf(k) === i; }); },
    get: function (list, prog, ctl) { var i = 0, tot = this.size(list) || 1, done = 0;
      function one() { if (ctl && ctl.stop) return Promise.reject('stop'); if (i >= list.length) return Promise.resolve(); var k = list[i++];
        return fetch(k.charAt(0) === 's' ? SH + k.slice(1) + '.pmtiles?v=' + sx.v + (HK ? '&k=' + HK : '') : (k === 'base' && window.Capacitor ? '/maps/' : HOST) + k + '.pmtiles?v=' + idx.v + (HK ? '&k=' + HK : '')).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return tx('readwrite', function (s) { return s.put(b, k); }); }).then(function () { have[k] = 1; delete arch[k]; done += size1(k); prog(done / tot); return one(); }); }
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
      return Promise.all([one(), one(), one()]); },
    clear: function () { return tx('readwrite', function (s) { return s.clear(); }).then(function () { have = {}; arch = {}; }); }
  };
  var css = '.leaflet-container{position:relative;overflow:hidden;background:#eadfc8}.leaflet-bottom,.leaflet-top{position:absolute;z-index:1000;pointer-events:none}.leaflet-bottom{bottom:0}.leaflet-top{top:0}.leaflet-left{left:0;direction:ltr;text-align:left}.leaflet-right{right:0}.leaflet-control{pointer-events:auto;position:relative}.leaflet-left .leaflet-control{margin-left:10px}.leaflet-bottom .leaflet-control{margin-bottom:12px}.leaflet-control-zoom{width:32px;border-radius:9px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.35)}.leaflet-control-zoom a{display:block;width:32px;height:32px;line-height:32px;text-align:center;font:700 21px/32px Tajawal,sans-serif;background:#fff;color:#2a1508;cursor:pointer;user-select:none;-webkit-user-select:none}.leaflet-control-zoom-in{border-bottom:1px solid #ddd}.leaflet-control-attribution{background:rgba(255,255,255,.7);color:#4a3018;padding:1px 6px;margin-bottom:14px}.wmko{position:absolute;width:0;height:0}.wmk{position:absolute}.wtt{position:absolute;left:50%;bottom:calc(100% + 3px);transform:translateX(-50%);white-space:nowrap;background:#fff;color:#2a1508;border-radius:8px;padding:2px 7px;font:800 11px Tajawal,sans-serif}';
  window.wMapGL = function (cb, bad) {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = A + 'maplibre-gl.css'; document.head.appendChild(l);
    function js(u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
    var ft = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('500 20px Tajawal', 'وسمي'), document.fonts.load('800 20px Tajawal', 'وسمي')]).catch(function () {}) : 0;
    Promise.all([js(A + 'maplibre-gl.js'), js(A + 'pmtiles.js'), Promise.race([ft, new Promise(function (r) { setTimeout(r, 1500); })])]).then(function () { build(); cb(); }).catch(function (e) { console.error(e); bad && bad(); });
  };
})();
