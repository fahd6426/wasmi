/* الشراء داخل التطبيق: «درب وسمي» مرة وحدة، و«اشتراك الموسم» للفقع ووسمت أرضك. الموقع ما يتأثر */
(function () {
  var C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var ST = C.Plugins && C.Plugins.WasmiStore, DAY = 864e5, B = 'com.wasmii.app.', DARB = B + 'darb', TRY = B + 'darb.trial7', YR = B + 'season.year', MO = B + 'season.month';
  var s = { d: 0, t: 0, s: 0, u: 0, p: '' }, items = null, box = null, after = null, pick = YR, kind = '', busy = 0;
  try { s = Object.assign(s, JSON.parse(localStorage.getItem('w_pay') || '{}')); } catch (e) {}
  function A(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function left() { return s.t ? Math.max(0, Math.ceil((s.t + 7 * DAY - Date.now()) / DAY)) : 0; }
  function sos() { try { return Date.now() < +(sessionStorage.getItem('w_sos') || 0); } catch (e) { return false; } }
  /* مفتاح التجربة: يفتح كل شي بتيست فلايت بس، ويشتغل ويطفي من data/notice.json (test) بدون تحديث */
  function tst() { try { return !!s.b && localStorage.getItem('w_tst') === '1'; } catch (e) { return false; } }
  function has(k) { return tst() ? true : k === 'darb' ? !!s.d || left() > 0 : !!s.s && (!s.u || Date.now() < s.u + 16 * DAY); }
  function take(o) {
    if (!o || o.darb === undefined) return; var was = has('darb') + '' + has('season');
    s = { d: o.darb ? 1 : 0, t: o.trial || 0, s: o.season ? 1 : 0, u: o.until || 0, p: o.plan || '', b: o.beta === undefined ? s.b : o.beta ? 1 : 0 };
    try { localStorage.setItem('w_pay', JSON.stringify(s)); } catch (e) {}
    if (was !== has('darb') + '' + has('season')) window.dispatchEvent(new Event('wpay'));
  }
  function sync() { return ST ? ST.status().then(take).catch(function () {}) : Promise.resolve(); }
  function flag() { return Promise.race([fetch('/data/notice.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { var w = tst(); try { localStorage.setItem('w_tst', j && j.test === true ? '1' : '0'); } catch (e) {} if (w !== tst()) window.dispatchEvent(new Event('wpay')); }), new Promise(function (ok) { setTimeout(ok, 4000); })]).catch(function () {}); }
  var ready = sync().then(function () { return s.b ? flag() : 0; }); if (ST && ST.addListener) ST.addListener('change', sync);
  function load() { return items ? Promise.resolve(items) : ST ? ST.products().then(function (r) { var m = {}; (r.items || []).forEach(function (x) { m[x.id] = x; }); if (!m[DARB] && !m[YR]) throw 0; return items = m; }) : Promise.reject(); }

  var css = '#wPay{position:fixed;inset:0;z-index:2147483600;background:rgba(10,5,2,.72);display:flex;align-items:flex-end;font-family:Tajawal,system-ui,sans-serif;color:#FAF3E6;direction:rtl}'
    + '#wPay>div{width:100%;max-height:94vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#2a180d;border-radius:28px 28px 0 0;padding:14px 20px calc(env(safe-area-inset-bottom) + 18px);box-sizing:border-box}'
    + '#wPay .x{display:block;margin-inline-start:auto;width:44px;height:44px;border:0;border-radius:50%;background:rgba(250,243,230,.1);color:inherit;font-size:18px}'
    + '#wPay h2{margin:2px 0 4px;font-size:29px;font-weight:800;line-height:1.3}#wPay .su{margin:0 0 14px;font-size:17px;line-height:1.6;color:#e8d2b2}'
    + '#wPay ul{list-style:none;margin:0 0 16px;padding:0}#wPay li{display:flex;gap:12px;align-items:flex-start;padding:9px 0;font-size:17px;line-height:1.5;font-weight:500}#wPay li:before{content:"";flex:none;width:18px;height:9px;margin-top:6px;border:solid #dca24e;border-width:0 0 3px 3px;transform:rotate(-45deg) scale(.8)}'
    + '#wPay .pl{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:14px 16px;border-radius:18px;border:2px solid rgba(250,243,230,.18);background:none;color:inherit;font:inherit;text-align:right}#wPay .pl[aria-checked=true]{border-color:#dca24e;background:rgba(220,162,78,.13)}#wPay .pl b{display:block;font-size:19px;font-weight:800}#wPay .pl small{font-size:14px;color:#e8d2b2}#wPay .pl i{font-style:normal;font-weight:800;font-size:19px;white-space:nowrap}'
    + '#wPay .w1,#wPay .w2{display:block;width:100%;min-height:56px;margin:0 0 10px;border:0;border-radius:18px;background:#dca24e;color:#2a180d;font:800 19px Tajawal,sans-serif}#wPay .w2{background:rgba(250,243,230,.12);color:#FAF3E6}#wPay button:disabled{opacity:.5}'
    + '#wPay .nt{margin:2px 0 12px;font-size:14.5px;line-height:1.7;color:#e8d2b2}#wPay .er{margin:0 0 10px;font-size:15.5px;font-weight:700;color:#ffb39a}#wPay .er:empty{display:none}#wPay .lk{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px}#wPay .lk a,#wPay .lk button{padding:10px 2px;border:0;background:none;color:#e8d2b2;font:500 14.5px Tajawal,sans-serif;text-decoration:underline;text-underline-offset:4px}';
  function $(q) { return box.querySelector(q); }
  function shut() { if (box) { box.remove(); box = null; } }
  function err(t) { if (box) $('.er').textContent = t || ''; }
  function price(id) { return items && items[id] ? items[id].price : '…'; }
  function li(a) { return '<ul>' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  function links() { return '<p class="er" role="alert"></p><div class="lk"><button data-r>استعادة المشتريات</button><a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank">شروط الاستخدام</a><a href="/privacy.html">سياسة الخصوصية</a></div>'; }
  function open(k, cb) { kind = k; after = cb || null; shut(); if (!document.getElementById('wPayS')) { var st = document.createElement('style'); st.id = 'wPayS'; st.textContent = css; document.head.appendChild(st); }
    box = document.createElement('div'); box.id = 'wPay'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); box.onclick = function (e) { if (e.target === box) shut(); }; draw();
    load().then(draw, function () { err('تعذّر الاتصال بمتجر أبل، تأكد من الإنترنت ثم أعد المحاولة'); }); }
  function draw() {
    if (!box) return; var h = '<div><button class="x" aria-label="إغلاق">✕</button>', ok = !!items;
    if (kind === 'darb') {
      var tried = !!s.t, l = left(), can = ok && !tried && items[TRY];
      h += '<h2>درب وسمي الكامل</h2><p class="su">شراء لمرة واحدة، بلا اشتراك</p>' + li(['تنزيل خرائط السعودية وصور القمر الصناعي على جوالك', 'حساب الطريق بدون إنترنت', 'تنبيه بالخطر أمامك، كالدحول والقلبان والجروف', 'طريق يتجنب الأرض الرطبة ووجوه الطعوس', 'صوّت لخويك: إرسال موقعك عبر اللاسلكي', 'فتح ملفات المسارات GPX وتصديرها'])
        + (l && !s.d ? '<p class="nt">باقي من تجربتك المجانية ' + (l === 1 ? 'يوم واحد' : l === 2 ? 'يومان' : A(l) + ' أيام') + '</p>' : tried && !s.d ? '<p class="nt">انتهت تجربتك المجانية</p>' : '')
        + (can ? '<button class="w1" data-b="' + TRY + '">ابدأ تجربة ٧ أيام مجاناً</button><button class="w2" data-b="' + DARB + '">الشراء الآن · ' + price(DARB) + '</button><p class="nt">التجربة لا تتجدد ولا يُخصم منك شيء. بعد ٧ أيام تتوقف الميزات أعلاه إلا إذا اشتريت درب وسمي الكامل بسعر ' + price(DARB) + '، وتبقى الخريطة والتوجيه بالإنترنت وتسجيل الجرة مجاناً</p>'
          : '<button class="w1" data-b="' + DARB + '"' + (ok ? '' : ' disabled') + '>الشراء · ' + price(DARB) + '</button><p class="nt">تبقى الخريطة والتوجيه بالإنترنت وتسجيل الجرة وزر «أنا ضايع» مجاناً</p>');
    } else {
      var p = ok && items[pick], fr = p && p.free, per = pick === YR ? 'سنوياً' : 'شهرياً';
      h += '<h2>اشتراك الموسم</h2><p class="su">الفقع والربيع في اشتراك واحد</p>' + li(['كاشف الفقع بالكاميرا', 'خريطة الفقع ونسبته في كل كيلومتر حولك', 'الشغايا والشعبان على الخريطة', 'موعد الفقع في ديرتك', 'وسمت أرضك: نسبة الربيع وأقرب الأماكن'])
        + '<div role="radiogroup" aria-label="مدة الاشتراك"><button class="pl" role="radio" data-p="' + YR + '" aria-checked="' + (pick === YR) + '"><span><b>اشتراك الموسم</b><small>سنة كاملة</small></span><i>' + price(YR) + '</i></button><button class="pl" role="radio" data-p="' + MO + '" aria-checked="' + (pick === MO) + '"><span><b>شهري</b><small>شهر واحد</small></span><i>' + price(MO) + '</i></button></div>'
        + '<button class="w1" data-b="' + pick + '"' + (p ? '' : ' disabled') + '>' + (fr ? 'ابدأ ٧ أيام مجاناً' : 'اشترك الآن') + '</button><p class="nt">' + (fr ? '٧ أيام مجاناً، ثم ' : '') + price(pick) + ' ' + per + '، ويتجدد تلقائياً. يمكنك الإلغاء من إعدادات حسابك في أبل قبل التجديد بـ٢٤ ساعة على الأقل</p>';
    }
    box.innerHTML = h + links() + '</div>'; $('.x').onclick = shut;
    Array.prototype.forEach.call(box.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { pick = b.dataset.p; draw(); }; });
    Array.prototype.forEach.call(box.querySelectorAll('[data-b]'), function (b) { b.onclick = function () { buy(b.dataset.b); }; });
    $('[data-r]').onclick = function () { run(ST.restore(), 1); };
  }
  function lock(v) { busy = v; if (box) Array.prototype.forEach.call(box.querySelectorAll('[data-b],[data-r]'), function (b) { b.disabled = !!v; }); }
  function run(pr, rs) {
    if (busy) return; lock(1); err('');
    pr.then(function (o) { lock(0); if (o && o.r === 'cancel') return; if (o && o.r === 'pending') return err('طلب الشراء ينتظر الموافقة، وتُفتح الميزات تلقائياً بعدها');
      take(o); if (has(kind) && !(kind === 'darb' && rs && !s.d)) { var f = after; shut(); if (f) f(); } else err(rs ? 'لا توجد مشتريات سابقة على هذا الحساب' : 'لم يكتمل الشراء، أعد المحاولة'); },
      function () { lock(0); err('لم يكتمل الطلب، تأكد من الإنترنت ثم أعد المحاولة'); });
  }
  function buy(id) { if (!busy && ST) run(ST.buy({ id: id })); }
  /* يكمّل على طول إذا الميزة مفتوحة، وإلا يعرض صفحة الشراء ثم يكمّل بعدها */
  function need(k, f) { if (has(k)) { f && f(); return true; } ready.then(function () { if (has(k)) f && f(); else open(k, f); }); return false; }
  /* اللي نزّل خرائط قبل هالنسخة تبقى له */
  try { if (!localStorage.getItem('w_gfc')) { var q = indexedDB.open('wasmii-maps', 1); q.onupgradeneeded = function () { q.result.createObjectStore('c'); }; q.onsuccess = function () { var g = q.result.transaction('c').objectStore('c').getAllKeys(); g.onsuccess = function () { try { if (g.result.some(function (k) { return k !== 'base'; })) localStorage.setItem('w_gf', '1'); localStorage.setItem('w_gfc', '1'); } catch (e) {} q.result.close(); }; }; } } catch (e) {}
  window.wPay = { has: has, safe: function () { return has('darb') || sos(); }, open: open, need: need, sync: sync, ready: ready, left: left, state: function () { return s; }, manage: function () { return ST && ST.manage ? ST.manage().catch(function () {}) : null; }, sos: function () { try { sessionStorage.setItem('w_sos', Date.now() + 12 * 36e5); } catch (e) {} } };
})();
