/* وسمت أرضك ضمن اشتراك الموسم داخل التطبيق. الصفحة نفسها من الموقع */
(function () {
  var P = window.wPay, f = window.greenLoc; if (!P || !f) return;
  window.greenLoc = function () { if (P.has('season')) return f(); if (document.readyState === 'complete' && window.__gt) P.need('season', f); };
  document.getElementById('gBtn').addEventListener('click', function () { window.__gt = 1; }, true);
  function st() { document.getElementById('gSub').style.display = P.has('season') ? '' : 'none'; }
  st(); window.addEventListener('wpay', st);
  P.ready.then(function () { st(); if (P.has('season') && !window.gPos && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(function (r) { if (r.state === 'granted' && !window.gPos) f(); }).catch(function () {}); });
})();
