/* اللي قدامك: ينبه على الدحول والقلبان والجالات المعروفة قبل ما توصلها. كله بدون نت. ما فيه خريطة تعرف كل حفرة، فالسكوت ما يعني إن الأرض سالكة */
(function (root) {
  var R = Math.PI / 180;
  function H(d) {
    var G = this.G = {}, k = 0; this.seen = {}; this.last = 0; this.pv = null; this.hd = null;
    function put(a, o, x) { var c = Math.floor(a * 50) + '_' + Math.floor(o * 50); (G[c] = G[c] || []).push(x); }
    d.p.forEach(function (p) { put(p[1], p[2], { id: 'p' + k++, k: p[0], la: p[1], lo: p[2], n: p[3] }); });
    d.c.forEach(function (l) { var id = 'c' + k++; for (var i = 0; i + 3 < l.length; i += 2) { var s = { id: id, k: 2, a: [l[i], l[i + 1]], b: [l[i + 2], l[i + 3]] }, n = Math.max(1, Math.ceil(Math.hypot(s.a[0] - s.b[0], s.a[1] - s.b[1]) / .015)), u = {}; for (var j = 0; j <= n; j++) { var la = s.a[0] + (s.b[0] - s.a[0]) * j / n, lo = s.a[1] + (s.b[1] - s.a[1]) * j / n, c = Math.floor(la * 50) + '_' + Math.floor(lo * 50); if (!u[c]) { u[c] = 1; put(la, lo, s); } } } });
  }
  /* p:{la,lo,t} sp م/ث → أقرب خطر قدامه أو null */
  H.prototype.look = function (p, sp) {
    var c = Math.cos(p.la * R), me = this;
    function xy(la, lo) { return [(lo - p.lo) * 111320 * c, (la - p.la) * 110574]; }
    if (!this.pv) { this.pv = p; return null; }
    var m = xy(this.pv.la, this.pv.lo), d = Math.hypot(m[0], m[1]);
    if (d > 2000) { this.pv = p; this.hd = null; return null; }
    if (d >= (sp > 6 ? 18 : 9)) { this.hd = [-m[0] / d, -m[1] / d]; this.pv = p; }
    if (!this.hd || !(sp > .8) || sp > 34) return null;
    var h = this.hd, L = Math.max(sp < 2.6 ? 60 : 160, Math.min(650, sp * 24)), best = null, i0 = Math.floor(p.la * 50), j0 = Math.floor(p.lo * 50);
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) (this.G[(i0 + i) + '_' + (j0 + j)] || []).forEach(function (x) {
      if (p.t - (me.seen[x.id] || -1e15) < (x.k === 2 ? 4 : 20) * 60000) return; var f, s;
      if (x.k < 2) { var v = xy(x.la, x.lo); f = v[0] * h[0] + v[1] * h[1]; s = v[0] * h[1] - v[1] * h[0]; if (f < 5 || f > L || Math.abs(s) > Math.max(35, f * .16)) return; }
      else { /* الجال: هل خط سيره يقطعه */ var a = xy(x.a[0], x.a[1]), b = xy(x.b[0], x.b[1]), ex = b[0] - a[0], ey = b[1] - a[1], q = h[0] * ey - h[1] * ex; if (Math.abs(q) < 1e-6) return; f = (a[0] * ey - a[1] * ex) / q; var u = (a[0] * h[1] - a[1] * h[0]) / q; if (u < 0 || u > 1 || f < 5 || f > Math.min(L, 400)) return; s = 0; }
      if (!best || f < best.f) best = { x: x, f: f, s: s, la: x.k < 2 ? x.la : p.la + h[1] * f / 110574, lo: x.k < 2 ? x.lo : p.lo + h[0] * f / 111320 / c };
    });
    return best;
  };
  H.prototype.mark = function (b, t) { this.seen[b.x.id] = t; };
  root.wHaz = H; if (typeof module !== 'undefined') { module.exports = H; return; }

  var hz = null, busy = 0, el = null, mk = null, tm = 0, tk = 0, LN = root.Capacitor && Capacitor.Plugins && Capacitor.Plugins.LocalNotifications;
  setTimeout(function () { fetch('/route/hz.json').then(function (r) { return r.json(); }).then(function (d) { hz = new H(d); root.wHazT = hz; }).catch(function () {}); }, 3500);
  var T = ['دحل أو حفرة', 'قليب', 'جرف عالي'];
  root.wAhead = function (p, c) {
    if (!hz || NV.ms || busy) return; var sp = c.speed != null && c.speed >= 0 ? c.speed : 0, b = hz.look({ la: p.la, lo: p.lo, t: p.t || Date.now() }, sp); if (!b) return;
    var t = p.t || Date.now(); if (t - hz.last < 8000) return; busy = 1;
    /* ماشي على طريق: الطريق مار جنبها أصلاً، ما نزعجه إلا إذا هي بوسط خطه */
    (root.wNear ? wNear(p) : Promise.reject()).then(function (n) { return n; }, function () { return {}; }).then(function (n) {
      busy = 0; if ((n.paved && n.paved.d < 25) || (n.any && n.any.d < 20 && (b.x.k === 2 || Math.abs(b.s) > 18))) { hz.mark(b, t - (b.x.k === 2 ? 3.8 : 19.8) * 60000); return; }
      hz.mark(b, t); hz.last = t; warn(b);
    });
  };
  function warn(b) {
    var k = T[b.x.k], nm = b.x.n || k, side = Math.abs(b.s) < Math.max(12, b.f * .05) ? '' : b.s > 0 ? ' على يمينك' : ' على يسارك', d = nvFmt(b.f);
    if (document.hidden) { if (LN) LN.schedule({ notifications: [{ id: 7004, title: 'انتبه! قدامك ' + nm, body: 'بعد ' + d + side + '، خفف السرعة', schedule: { at: new Date(Date.now() + 100), allowWhileIdle: true } }] }).catch(function () {}); return; }
    nvSay('انتبه، فيه خطر قدامك، خفف السرعة', ['warn']); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
    if (!el) { el = document.createElement('div'); el.id = 'hzB'; el.setAttribute('role', 'alert'); el.style.cssText = 'position:fixed;z-index:100000;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 66px);background:#c62f24;color:#fff;border-radius:22px;padding:14px 18px;font-family:Tajawal,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5);display:none'; el.innerHTML = '<b style="display:block;font-size:25px;font-weight:800;line-height:1.3"></b><span style="font-size:17px;font-weight:700"></span>'; el.onclick = hide; document.body.appendChild(el); }
    el.children[0].textContent = 'انتبه! قدامك ' + nm; el.children[1].textContent = 'بعد ' + d + side + ' · خفف السرعة'; el.style.display = 'block';
    if (NV.map) { rm(); mk = L.circleMarker([b.la, b.lo], { radius: 13, color: '#fff', weight: 4, fillColor: '#c62f24', fillOpacity: 1 }).addTo(NV.map); }
    clearTimeout(tm); tm = setTimeout(hide, 14000); clearTimeout(tk); tk = setTimeout(rm, 90000);
  }
  function rm() { if (mk) try { mk.remove ? mk.remove() : NV.map.removeLayer(mk); } catch (e) {} mk = null; }
  function hide() { if (el) el.style.display = 'none'; }
})(typeof window !== 'undefined' ? window : globalThis);
