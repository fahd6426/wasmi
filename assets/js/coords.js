/* يقرا الموقع من أي نص: أرقام، درجات ودقايق، وروابط قوقل ماب وخرايط أبل وويز. والروابط المختصرة يفتحها السيرفر */
(function (root) {
  var API = 'https://enormous-anteater.pikapod.net/webhook/wasmi-link?u=';
  function norm(s) {
    s = String(s || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/٫/g, '.').replace(/،/g, ',').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[−–]/g, '-');
    return s.trim();
  }
  function dec(s) { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return s; } }
  function pt(a, b, n) {
    a = +a; b = +b; if (!isFinite(a) || !isFinite(b)) return null;
    /* مقلوبة (الطول قبل العرض): نعدلها إذا كانت بالسعودية وما حولها */
    if (a > 33 && a < 57 && b > 15 && b < 33) { var c = a; a = b; b = c; }
    if (Math.abs(a) > 90 || Math.abs(b) > 180 || (!a && !b)) return null;
    var o = { la: Math.round(a * 1e6) / 1e6, lo: Math.round(b * 1e6) / 1e6 }; if (n) o.n = n; return o;
  }
  var N = '(-?\\d{1,3}(?:\\.\\d+)?)', SEP = '\\s*,\\s*';
  function name(u) {
    var m = /\/place\/([^\/@?]+)/.exec(u) || /maps\.apple\.com[^\s]*[?&](?:q|name)=([^&#\s]+)/.exec(u); if (!m) return '';
    var n = dec(m[1]).trim(); return /^[-\d.,\s°'"NSEW]+$/.test(n) ? '' : n.slice(0, 40);
  }
  function url(u) {
    var d = dec(u), m, r;
    r = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)(?!.*!3d)/.exec(d); if (r) return pt(r[1], r[2], name(u));
    r = new RegExp('[?&#](?:q|query|ll|sll|daddr|destination|coordinate|center|to)=(?:loc:)?\\s*' + N + SEP + N).exec(d); if (r) return pt(r[1], r[2], name(u));
    r = new RegExp('/(?:place|search|dir)/(?:[^@]*/)?' + N + SEP + N).exec(d); if (r) return pt(r[1], r[2]);
    if (/\/place\/|[?&]q=/.test(d) && (r = dms(d.replace(/^[^]*?(?:\/place\/|[?&]q=)/, '').split('/')[0]))) return r;
    r = new RegExp('/@' + N + ',' + N).exec(d); if (r) return pt(r[1], r[2], name(u));
    return null;
  }
  function dms(s) {
    s = s.replace(/شمالا?ً?/g, 'N').replace(/جنوبا?ً?/g, 'S').replace(/شرقا?ً?/g, 'E').replace(/غربا?ً?/g, 'W');
    var h = '([NSEWnsew])?', num = '(-?\\d{1,3}(?:\\.\\d+)?)\\s*(?:[°º˚]\\s*(?:(\\d{1,2}(?:\\.\\d+)?)\\s*[\'′’‘]\\s*(?:(\\d{1,2}(?:\\.\\d+)?)\\s*(?:["″”“]|\'\'|’’)?\\s*)?)?)?';
    var pre = /^[^\d]*[NSEW]\s*:?\s*-?\d/i.test(s) && !/^[^\d]*[a-z]{2,}\s*:?\s*-?\d/i.test(s);
    var re = new RegExp(pre ? h + '\\s*:?\\s*' + num : num + '\\s*' + h, 'g'), m, a = [];
    while ((m = re.exec(s)) && a.length < 2) {
      var H = (pre ? m[1] : m[4]) || '', v = pre ? m.slice(2, 5) : m.slice(1, 4); H = H.toUpperCase();
      if (!H && !/[°º˚]/.test(m[0])) continue;
      var x = Math.abs(+v[0]) + (+(v[1] || 0)) / 60 + (+(v[2] || 0)) / 3600; if (/^-/.test(v[0]) || H === 'S' || H === 'W') x = -x; a.push([x, H]);
    }
    if (a.length < 2) return null; return /[EW]/.test(a[0][1]) || /[NS]/.test(a[1][1]) ? pt(a[1][0], a[0][0]) : pt(a[0][0], a[1][0]);
  }
  /* يرجع {la,lo,n} أو {link} لرابط يحتاج السيرفر، أو null */
  function read(q) {
    var s = norm(q), m, r; if (!s) return null;
    m = /geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i.exec(s); if (m) { r = /[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(dec(s)); return !+m[1] && !+m[2] && r ? pt(r[1], r[2]) : pt(m[1], m[2]); }
    m = /(?:https?:\/\/)?(?:[\w-]+\.)*(?:goo\.gl|google\.[a-z.]{2,6}|maps\.apple(?:\.com)?|waze\.com|wasmii\.com|openstreetmap\.org)\/\S*/i.exec(s);
    if (m) {
      var u = m[0]; if (!/^http/i.test(u)) u = 'https://' + u;
      r = url(u); if (r) return r;
      r = /[?&]mlat=(-?[\d.]+)&mlon=(-?[\d.]+)/.exec(u) || /#map=\d+\/(-?[\d.]+)\/(-?[\d.]+)/.exec(u); if (r) return pt(r[1], r[2]);
      if (/^https?:\/\/(?:maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.apple\/|maps\.apple\.com\/|(?:www\.|maps\.)?google\.[a-z.]{2,6}\/(?:maps|\?))/i.test(u)) return { link: u };
      return null;
    }
    if (/https?:\/\//i.test(s)) return null;
    r = new RegExp('^\\(?\\s*(-?\\d{1,3}(?:\\.\\d+)?)\\s*[,;\\s]\\s*(-?\\d{1,3}(?:\\.\\d+)?)\\s*\\)?$').exec(s); if (r) return pt(r[1], r[2]);
    r = dms(s); if (r) return r;
    r = /(-?\d{1,3}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})/.exec(s); if (r) return pt(r[1], r[2]);
    r = /lat\D{0,12}(-?\d{1,3}\.\d+)\D{1,20}(-?\d{1,3}\.\d+)/i.exec(s); if (r) return pt(r[1], r[2]);
    return null;
  }
  var mem = {};
  function open(u) { return mem[u] || (mem[u] = fetch(API + encodeURIComponent(u)).then(function (r) { return r.json(); }).then(function (j) { var p = j && isFinite(j.la) && isFinite(j.lo) && j.la !== null ? pt(j.la, j.lo, (j.n || '').slice(0, 40)) : null; if (!p) throw 0; return p; }).catch(function (e) { delete mem[u]; throw e; })); }
  root.wGeo = read; root.wGeoOpen = open;
  if (typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = read; return; }

  /* موقع جاي من برا: قائمة المشاركة بالآيفون (#q=) أو رابط (#to=) والخريطة مفتوحة أصلاً */
  function toast(t) { root.nvToast && nvToast(t); }
  function go(p) { var n = p.n || 'الموقع المرسل لك'; if (root.NV && NV.map) nvTarget(p.la, p.lo, n, 'other'); else if (root.NV) { NV.toPt = [p.la, p.lo]; NV.toName = n; } }
  function hash(ev) {
    var h = location.hash, m = /[#&]q=([^&]+)/.exec(h), t;
    if (m) {
      try { t = decodeURIComponent(m[1]); } catch (e) { return; }
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      var r = read(t); if (r && r.link) { toast('نفتح الموقع…'); open(r.link).then(go, function () { toast(navigator.onLine ? 'ما قدرنا نقرا الموقع من هذا الرابط' : 'الرابط المختصر يحتاج نت، جرّب إذا رجعت الشبكة'); }); }
      else if (r) go(r); else toast('ما لقينا موقع في اللي شاركته');
    } else if (ev && (m = /[#&]to=(-?[\d.]+),(-?[\d.]+)/.exec(h))) { t = /[#&]n=([^&]+)/.exec(h); go(pt(m[1], m[2], t ? dec(t[1]).slice(0, 40) : '')); }
  }
  if (/garmin/.test(location.pathname)) { hash(); root.addEventListener('hashchange', hash); }
})(typeof window !== 'undefined' ? window : globalThis);
