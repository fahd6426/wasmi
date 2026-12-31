/* جسر تطبيق وسمي: يشتغل داخل التطبيق بس (Capacitor)، وبالموقع العادي ما يسوي شي */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  document.documentElement.classList.add('in-app');
  /* ٠) الدخولية: أول ما ينفتح التطبيق تطلع علامة وسمي «دليلك للبر ومواسمه» (نفس شاشة البداية) وتختفي بحركة */
  (function () {
    var seen = false; try { seen = sessionStorage.getItem('w_intro') === '1'; sessionStorage.setItem('w_intro', '1'); } catch (e) {}
    if (seen || window.__TOUR) return;
    var s = document.createElement('style');
    s.textContent = '#wIntro{position:fixed;inset:0;z-index:2147483647;background:#53341f;transition:opacity .45s ease;pointer-events:none}'
      + '#wIntro img{position:absolute;left:50%;top:38.73vh;width:35.87vh;transform:translateX(-50%);transition:transform .55s cubic-bezier(.3,.7,.2,1)}'
      + '#wIntro p{position:absolute;left:0;right:0;top:60.91vh;margin:0;transform:translateY(-50%);text-align:center;color:#e8d2b2;font:500 4.32vh/1 Tajawal,sans-serif;transition:opacity .3s}'
      + '#wIntro.go{opacity:0}#wIntro.go img{transform:translateX(-50%) scale(1.18)}#wIntro.go p{opacity:0}';
    var d = document.createElement('div'); d.id = 'wIntro';
    d.innerHTML = '<img src="/assets/intro-logo.png" alt=""><p>دليلك للبر ومواسمه</p>';
    var r = document.documentElement; r.appendChild(s); r.appendChild(d);
    setTimeout(function () { d.classList.add('go'); }, 1100);
    setTimeout(function () { d.remove(); s.remove(); }, 1700);
  })();
  var st = document.createElement('style');
  st.textContent = '.in-app .leaflet-container{background:#cdb68b}.in-app .nav{padding-top:env(safe-area-inset-top)}.in-app .gtop{height:calc(54px + env(safe-area-inset-top))!important}.in-app #nvPwa,.in-app .nvpwa{display:none!important}'; // بدون نت: خلفية رملية بدل الأبيض
  st.textContent += '.in-app .wback{border:0;background:none;color:var(--brown,#5a3a1e);font:800 30px/1 Tajawal,sans-serif;padding:4px 10px 8px;margin-inline-end:-6px}';
  // التطبيق: الصفحة نفسها ما تتكبّر (الخريطة بس تتكبّر)
  st.textContent += 'html,body{touch-action:pan-x pan-y;-webkit-text-size-adjust:100%}.leaflet-container{touch-action:none}';
  var vp = document.querySelector('meta[name=viewport]');
  if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; document.head.appendChild(vp); }
  vp.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  ['gesturestart', 'gesturechange'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (!(e.target.closest && e.target.closest('.leaflet-container'))) e.preventDefault(); }, { passive: false }); });
  document.head.appendChild(st);
  var P = C.Plugins || {};
  function backBtn() {
    var p = location.pathname;
    if (p === '/' || /index\.html$/.test(p)) return;
    var w = document.querySelector('.nav .wrap');
    if (!w || w.querySelector('.wback')) return;
    var b = document.createElement('button'); b.className = 'wback'; b.setAttribute('aria-label', 'رجوع'); b.textContent = '‹';
    b.onclick = function () { if (history.length > 1) history.back(); else location.href = '/'; };
    w.insertBefore(b, w.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', backBtn); else backBtn();

  /* ١) البيانات: لو فيه نت نجيب أحدث نسخة من الموقع، وإلا نستخدم النسخة اللي داخل التطبيق */
  var of = window.fetch.bind(window);
  window.fetch = function (u, o) {
    if (typeof u === 'string' && /^\/data\//.test(u) && navigator.onLine) {
      return of('https://wasmii.com' + u, o).then(function (r) { if (!r.ok) throw 0; return r; }).catch(function () { return of(u, o); });
    }
    return of(u, o);
  };

  /* ٢) الموقع: دقيق، ويكمّل يسجّل الجرة والشاشة مقفلة */
  var geo = navigator.geolocation, BG = P.BackgroundGeolocation, G = P.Geolocation; // بالخلفية وقت التسجيل أو التوجيه بس
  function errOf(e) { var m = (e && e.message) || ''; return { code: (e && e.code === 'NOT_AUTHORIZED') || /denied|permission|authori/i.test(m) ? 1 : 2, message: m }; }
  if (geo && (BG || G)) {
    var W = {}, n = 0;
    /* سجل للمحاكي بس */
    function L0(s) { if (!window.__TOUR) return; console.log('L0 ' + s); var e = document.getElementById('wLog'); if (!e) { e = document.createElement('div'); e.id = 'wLog'; e.style.cssText = 'position:fixed;left:6px;right:6px;top:45%;z-index:2147483647;background:#000c;color:#0f0;font:12px/1.35 monospace;direction:ltr;text-align:left;padding:6px;pointer-events:none'; (document.body || document.documentElement).appendChild(e); } e.innerHTML += '<div>' + Math.round(performance.now() / 100) / 10 + ' ' + String(s).slice(0, 90) + '</div>'; }
    function keep() { try { return !!(window.__wasmiiKeepGPS && window.__wasmiiKeepGPS()); } catch (e) { return false; } }
    // أي مراقب خلفية بقى معلّق من صفحة قبل: نشيله (هذا اللي يخلي سهم الموقع باقي)
    function saveIds() { try { var a = []; Object.keys(W).forEach(function (k) { if (W[k].bg) a.push(W[k].bg); }); localStorage.setItem('w_bgw', JSON.stringify(a)); } catch (e) {} }
    function killAll() { if (BG && BG.removeAllWatchers) BG.removeAllWatchers().catch(function () {}); }
    killAll();
    try { (JSON.parse(localStorage.getItem('w_bgw') || '[]')).forEach(function (id) { BG && BG.removeWatcher({ id: id }).catch(function () {}); }); localStorage.setItem('w_bgw', '[]'); } catch (e) {}
    function pos(l) { return { coords: { latitude: l.latitude, longitude: l.longitude, accuracy: l.accuracy, altitude: l.altitude, altitudeAccuracy: l.altitudeAccuracy, heading: l.bearing, speed: l.speed }, timestamp: l.time || Date.now() }; }
    /* المراقبات بكاباستور ترجّع الرقم مباشرة، مو وعد */
    function idP(x) { return x && x.then ? x : Promise.resolve(x); }
    function stopW(w) {
      if (w.bg) { var b = w.bg; w.bg = null; BG.removeWatcher({ id: b }).catch(function () {}); }
      if (w.fg) { var f = w.fg; w.fg = null; G.clearWatch({ id: f }).catch(function () {}); }
      w.mode = null; saveIds();
    }
    function startW(w, mode) {
      if (w.mode === mode || w.dead) return; stopW(w); w.mode = mode;
      if (mode === 'bg' && BG) {
        idP(BG.addWatcher({ backgroundTitle: 'قارمن وسمي شغال', backgroundMessage: 'يسجّل جرتك ويوجّهك وأنت بالبر', requestPermissions: true, stale: false, distanceFilter: 3 },
          function (l, e) { if (w.mode !== 'bg') return; L0('bg ' + (e ? e.code + ' ' + e.message : 'loc')); if (e) { if (w.err) w.err(errOf(e)); return; } if (l) w.ok(pos(l)); }))
          .then(function (id) { if (w.mode === 'bg') { w.bg = id; saveIds(); } else BG.removeWatcher({ id: id }).catch(function () {}); });
      } else if (G) {
        idP(G.watchPosition({ enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }, function (p, e) {
          if (w.mode !== 'fg') return; L0('fg ' + (e ? e.code + ' ' + e.message : 'loc')); if (e) { if (w.err) w.err(errOf(e)); return; } if (p) w.ok({ coords: p.coords, timestamp: p.timestamp });
        })).then(function (id) { if (w.mode === 'fg') w.fg = id; else G.clearWatch({ id: id }).catch(function () {}); });
      }
    }
    function want() { return keep() && BG ? 'bg' : 'fg'; }
    geo.watchPosition = function (ok, err) {
      var id = ++n, w = W[id] = { ok: ok, err: err };
      L0('watch hidden=' + document.hidden); startW(w, want());
      w.ok = function (p) { w.got = 1; ok(p); };
      function one() { if (G) G.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 }).then(function (p) { L0('once ok'); if (!w.dead) w.ok({ coords: p.coords, timestamp: p.timestamp }); }).catch(function (e) { L0('once ' + ((e && (e.code + ' ' + e.message)) || e)); }); }
      one();
      /* ما وصل موقع: نعيد تشغيل المراقب من جديد (يصير إذا بقى معلّق من صفحة قبل) */
      var tr = 0, rt = setInterval(function () { if (w.dead || w.got || ++tr > 6) return clearInterval(rt); L0('tick ' + document.hidden); if (document.hidden) return; L0('retry ' + tr + ' ' + w.mode); var m = want(); stopW(w); setTimeout(function () { if (!w.dead && !w.got) { startW(w, m); one(); } }, 400); }, 5000);
      return id;
    };
    geo.clearWatch = function (id) { L0('clear ' + id); var w = W[id]; if (!w) return; w.dead = 1; stopW(w); delete W[id]; saveIds(); };
    // كل ثانيتين: لو بدأ تسجيل أو توجيه نحوّل للخلفية، ولو وقف نرجع للعادي
    setInterval(function () { var m = want(); Object.keys(W).forEach(function (k) { if (W[k].mode && W[k].mode !== m && !document.hidden) startW(W[k], m); }); }, 2000);
    var AP = P.App, paused = false;
    function pauseAll() { if (keep()) return; paused = true; Object.keys(W).forEach(function (k) { stopW(W[k]); }); killAll(); }
    function resumeAll() { if (!paused) return; paused = false; Object.keys(W).forEach(function (k) { startW(W[k], want()); }); }
    if (AP) AP.addListener('appStateChange', function (s) { if (s.isActive) resumeAll(); else pauseAll(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pauseAll(); else resumeAll(); });
    // طلعت من الصفحة: نوقف كل شي
    window.addEventListener('pagehide', function () { Object.keys(W).forEach(function (k) { W[k].dead = 1; stopW(W[k]); }); killAll(); });
  }
  if (geo && G) {
    geo.getCurrentPosition = function (ok, err, opt) {
      G.getCurrentPosition({ enableHighAccuracy: true, timeout: (opt && opt.timeout) || 20000, maximumAge: (opt && opt.maximumAge) || 0 })
        .then(function (p) { ok({ coords: p.coords, timestamp: p.timestamp }); })
        .catch(function (e) { if (err) err(errOf(e)); });
    };
  }

  /* ٣) الإشعارات: دخول مواسم البر + تذكير «نسبة الربيع تحدّثت» (الإثنين والخميس) */
  var LN = P.LocalNotifications;
  function prefs() { var p = { m: 1, n: 1, r: 1 }; try { var s = JSON.parse(localStorage.getItem('w_np') || '{}'); ['m', 'n', 'r'].forEach(function (k) { if (k in s) p[k] = s[k] ? 1 : 0; }); } catch (e) {} return p; }
  /* نصوص الإشعارات: هذي الأساس، وتتغير من ملف data/notice.json بالموقع (notif) بدون تحديث للتطبيق */
  var NT = { m: { t: 'بدأ موسم {s}', b: 'مدته {len} يوماً، وأول نجومه {star}' }, n: { t: 'يبدأ الليلة نجم {star}', b: '{ord} نجوم {s}، ومدته {len} يوماً' }, r: { t: 'تحديث نسبة الربيع', b: 'اطّلع على نسبة الربيع في أرضك وقارنها بالأسبوع الماضي' } };
  function ntx(q, k, f, v) { var t = q && q[k] && typeof q[k][f] === 'string' && q[k][f] ? q[k][f] : NT[k][f]; return t.replace(/\{(\w+)\}/g, function (_, n) { return v && v[n] != null ? v[n] : ''; }).slice(0, 170); }
  function scheduleAll() {
    if (!LN) return;
    LN.requestPermissions().then(function (r) {
      if (r.display !== 'granted') return;
      setTimeout(pushReg, 500);
      return Promise.all([fetch('/seasons-data.js').then(function (x) { return x.text(); }), fetch('/data/notice.json', { cache: 'no-cache' }).then(function (x) { return x.json(); }).catch(function () { return {}; })]).then(function (z) {
        var S = new Function(z[0] + ';return S')(), Q = (z[1] || {}).notif, now = new Date(), list = [];
        function days(i) { var nx = S[(i + 1) % S.length], a = new Date(2001, S[i].m - 1, S[i].d), b = new Date(2001, nx.m - 1, nx.d); if (b <= a) b = new Date(2002, nx.m - 1, nx.d); return Math.round((b - a) / 864e5); }
        S.forEach(function (s, i) {
          var d = new Date(now.getFullYear(), s.m - 1, s.d, 9, 0, 0);
          if (d <= now) d = new Date(now.getFullYear() + 1, s.m - 1, s.d, 9, 0, 0);
          var V = { s: s.n, len: days(i), star: (s.t || '').replace(/\(.*?\)/g, '').split('،')[0].trim() };
          list.push({ id: 100 + i, title: ntx(Q, 'm', 't', V), body: ntx(Q, 'm', 'b', V), schedule: { at: d, allowWhileIdle: true }, extra: { url: '/seasons.html' } });
        });
        /* نجوم كل موسم (الطوالع): إشعار مساء اليوم اللي قبله «الليلة يدخل نجم ...» */
        var ORD = ['أول', 'ثاني', 'ثالث', 'رابع'], DAY = 864e5;
        S.forEach(function (s, i) {
          var nx = S[(i + 1) % S.length], st = new Date(2001, s.m - 1, s.d), en = new Date(2001, nx.m - 1, nx.d);
          if (en <= st) en = new Date(2002, nx.m - 1, nx.d);
          var L = Math.round((en - st) / DAY), stars = (s.t || '').replace(/\(.*?\)/g, '').split('،').map(function (x) { return x.trim(); }).filter(Boolean);
          stars.forEach(function (nm, k) {
            if (!k) return;
            var off = 13 * k, len = k === stars.length - 1 ? L - off : 13;
            var d = new Date(now.getFullYear(), s.m - 1, s.d + off - 1, 20, 0, 0);
            if (d <= now) d = new Date(now.getFullYear() + 1, s.m - 1, s.d + off - 1, 20, 0, 0);
            var V = { star: nm, ord: ORD[k] || '', s: s.n, len: len };
            list.push({ id: 300 + i * 10 + k, title: ntx(Q, 'n', 't', V), body: ntx(Q, 'n', 'b', V), schedule: { at: d, allowWhileIdle: true }, extra: { url: '/seasons.html' } });
          });
        });
        /* نسبة الربيع: مرة بالأسبوع (الإثنين) وبموسم الربيع بس، من ديسمبر إلى أبريل */
        for (var q = 0, wk = 0; q < 150 && wk < 12; q++) {
          var g = new Date(now.getFullYear(), now.getMonth(), now.getDate() + q, 18, 30, 0), mo = g.getMonth();
          if (g.getDay() !== 1 || g <= now || (mo > 3 && mo < 11)) continue;
          list.push({ id: 900 + wk++, title: ntx(Q, 'r', 't'), body: ntx(Q, 'r', 'b'), schedule: { at: g, allowWhileIdle: true }, extra: { url: '/green.html' } });
        }
        /* اللي اختاره المستخدم بس */
        var pf = prefs();
        list = list.filter(function (x) { return x.id >= 900 ? pf.r : x.id >= 300 ? pf.n : pf.m; });
        return LN.getPending().then(function (p) {
          var old = (p.notifications || []).filter(function (x) { return x.id !== 7100; }).map(function (x) { return { id: x.id }; });
          return (old.length ? LN.cancel({ notifications: old }) : Promise.resolve()).then(function () { return list.length ? LN.schedule({ notifications: list }) : null; });
        });
      });
    }).catch(function () {});
  }
  /* التقييم: نافذة أبل الرسمية بعد ما يستخدم التطبيق فعلاً (٤ أيام مختلفة)، وما تتكرر إلا بعد ٤ شهور. أبل تقرر تظهر أو لا */
  (function () {
    var RV = P.InAppReview; if (!RV || window.__TOUR) return;
    var o = {}; try { o = JSON.parse(localStorage.getItem('w_rv') || '{}'); } catch (e) {}
    var d = new Date(), k = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
    if (o.k !== k) { o.k = k; o.n = (o.n || 0) + 1; }
    try { localStorage.setItem('w_rv', JSON.stringify(o)); } catch (e) { return; }
    var pg = location.pathname === '/' || /index\.html$|seasons|green|places|birds|more/.test(location.pathname); // مو وقت السواقة
    if (o.n < 4 || !pg || (o.at && Date.now() - o.at < 120 * 864e5)) return;
    setTimeout(function () { if (document.hidden) return; o.at = Date.now(); o.n = 0; try { localStorage.setItem('w_rv', JSON.stringify(o)); } catch (e) {} RV.requestReview().catch(function () {}); }, 9000);
  })();
  window.wNotif = {
    /* موعد الفقع في الديرة اللي اختارها المستخدم */
    due: function (o) { if (!LN) return; var k = o ? o.n + '|' + o.at : '', w = ''; try { w = localStorage.getItem('w_due') || ''; } catch (e) {} if (w === k) return;
      LN.checkPermissions().then(function (r) { if (r.display !== 'granted') return; try { localStorage.setItem('w_due', k); } catch (e) {} return LN.cancel({ notifications: [{ id: 7100 }] }).catch(function () {}).then(function () { if (o && o.at > Date.now()) return LN.schedule({ notifications: [{ id: 7100, title: 'حان موعد الفقع في ' + o.n, body: 'اطّلع على خريطة الفقع في منطقتك', schedule: { at: new Date(o.at), allowWhileIdle: true }, extra: { url: '/faqa.html#map' } }] }); }); }).catch(function () {}); },
    prefs: prefs, set: function (k, v) { var p = prefs(); p[k] = v ? 1 : 0; try { localStorage.setItem('w_np', JSON.stringify(p)); } catch (e) {} clearTimeout(this._t); this._t = setTimeout(scheduleAll, 500); },
    state: function (cb) { if (!LN) return cb('none'); LN.checkPermissions().then(function (r) { cb(r.display); }).catch(function () { cb('none'); }); },
    ask: function (cb) {
      if (!LN) return;
      LN.checkPermissions().then(function (r) {
        if (r.display === 'granted') return cb && cb();
        if (r.display === 'denied') { alert('الإشعارات موقفة، فعّلها من إعدادات الآيفون ثم وسمي ثم الإشعارات'); return cb && cb(); }
        LN.requestPermissions().then(function (x) { if (x.display === 'granted') scheduleAll(); cb && cb(); });
      });
    }
  };
  if (LN && !window.__TOUR) {
    LN.addListener('localNotificationActionPerformed', function (e) {
      var u = e && e.notification && e.notification.extra && e.notification.extra.url;
      if (u) location.href = u;
    });
    var last = 0, LV = '4', lv = ''; try { last = +localStorage.getItem('w_ln') || 0; lv = localStorage.getItem('w_lnv') || ''; } catch (e) {}
    if (lv !== LV || Date.now() - last > 3 * 864e5) { setTimeout(scheduleAll, 2300); try { localStorage.setItem('w_ln', Date.now()); localStorage.setItem('w_lnv', LV); } catch (e) {} }
  }

  /* إشعارات نرسلها حنا بدون تحديث: يسجّل رمز الجهاز بس إذا المستخدم سامح بالإشعارات. الرمز ما فيه اسم ولا موقع */
  var PN = P.PushNotifications;
  function pushReg() {
    if (!PN || window.__TOUR) return;
    PN.checkPermissions().then(function (r) { if (r.receive === 'granted') PN.register(); }).catch(function () {});
  }
  if (PN && !window.__TOUR) {
    PN.addListener('registration', function (k) {
      var v = (k && k.value) || '', o = {}; try { o = JSON.parse(localStorage.getItem('w_pt') || '{}'); } catch (e) {}
      if (!v || (o.v === v && Date.now() - o.at < 20 * 864e5)) return;
      fetch('https://enormous-anteater.pikapod.net/webhook/wasmi-push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: v, ver: '1.3.0' }) })
        .then(function (r) { if (r.ok) try { localStorage.setItem('w_pt', JSON.stringify({ v: v, at: Date.now() })); } catch (e) {} }).catch(function () {});
    });
    PN.addListener('pushNotificationActionPerformed', function (e) {
      var u = e && e.notification && e.notification.data && e.notification.data.url;
      if (typeof u === 'string' && /^\/[^/]/.test(u)) location.href = u;
    });
    setTimeout(pushReg, 4000);
  }

  /* التحديث الإجباري: إذا نسخة الجوال أقدم من update.min بملف data/notice.json تطلع شاشة «حدّث». بدون نت ما تطلع، ولا وقت التسجيل أو التوجيه */
  function old(v, m) { v = String(v).split('.'); m = String(m).split('.'); for (var i = 0; i < 3; i++) { var a = +v[i] || 0, b = +m[i] || 0; if (a !== b) return a < b; } return false; }
  function mustUp() {
    if (!P.App || !navigator.onLine || window.__TOUR || document.getElementById('wUp')) return;
    if (window.NV && (NV.rec || NV.tgt)) return;
    var gar = /garmin/.test(location.pathname); try { if (gar && sessionStorage.getItem('w_up') === '1') return; } catch (e) {}
    Promise.all([P.App.getInfo(), fetch('/data/notice.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })]).then(function (x) {
      var u = x[1] && x[1].update; if (!u || !u.on || !u.min || !old(x[0].version, u.min)) return;
      if (window.NV && (NV.rec || NV.tgt)) return;
      var d = document.createElement('div'); d.id = 'wUp'; d.dir = 'rtl';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#53341f;color:#FAF3E6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;font-family:Tajawal,system-ui,sans-serif';
      d.innerHTML = '<img src="/assets/intro-logo.png" alt="" style="width:190px;margin-bottom:18px"><b style="font-size:26px;font-weight:800"></b><p style="font-size:17px;line-height:1.7;margin:10px 0 26px;color:#e8d2b2"></p><a href="https://apps.apple.com/sa/app/id6842235743" target="_blank" style="display:block;width:100%;max-width:330px;box-sizing:border-box;padding:17px;border-radius:18px;background:#e8d2b2;color:#3a2212;font-weight:800;font-size:19px;text-decoration:none">حدّث الحين</a><button type="button" style="margin-top:20px;background:none;border:0;color:#e8d2b2;font:700 15px Tajawal,sans-serif;text-decoration:underline;padding:10px">أنا بالبر الحين، افتح القارمن</button>';
      d.querySelector('b').textContent = u.title || 'فيه تحديث جديد لوسمي'; d.querySelector('p').textContent = (u.lines || []).join(' ');
      d.querySelector('button').onclick = function () { try { sessionStorage.setItem('w_up', '1'); } catch (e) {} if (gar) d.remove(); else location.href = '/garmin.html'; };
      document.body.appendChild(d);
    }).catch(function () {});
  }
  setTimeout(mustUp, 1800);
  if (P.App) P.App.addListener('appStateChange', function (s) { if (s.isActive) setTimeout(mustUp, 1500); });

  /* ٤) روابط wasmii:// تفتح الصفحة داخل التطبيق */
  if (P.App) P.App.addListener('appUrlOpen', function (e) {
    var m = /^wasmii:\/\/(.*)$/.exec((e && e.url) || '') || /^https:\/\/(?:www\.)?wasmii\.com(\/.*)$/.exec((e && e.url) || '');
    if (m) { var p = m[1]; if (p.charAt(0) !== '/') p = '/' + p; location.href = p; }
  });

  /* بدون نت: تنبيه صغير */
  function net() {
    var b = document.getElementById('w-off');
    if (!navigator.onLine) {
      if (!b) { b = document.createElement('div'); b.id = 'w-off'; b.textContent = 'بدون نت · الطريق والجرة والأسماء شغالة'; b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 58px);z-index:99999;background:rgba(26,13,6,.92);color:#FAF3E6;font:700 13px Tajawal,system-ui,sans-serif;padding:7px 14px;border-radius:20px;border:1px solid rgba(201,143,62,.5);pointer-events:none'; document.body && document.body.appendChild(b); }
    } else if (b) b.remove();
  }
  window.addEventListener('online', net); window.addEventListener('offline', net);
  document.addEventListener('DOMContentLoaded', net);
  /* الخريطة تعيد حساب مقاسها بعد ما تستقر الصفحة (عشان ما يطلع جزء فاضي) */
  [800, 2000, 4000].forEach(function (ms) { setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, ms); });
})();
