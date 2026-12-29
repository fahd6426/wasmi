/* حساب الطريق داخل الجوال بدون نت. البيانات: OpenStreetMap (ODbL)، ملف roads.wsr */
'use strict';
var G = null, SP = { city: [30, 22, 18, 9, 5, 3], desert: [28, 21, 18, 9, 6, 11] };
function load(buf) {
  var u = buf[0] === 31 && buf[1] === 139 ? fflate.gunzipSync(buf) : buf, dv = new DataView(u.buffer, u.byteOffset), N = dv.getUint32(4, true), M = dv.getUint32(8, true), S = dv.getUint32(12, true), o = 16 + S * 4, sec = [], i, p;
  for (i = 0; i < S; i++) { var l = dv.getUint32(16 + i * 4, true); sec.push(u.subarray(o, o + l)); o += l; }
  function rd(b) { var q = 0; return { u: function () { var r = 0, s = 1, c; do { c = b[q++]; r += (c & 127) * s; s *= 128; } while (c > 127); return r; }, z: function () { var v = this.u(); return v & 1 ? -(v + 1) / 2 : v / 2; }, at: function () { return q; } }; }
  var X = new Int32Array(N), Y = new Int32Array(N), a = rd(sec[0]), b = rd(sec[1]), x = 0, y = 0;
  for (i = 0; i < N; i++) { x += a.z(); y += b.z(); X[i] = x; Y[i] = y; }
  var A = new Int32Array(M), B = new Int32Array(M), P = new Uint16Array(M), GX = new Uint32Array(M + 1), GY = new Uint32Array(M + 1), LN = new Float32Array(M), H = new Uint32Array(N + 2), e = rd(sec[2]), n = rd(sec[4]), gx = rd(sec[5]), gy = rd(sec[6]), pa = 0;
  for (i = 0; i < M; i++) {
    pa += e.u(); A[i] = pa; B[i] = pa + e.z(); P[i] = n.u(); GX[i] = gx.at(); GY[i] = gy.at(); H[A[i] + 2]++; H[B[i] + 2]++;
    var cx = X[A[i]], cy = Y[A[i]], k = Math.cos(cy * 1.7453293e-7), L = 0, qx, qy; for (p = 0; p < P[i]; p++) { qx = cx + gx.z(); qy = cy + gy.z(); L += Math.hypot((qx - cx) * k, qy - cy); cx = qx; cy = qy; } L += Math.hypot((X[B[i]] - cx) * k, Y[B[i]] - cy); LN[i] = L * 1.1132;
  }
  for (i = 2; i < N + 2; i++) H[i] += H[i - 1];
  var J = new Uint32Array(M * 2); for (i = 0; i < M; i++) { J[H[A[i] + 1]++] = i; J[H[B[i] + 1]++] = i; }
  G = { N: N, M: M, X: X, Y: Y, A: A, B: B, P: P, GX: GX, GY: GY, LN: LN, H: H, J: J, T: sec[3], gx: sec[5], gy: sec[6], g: new Float32Array(N), pv: new Int32Array(N) };
}
function geo(i) { var o = [[G.X[G.A[i]], G.Y[G.A[i]]]], qx = G.GX[i], qy = G.GY[i], x = o[0][0], y = o[0][1], v, s, c; for (var p = 0; p < G.P[i]; p++) { v = 0; s = 0; do { c = G.gx[qx++]; v |= (c & 127) << s; s += 7; } while (c > 127); x += v & 1 ? -((v + 1) >>> 1) : v >>> 1; v = 0; s = 0; do { c = G.gy[qy++]; v |= (c & 127) << s; s += 7; } while (c > 127); y += v & 1 ? -((v + 1) >>> 1) : v >>> 1; o.push([x, y]); } o.push([G.X[G.B[i]], G.Y[G.B[i]]]); return o; }
/* أقرب الطرق لنقطة */
function snap(la, lo, mode) {
  var px = lo * 1e5, py = la * 1e5, k = Math.cos(la * Math.PI / 180), best = [], lim = 1e12, i, X = G.X, Y = G.Y, A = G.A, B = G.B, LN = G.LN;
  for (i = 0; i < G.M; i++) {
    var ax = (X[A[i]] - px) * k, ay = Y[A[i]] - py, r = Math.sqrt(ax * ax + ay * ay) * 1.1132 - LN[i]; if (r > lim) continue;
    var g = geo(i), acc = 0, bd = 1e12, bs = 0, bp = null;
    for (var j = 1; j < g.length; j++) { var x0 = (g[j - 1][0] - px) * k, y0 = g[j - 1][1] - py, dx = (g[j][0] - px) * k - x0, dy = g[j][1] - py - y0, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(x0 * dx + y0 * dy) / l)) : 0, d = Math.hypot(x0 + t * dx, y0 + t * dy) * 1.1132, sl = Math.sqrt(l) * 1.1132; if (d < bd) { bd = d; bs = acc + t * sl; bp = [px + (x0 + t * dx) / k, py + y0 + t * dy, j]; } acc += sl; }
    if (bd <= lim) { best.push({ e: i, d: bd, s: bs, p: bp, g: g }); if (best.length > 24) { best.sort(function (a, b) { return a.d - b.d; }); best.length = 12; } var mn = 1e12; for (j = 0; j < best.length; j++) mn = Math.min(mn, best[j].d); lim = mn * 1.4 + 120; }
  }
  best.sort(function (a, b) { return a.d - b.d; }); return best.filter(function (b) { return b.d <= best[0].d * 1.4 + 120; }).slice(0, 10);
}
function route(q) {
  var S = snap(q.a[0], q.a[1]), E = snap(q.b[0], q.b[1]); if (!S.length || !E.length) return null;
  var V = SP[q.mode] || SP.desert, T = G.T, A = G.A, B = G.B, LN = G.LN, X = G.X, Y = G.Y, g = G.g, pv = G.pv, OFF = 1.6; g.fill(Infinity); pv.fill(-1);
  function sp(i) { var t = T[i], v = V[t & 7]; if (t & 8 && (t & 7) < 5) v = Math.min(v, q.mode === 'city' ? 9 : 13); return v; }
  var tx = q.b[1] * 1e5, ty = q.b[0] * 1e5, kk = Math.cos(q.b[0] * Math.PI / 180), W = 1.1132 / V[0];
  function h(n) { return Math.hypot((X[n] - tx) * kk, Y[n] - ty) * W * .97; }
  var hk = new Float32Array(1 << 16), hv = new Int32Array(1 << 16), hn = 0;
  function push(f, n) { if (hn === hk.length) { var a = new Float32Array(hn * 2), b = new Int32Array(hn * 2); a.set(hk); b.set(hv); hk = a; hv = b; } var i = hn++; while (i) { var p = (i - 1) >> 1; if (hk[p] <= f) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = f; hv[i] = n; }
  function pop() { var r = hv[0], f = hk[--hn], n = hv[hn], i = 0; for (;;) { var c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= f) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = f; hv[i] = n; return r; }
  var goal = {}, bc = Infinity, bn = -1, be = null, dir = null, src = {};
  E.forEach(function (c) { var i = c.e, v = sp(i), o = c.d / OFF; function add(n, t) { (goal[n] = goal[n] || []).push([t, c]); } add(A[i], o + c.s / v); if (!(T[i] & 16)) add(B[i], o + Math.max(0, LN[i] - c.s) / v); });
  S.forEach(function (s, si) {
    var i = s.e, v = sp(i), o = s.d / OFF; function add(n, t) { if (t < g[n]) { g[n] = t; pv[n] = -2 - si; push(t + h(n), n); } } add(B[i], o + Math.max(0, LN[i] - s.s) / v); if (!(T[i] & 16)) add(A[i], o + s.s / v);
    E.forEach(function (c) { if (c.e !== i || (T[i] & 16 && c.s < s.s)) return; var t = o + c.d / OFF + Math.abs(c.s - s.s) / v; if (t < bc) { bc = t; bn = -1; dir = [s, c]; } });
  });
  var H = G.H, J = G.J, done = 0;
  while (hn) {
    var f = hk[0], n = pop(), gn = g[n]; if (f >= bc) break; if (f > gn + h(n) + 1e-1 + gn * 1e-6) continue; done++;
    var gl = goal[n]; if (gl) for (var z = 0; z < gl.length; z++) if (gn + gl[z][0] < bc) { bc = gn + gl[z][0]; bn = n; be = gl[z][1]; dir = null; }
    for (var j = H[n]; j < H[n + 1]; j++) { var i = J[j], m; if (A[i] === n) m = B[i]; else { if (T[i] & 16) continue; m = A[i]; } var t2 = gn + LN[i] / sp(i) + 1.2; if (t2 < g[m] - 1e-3) { g[m] = t2; pv[m] = i; push(t2 + h(m), m); } }
  }
  if (bc === Infinity) return null;
  function cut(c, from, to) { var a = []; /* جزء من طريق بين مسافتين */ var acc = 0, gg = c.g, k = Math.cos(gg[0][1] * 1.7453293e-7), r = from > to; if (r) { var t = from; from = to; to = t; } for (var j = 0; j < gg.length; j++) { if (j) { var l = Math.hypot((gg[j][0] - gg[j - 1][0]) * k, gg[j][1] - gg[j - 1][1]) * 1.1132, s0 = acc, s1 = acc + l; [from, to].forEach(function (w) { if (w > s0 && w < s1) { var u = (w - s0) / l; a.push([gg[j - 1][0] + (gg[j][0] - gg[j - 1][0]) * u, gg[j - 1][1] + (gg[j][1] - gg[j - 1][1]) * u]); } }); acc = s1; } if (acc >= from - .01 && acc <= to + .01) a.push(gg[j]); } return r ? a.reverse() : a; }
  var pts = [], len = 0, un = 0, s0, st; function app(a) { a.forEach(function (p) { var l = pts[pts.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) pts.push(p); }); }
  function soft(i) { return T[i] & 8 || (T[i] & 7) >= 5; }
  if (dir) { app(cut(dir[0], dir[0].s, dir[1].s)); if (!pts.length) pts.push(dir[0].p.slice(0, 2)); len = Math.abs(dir[0].s - dir[1].s); if (soft(dir[0].e)) un = len; st = dir[0]; be = dir[1]; }
  else {
    var es = [], c = bn; while (pv[c] >= 0) { var ei = pv[c]; es.push([ei, A[ei] === c && B[ei] !== c]); c = A[ei] === c ? B[ei] : A[ei]; } st = S[-2 - pv[c]];
    var tb = B[st.e] === c && !(A[st.e] === c && st.s < LN[st.e] / 2); app(cut(st, st.s, tb ? 1e9 : 0)); var l0 = tb ? LN[st.e] - st.s : st.s; len += l0; if (soft(st.e)) un += l0;
    es.reverse().forEach(function (q) { var gg = geo(q[0]); app(q[1] ? gg.reverse() : gg); len += LN[q[0]]; if (soft(q[0])) un += LN[q[0]]; });
    var fa = A[be.e] === bn && !(B[be.e] === bn && !(T[be.e] & 16) && be.s > LN[be.e] / 2); app(cut(be, fa ? 0 : 1e9, be.s)); var l1 = fa ? be.s : LN[be.e] - be.s; len += l1; if (soft(be.e)) un += l1;
  }
  return { sh: pts.map(function (p) { return [p[1] / 1e5, p[0] / 1e5]; }), len: len, s0: st.d, e0: be.d, un: un, t: bc, done: done };
}
/* أقرب مسفلت، وأقرب أي طريق، وأقرب حي سكني */
function near(la, lo) {
  var px = lo * 1e5, py = la * 1e5, k = Math.cos(la * Math.PI / 180), X = G.X, Y = G.Y, A = G.A, B = G.B, LN = G.LN, T = G.T, R = { paved: null, any: null, town: null }, L = { paved: 1e12, any: 1e12, town: 1e12 };
  for (var i = 0; i < G.M; i++) {
    var c = T[i] & 7, soft = T[i] & 8 || c >= 5, ax = (X[A[i]] - px) * k, ay = Y[A[i]] - py, r = Math.sqrt(ax * ax + ay * ay) * 1.1132 - LN[i];
    if (r > L.any && (soft || r > L.paved) && (c !== 3 || r > L.town)) continue;
    var g = geo(i), bd = 1e12, bp = null; for (var j = 1; j < g.length; j++) { var x0 = (g[j - 1][0] - px) * k, y0 = g[j - 1][1] - py, dx = (g[j][0] - px) * k - x0, dy = g[j][1] - py - y0, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(x0 * dx + y0 * dy) / l)) : 0, d = Math.hypot(x0 + t * dx, y0 + t * dy) * 1.1132; if (d < bd) { bd = d; bp = [(py + y0 + t * dy) / 1e5, (px + (x0 + t * dx) / k) / 1e5]; } }
    var o = { d: bd, la: bp[0], lo: bp[1] }; if (bd < L.any) { L.any = bd; R.any = o; } if (!soft && c <= 2 && bd < L.paved) { L.paved = bd; R.paved = o; } if (c === 3 && bd < L.town) { L.town = bd; R.town = o; }
  }
  return R;
}
/* بين نقطتين: فيه حي سكني حولها؟ أو طريق سريع يقطع الخط (سياج)؟ */
function open(a, b) {
  var k = Math.cos(a[0] * Math.PI / 180) * 1.1132, ox = a[1] * 1e5, oy = a[0] * 1e5, bx = (b[1] * 1e5 - ox) * k, by = (b[0] * 1e5 - oy) * 1.1132, L = Math.hypot(bx, by), mx = bx / 2, my = by / 2, o = { town: false, cross: false };
  function sd(px, py, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l)) : 0; return Math.hypot(px - x0 - t * dx, py - y0 - t * dy); }
  function sg(x0, y0, x1, y1, x, y) { return (x1 - x0) * (y - y0) - (y1 - y0) * (x - x0); }
  for (var i = 0; i < G.M; i++) {
    var c = G.T[i] & 7; if (c > 1 && c !== 3) continue; var ax = (G.X[G.A[i]] - ox) * k - mx, ay = (G.Y[G.A[i]] - oy) * 1.1132 - my; if (Math.hypot(ax, ay) - G.LN[i] > L / 2 + 260) continue;
    var g = geo(i); for (var j = 1; j < g.length; j++) {
      var x0 = (g[j - 1][0] - ox) * k, y0 = (g[j - 1][1] - oy) * 1.1132, x1 = (g[j][0] - ox) * k, y1 = (g[j][1] - oy) * 1.1132, X = sg(0, 0, bx, by, x0, y0) * sg(0, 0, bx, by, x1, y1) <= 0 && sg(x0, y0, x1, y1, 0, 0) * sg(x0, y0, x1, y1, bx, by) <= 0;
      if (c <= 1) { if (X) o.cross = true; } else if (X || Math.min(sd(0, 0, x0, y0, x1, y1), sd(bx, by, x0, y0, x1, y1), sd(x0, y0, 0, 0, bx, by)) < 200) o.town = true;
    }
    if (o.town || o.cross) return o;
  }
  return o;
}
if (typeof self !== 'undefined' && typeof window === 'undefined' && self.postMessage) self.onmessage = function (e) { var d = e.data; try { if (d.buf) { load(new Uint8Array(d.buf)); self.postMessage({ id: d.id, ok: 1 }); } else self.postMessage({ id: d.id, r: d.n ? near(d.n[0], d.n[1]) : d.o ? open(d.o[0], d.o[1]) : route(d.q) }); } catch (x) { self.postMessage({ id: d.id, err: String(x && x.message || x) }); } };
if (typeof module !== 'undefined') module.exports = { load: load, route: route, near: near, open: open };
