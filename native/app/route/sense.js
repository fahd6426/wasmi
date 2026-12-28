/* يفهم حركة الشخص بدون نت: يكتشف إنه يلف حول نفس المكان. كله داخل الجوال وما ينرسل شي */
(function (root) {
  function hav(a, b) { var k = Math.cos((a.la + b.la) * .0087266463); return Math.hypot((a.la - b.la) * 110574, (a.lo - b.lo) * 111320 * k); }
  function brg(a, b) { return (Math.atan2((b.lo - a.lo) * Math.cos(a.la * .0174533), b.la - a.la) * 57.29578 + 360) % 360; }
  function Sense() { this.reset(); }
  Sense.prototype.reset = function () { this.P = []; this.base = []; this.hits = []; this.dw = null; };
  /* p: {t, la, lo, acc, sp} — ترجع {n, at} إذا شكّت إنه ضايع */
  Sense.prototype.add = function (p) {
    if (!(p.acc <= 60)) return null;
    var P = this.P, l = P[P.length - 1], me = this;
    if (!l) { p.s = 0; p.h = null; P.push(p); this.base.push(p); this.dw = p; return null; }
    if (p.t - l.t > 45 * 60000) { this.P = [p]; p.s = 0; p.h = null; this.hits = []; this.dw = p; this.base.push(p); return null; }
    var d = hav(l, p), dt = (p.t - l.t) / 1000; if (dt > 0 && d / dt > 60) return null;
    /* وقفة طويلة: مخيم أو سيارة. الرجوع لها مو ضياع */
    if (hav(this.dw, p) > 80) this.dw = p; else if (p.t - this.dw.t > 10 * 60000 && !this.base.some(function (b) { return hav(b, p) < 120; })) this.base.push(this.dw);
    var walk = (p.sp != null && p.sp >= 0 ? p.sp : dt ? d / dt : 0) < 2.6, step = walk ? 15 : 45; if (d < step) return null;
    p.s = l.s + d; p.h = brg(l, p); p.w = walk; P.push(p);
    while (P.length > 1500 || p.t - P[0].t > 2 * 36e5) P.shift();
    var Lm = walk ? 450 : 1600, Rm = walk ? 90 : 300, near = walk ? 30 : 65, lh = this.hits[this.hits.length - 1];
    /* وصل مخيمه أو سيارته: يعرف طريقه، نبدأ من جديد */
    if (this.base.some(function (b) { return hav(b, p) < (walk ? 150 : 300); })) { this.hits = []; if (P.length > 1 && P.some(function (q) { return hav(q, p) > 500; })) { p.s = 0; this.P = [p]; } return null; }
    if (lh && p.s - lh.s < Lm * .6) return null;
    for (var j = P.length - 2, mx = 0; j >= 0; j--) {
      var q = P[j], r = hav(q, p); if (r > mx) mx = r;
      if (p.s - q.s < Lm || r > near || mx < Rm) continue;
      var df = q.h == null ? 0 : Math.abs(((p.h - q.h) + 540) % 360 - 180);
      if (df > 130) { /* راجع على نفس خطه: قاصد يرجع */ return null; }
      this.hits.push({ s: p.s, t: p.t, la: p.la, lo: p.lo }); break;
    }
    this.hits = this.hits.filter(function (x) { return p.t - x.t < 100 * 60000 && hav(x, p) < (walk ? 1500 : 6000); });
    if (this.hits.length >= 2 && this.hits[this.hits.length - 1].s === p.s) return { n: this.hits.length, at: p, walk: walk };
    return null;
  };
  Sense.prototype.calm = function () { this.hits = []; };
  /* غروب الشمس (دقايق من الآن) */
  function sunset(la, lo, now) {
    var d = new Date(now), st = Date.UTC(d.getUTCFullYear(), 0, 0), n = Math.floor((now - st) / 864e5), r = Math.PI / 180, g = 2 * Math.PI / 365 * (n - 1 + .5), eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), dc = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g), ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(la * r) * Math.cos(dc)) - Math.tan(la * r) * Math.tan(dc)) / r, m = 720 - 4 * (lo - ha) - eq, day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    return (day + m * 60000 - now) / 60000;
  }
  var E = { Sense: Sense, hav: hav, brg: brg, sunset: sunset }; if (typeof module !== 'undefined') module.exports = E; else root.wSense = E;
})(this);
