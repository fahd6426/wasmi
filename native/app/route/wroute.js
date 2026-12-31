/* يشغّل حساب الطريق بدون نت بخيط منفصل عشان الخريطة ما تعلّق */
(function () {
  var w = null, rdy = null, n = 0, cb = {}, idle = 0;
  function ask(m, tr) { return new Promise(function (ok, no) { var id = ++n; cb[id] = [ok, no]; m.id = id; w.postMessage(m, tr || []); }); }
  function start() {
    if (rdy) return rdy;
    return rdy = Promise.all(['fflate.js', 'router.js'].map(function (f) { return fetch('/route/' + f).then(function (r) { if (!r.ok) throw 0; return r.text(); }); }).concat(fetch('/route/roads.wsr').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }))).then(function (a) {
      w = new Worker(URL.createObjectURL(new Blob([a[0] + '\n' + a[1]], { type: 'text/javascript' })));
      w.onmessage = function (e) { var c = cb[e.data.id]; delete cb[e.data.id]; if (c) e.data.err ? c[1](e.data.err) : c[0](e.data.r || null); };
      w.onerror = function () { Object.keys(cb).forEach(function (k) { cb[k][1]('worker'); }); cb = {}; stop(); };
      return ask({ buf: a[2] }, [a[2]]);
    }).catch(function (e) { rdy = null; throw e; });
  }
  function stop() { if (w) w.terminate(); w = null; rdy = null; }
  /* بعد 3 دقايق بدون استخدام نفضّي الذاكرة */
  window.wNear = function (p) { clearTimeout(idle); return start().then(function () { return ask({ n: [p.la, p.lo] }); }).then(function (r) { clearTimeout(idle); idle = setTimeout(stop, 180000); return r; }); };
  window.wOpen = function (a, b) { clearTimeout(idle); return start().then(function () { return ask({ o: [[a.la, a.lo], [b.la, b.lo]] }); }).then(function (r) { clearTimeout(idle); idle = setTimeout(stop, 180000); return r; }); };
  window.wRoute = function (me, t, mode) { if (window.wPay && !wPay.safe()) { if (!navigator.onLine && t._pw !== 1) { t._pw = 1; window.nvToast && nvToast('حساب الطريق بدون إنترنت ضمن درب وسمي الكامل'); } return Promise.resolve(null); } clearTimeout(idle); return start().then(function () { return ask({ q: { a: [me.la, me.lo], b: [t.la, t.lo], mode: mode === 'city' ? 'city' : 'desert' } }); }).then(function (r) { clearTimeout(idle); idle = setTimeout(stop, 180000); return r; }); };
})();
