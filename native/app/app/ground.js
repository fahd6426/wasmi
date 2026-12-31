/* القارمن يشوف الأرض: موية وأرض رطبة من آخر صور القمر (Sentinel-2)، ووجوه الطعوس من ارتفاعات كوبرنيكوس. كله داخل الجوال بعد ما ينزل مرة */
(function (root) {
  var D = .0006, X0 = 34, Y1 = 33, S = 512, R = Math.PI / 180, inf = root.fflate && root.fflate.inflateSync;
  function gx(lo) { return Math.floor((lo - X0) / D); } function gy(la) { return Math.floor((Y1 - la) / D); }
  /* ملف مربعات: طول الفهرس، الفهرس JSON، ثم كل مربع ٥١٢×٥١٢ مضغوط */
  function Pack(buf) { var u = new Uint8Array(buf), n = new DataView(buf).getUint32(0, true); this.u = u; this.j = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))); this.o = 4 + n; this.c = {}; this.q = []; this.lk = null; this.lb = null; }
  Pack.prototype.at = function (x, y) {
    var k = (x >> 9) + '_' + (y >> 9);
    if (k !== this.lk) { this.lk = k; var b = this.c[k]; if (b === undefined) { var e = this.j.c[k]; b = this.c[k] = e ? (root.fflate || {}).inflateSync ? root.fflate.inflateSync(this.u.subarray(this.o + e[0], this.o + e[0] + e[1]), { out: new Uint8Array(S * S) }) : inf(this.u.subarray(this.o + e[0], this.o + e[0] + e[1])) : null; this.q.push(k); if (this.q.length > 48) delete this.c[this.q.shift()]; } this.lb = b; }
    return this.lb ? this.lb[((y & 511) << 9) | (x & 511)] : 0;
  };
  Pack.prototype.day = function (la, lo) { var e = this.j.c[(gx(lo) >> 9) + '_' + (gy(la) >> 9)]; return e && e[2] || this.j.d; };
  var G = { wet: null, ter: null, Pack: Pack, haz: null };
  function wv(x, y) { return G.wet ? G.wet.at(x, y) : 0; } function tv(x, y) { return G.ter ? G.ter.at(x, y) : 0; }
  var mute = {}, dry = null, NM = { 5: 'أرض رطبة', 6: 'موية', 7: 'وجه الطعس الناعم', 8: 'نزلة طعس قوية' }, OCT = ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'];
  function pos(p, h, f, s) { var c = Math.cos(p.la * R); return [p.la + (h[1] * f - h[0] * s) / 110574, p.lo + (h[0] * f + h[1] * s) / 111320 / c]; }
  function wetAt(p, h, f) { var n = 0, m = 0; for (var s = -35; s <= 35; s += 35) { var q = pos(p, h, f, s), v = wv(gx(q[1]), gy(q[0])); if (v) n++; if (v === 2) m++; } return n >= 2 ? (m >= 2 ? 2 : 1) : 0; }
  function rot(h, d) { var c = Math.cos(d * R), s = Math.sin(d * R); return [h[0] * c + h[1] * s, -h[0] * s + h[1] * c]; }
  /* h اتجاه السير [شرق، شمال] */
  G.look = function (p, h, sp) {
    if (!G.wet && !G.ter) return null; var t = p.t, L = Math.max(sp < 2.6 ? 120 : 220, Math.min(700, sp * 26)), f, r, q, v;
    var here = wv(gx(p.lo), gy(p.la)); if (!here) dry = dry || p; else dry = null;
    if (!here && G.wet) for (f = 40, r = 0; f <= L; f += 40) {
      v = wetAt(p, h, f); r = v ? r + 1 : 0;
      if (r >= 3) {
        var k = v === 2 || wetAt(p, h, f - 40) === 2 ? 6 : 5, st = f - 80; if (t - (mute.w || -1e15) < 4 * 60000) break;
        var side = 0; for (var a = 15; a <= 90 && !side; a += 15) for (var z = 1; z >= -1 && !side; z -= 2) { var hh = rot(h, a * z), ok = 1; for (q = 40; q <= st + 500 && ok; q += 40) if (wetAt(p, hh, q)) ok = 0; if (ok) side = z; }
        q = pos(p, h, st, 0); return { x: { k: k, id: 'w', n: NM[k] }, f: st, s: 0, la: q[0], lo: q[1], tip: side ? (side > 0 ? 'لف يمين' : 'لف يسار') + ' عنها' : 'خفف وارجع', day: G.wet.day(q[0], q[1]) };
      }
    }
    if (G.ter && t - (mute.d || -1e15) > 90000) for (f = 30; f <= Math.min(L, 260); f += 30) {
      q = pos(p, h, f, 0); v = tv(gx(q[1]), gy(q[0])); if (!v || v > 8) continue;
      var A = (v - 1) * 45 * R, cs = Math.sin(A) * h[0] + Math.cos(A) * h[1]; if (Math.abs(cs) < .6) break;
      return { x: { k: cs < 0 ? 7 : 8, id: 'd', n: NM[cs < 0 ? 7 : 8] }, f: f, s: 0, la: q[0], lo: q[1], tip: cs < 0 ? 'اطلعه من جهة ' + OCT[(v + 3) % 8] : 'وقف وشف قبل تنزل' };
    }
    return null;
  };
  G.mark = function (id, t) { mute[id] = t; };
  /* خط بر يلف عن الموية والرطوبة ووجوه الطعوس والجبال والقلبان. يرجع null إذا المستقيم سالك أو ما لقى */
  G.path = function (a, b, force) {
    if (root.wPay && !wPay.safe()) return null; if (!G.wet && !G.ter) return null; var c = Math.cos((a.la + b.la) / 2 * R), dist = Math.hypot((a.la - b.la) * 110574, (a.lo - b.lo) * 111320 * c); if (dist < 200 || dist > 90000) return null;
    var pad = Math.max(16, Math.round(dist / 66 * .35)), xa = Math.min(gx(a.lo), gx(b.lo)) - pad, xb = Math.max(gx(a.lo), gx(b.lo)) + pad, ya = Math.min(gy(a.la), gy(b.la)) - pad, yb = Math.max(gy(a.la), gy(b.la)) + pad, F = Math.max(1, Math.ceil(Math.max(xb - xa, yb - ya) / 420)), w = Math.ceil((xb - xa + 1) / F), h = Math.ceil((yb - ya + 1) / F), N = w * h, C = new Float32Array(N), x, y, i, j, v, u;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var m = 1; for (j = 0; j < F; j++) for (i = 0; i < F; i++) { var px = xa + x * F + i, py = ya + y * F + j; v = wv(px, py); if (v === 2) m = Math.max(m, 900); else if (v === 1) m = Math.max(m, 60); u = tv(px, py); if (u === 9) m = Math.max(m, F > 2 ? 40 : 300); else if (u === 10) m = Math.max(m, 4); else if (u) m = Math.max(m, F > 2 ? 3 : 14); } C[y * w + x] = m; }
    /* نبعد شوي عن حافة الموية والرطب */
    var E = C.slice(); for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (C[i] < 3 && (C[i - 1] >= 60 || C[i + 1] >= 60 || C[i - w] >= 60 || C[i + w] >= 60)) E[i] = 4; } C = E;
    if (G.haz) G.haz(Y1 - yb * D, X0 + xa * D, Y1 - ya * D, X0 + (xb + 1) * D).forEach(function (p) { x = Math.floor((gx(p.lo) - xa) / F); y = Math.floor((gy(p.la) - ya) / F); if (x >= 0 && y >= 0 && x < w && y < h) C[y * w + x] = Math.max(C[y * w + x], F > 2 ? 20 : 300); });
    function id(p) { return Math.floor((gy(p.la) - ya) / F) * w + Math.floor((gx(p.lo) - xa) / F); }
    var s = id(a), g = id(b), kx = c, dg = Math.hypot(kx, 1.0);
    function ray(p, q) { var x0 = p % w, y0 = p / w | 0, x1 = q % w, y1 = q / w | 0, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1, z = 0, mx = 0; for (var k = 0; k <= n; k++) { var cc = C[Math.round(y0 + (y1 - y0) * k / n) * w + Math.round(x0 + (x1 - x0) * k / n)]; z += cc; if (cc > mx && k > 2 && k < n - 2) mx = cc; } return { m: mx, a: z / (n + 1) }; }
    var dr = ray(s, g); if (!force && dr.m < 14) return null;
    var cost = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), hq = [], hk = [];
    function push(n, k) { var i = hq.length; hq.push(n); hk.push(k); while (i) { var p = (i - 1) >> 1; if (hk[p] <= k) break; hq[i] = hq[p]; hk[i] = hk[p]; i = p; } hq[i] = n; hk[i] = k; }
    function pop() { var n = hq[0], ln = hq.pop(), lk = hk.pop(), L = hq.length, i = 0; if (L) { for (;;) { var l = 2 * i + 1; if (l >= L) break; if (l + 1 < L && hk[l + 1] < hk[l]) l++; if (hk[l] >= lk) break; hq[i] = hq[l]; hk[i] = hk[l]; i = l; } hq[i] = ln; hk[i] = lk; } return n; }
    var gX = g % w, gY = g / w | 0; function est(n) { return Math.hypot((n % w - gX) * kx, (n / w | 0) - gY); }
    var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], DL = [kx, kx, 1, 1, dg, dg, dg, dg], done = new Uint8Array(N); cost[s] = 0; push(s, est(s));
    while (hq.length) { var n = pop(); if (n === g) break; if (done[n]) continue; done[n] = 1; x = n % w; y = n / w | 0; for (i = 0; i < 8; i++) { var nx = x + DX[i], ny = y + DY[i]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; var q = ny * w + nx, nc = cost[n] + DL[i] * (C[n] + C[q]) / 2; if (nc < cost[q]) { cost[q] = nc; from[q] = n; push(q, nc + est(q)); } } }
    if (from[g] < 0) return null; var P = [g]; while (P[P.length - 1] !== s) P.push(from[P[P.length - 1]]); P.reverse();
    /* نشد الخط: نحذف اللفات الزايدة */
    var K = [P[0]], ci = 0; while (ci < P.length - 1) { var far = ci + 1, base = 0; for (j = ci + 1; j < P.length; j++) { base = Math.max(base, C[P[j]]); if (j - ci > 160) break; var e = ray(P[ci], P[j]); if (e.m <= Math.max(1.01, base < 14 ? 4 : base) && e.m < 14) far = j; } K.push(P[far]); ci = far; }
    var sh = K.map(function (n) { return [Y1 - (ya + ((n / w | 0) + .5) * F) * D, X0 + (xa + (n % w + .5) * F) * D]; }); sh[0] = [a.la, a.lo]; sh[sh.length - 1] = [b.la, b.lo];
    var len = 0, bad = 0; for (i = 1; i < sh.length; i++) len += Math.hypot((sh[i][0] - sh[i - 1][0]) * 110574, (sh[i][1] - sh[i - 1][1]) * 111320 * c);
    for (i = 3; i < P.length - 3; i++) if (C[P[i]] >= 60) bad++;
    return { sh: sh, len: len, bad: bad / P.length, was: dr.m };
  };
  /* الخط المستقيم سالك؟ لا جبل ولا ميلان ولا وجه طعس ولا رطوبة ولا قليب بالطريق */
  G.clear = function (a, b) {
    if (!G.ter) return false; var c = Math.cos(a.la * R), dx = (b.lo - a.lo) * 111320 * c, dy = (b.la - a.la) * 110574, L = Math.hypot(dx, dy), n = Math.ceil(L / 25) || 1, i;
    for (i = 0; i <= n; i++) { var x = gx(a.lo + (b.lo - a.lo) * i / n), y = gy(a.la + (b.la - a.la) * i / n); if (wv(x, y) || tv(x, y)) return false; }
    if (G.haz) { var m = .0006, H = G.haz(Math.min(a.la, b.la) - m, Math.min(a.lo, b.lo) - m, Math.max(a.la, b.la) + m, Math.max(a.lo, b.lo) + m); for (i = 0; i < H.length; i++) { var px = (H[i].lo - a.lo) * 111320 * c, py = (H[i].la - a.la) * 110574, u = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L / L)) : 0; if (Math.hypot(px - u * dx, py - u * dy) < 45) return false; } }
    return true;
  };
  G.at = function (la, lo) { return { w: wv(gx(lo), gy(la)), t: tv(gx(lo), gy(la)) }; };
  if (typeof module !== 'undefined') { module.exports = G; return; }
  root.wGround = G;

  /* ===== التحميل والحفظ ===== */
  var URLW = 'https://raw.githubusercontent.com/fahd6426/wasmi/ground/';
  function db() { return new Promise(function (ok, no) { var r = indexedDB.open('wground', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = no; }); }
  function get(k) { return db().then(function (d) { return new Promise(function (ok, no) { var r = d.transaction('f').objectStore('f').get(k); r.onsuccess = function () { ok(r.result); }; r.onerror = no; }); }); }
  function put(k, v) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('f', 'readwrite'); t.objectStore('f').put(v, k); t.oncomplete = ok; t.onerror = no; }); }); }
  function setW(b) { try { G.wet = new Pack(b); layer(); } catch (e) {} }
  function start() {
    fetch('/route/terrain.wsg').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { G.ter = new Pack(b); layer(); }).catch(function () {});
    get('wet').then(function (b) { if (b) setW(b); }).catch(function () {}).then(fresh); window.addEventListener('online', function () { setTimeout(fresh, 4000); });
  }
  var fb = 0;
  function fresh() {
    if (fb || !navigator.onLine) return; fb = 1;
    fetch(URLW + 'ground.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (G.wet && G.wet.j.v === j.v) return; return fetch(URLW + 'ground.wsg?v=' + j.v).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { setW(b); return put('wet', b); }); }).catch(function () {}).then(function () { fb = 0; });
  }
  /* ===== تلوين الخريطة ===== */
  var on = 0;
  function tile(z, x, y) {
    var n = Math.pow(2, z), cv = document.createElement('canvas'); cv.width = cv.height = 256; var cx = cv.getContext('2d'), im = cx.createImageData(256, 256), d = im.data, any = 0, i, j, xs = new Int32Array(256);
    for (i = 0; i < 256; i++) xs[i] = gx((x + (i + .5) / 256) / n * 360 - 180);
    for (j = 0; j < 256; j++) { var yy = gy(Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + (j + .5) / 256) / n))) / R); for (i = 0; i < 256; i++) { var v = wv(xs[i], yy), q = (j * 256 + i) * 4; if (v === 2) { d[q] = 38; d[q + 1] = 128; d[q + 2] = 235; d[q + 3] = 150; any = 1; } else if (v === 1) { d[q] = 222; d[q + 1] = 58; d[q + 2] = 46; d[q + 3] = 115; any = 1; } else if (z > 11 && (v = tv(xs[i], yy)) && v < 9 && ((i + j) & 7) < 3) { d[q] = 120; d[q + 1] = 40; d[q + 2] = 10; d[q + 3] = 150; any = 1; } } }
    if (any) cx.putImageData(im, 0, 0);
    return new Promise(function (ok) { cv.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok({ data: a }); }); }); });
  }
  function layer() {
    if (root.wPay && !wPay.safe()) return; if (!window.NV || !NV.map || !NV.map._do) { setTimeout(layer, 1500); return; }
    NV.map._do(function () { var g = NV.map.g; if (!on) { on = 1; maplibregl.addProtocol('wgr', function (q) { var a = /(\d+)\/(\d+)\/(\d+)/.exec(q.url); return tile(+a[1], +a[2], +a[3]); }); }
      if (g.getSource('wgr')) { try { g.getSource('wgr').setTiles(['wgr://{z}/{x}/{y}?' + Date.now()]); } catch (e) {} return; }
      g.addSource('wgr', { type: 'raster', tiles: ['wgr://{z}/{x}/{y}'], tileSize: 256, minzoom: 9, maxzoom: 14 }); g.addLayer({ id: 'wgr', type: 'raster', source: 'wgr', minzoom: 9, paint: { 'raster-resampling': 'nearest', 'raster-fade-duration': 0 } }, g.getLayer('ov') ? 'ov' : undefined); });
  }
  setTimeout(start, 2500); window.addEventListener('wpay', layer);
})(typeof window !== 'undefined' ? window : globalThis);
