/* رفيق وسمي: ينتبه للشخص وهو بالبر، ويساعده إذا ضاع. كله داخل الجوال وبدون نت */
(function () {
  if (!window.wSense || !window.wBar || !window.NV) return;
  var S = new wSense.Sense(), LN = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.LocalNotifications, pend = null, busy = 0, cur = null, moving = 0, netT = null, lostOn = 0, B = null;
  function gt(k) { try { return localStorage.getItem(k); } catch (e) { return null; } } function st(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function $(i) { return document.getElementById(i); }
  function me() { return NV.co ? { la: NV.co.latitude, lo: NV.co.longitude } : cur; }
  function km(d) { return nvFmt(d); }
  function note(id, t, b) { if (LN) LN.schedule({ notifications: [{ id: id, title: t, body: b, schedule: { at: new Date(Date.now() + 300), allowWhileIdle: true }, extra: { guard: 1 } }] }).catch(function () {}); }
  function on() { return gt('w_gd') !== '0'; }
  function busyUI() { var q = $('nvAsk'); return document.querySelector('.nvmd.on') || (q && q.classList.contains('on')); }

  /* تجي من القارمن مع كل تحديث موقع، حتى والشاشة مقفلة إذا التسجيل أو التوجيه شغال */
  window.wGuard = function (p, c) {
    cur = { la: p.la, lo: p.lo }; if (!on() || NV.ms) return;
    var now = p.t || Date.now(), sp = c.speed; if (sp > 1) moving = now;
    var r = S.add({ t: now, la: p.la, lo: p.lo, acc: c.accuracy, sp: sp });
    if (r && now > +(gt('w_gdm') || 0)) check('lost', p, now);
    else if (now - (window.__gs || 0) > 5 * 60000) { window.__gs = now; sun(p, now); }
  };
  function check(kind, p, now) {
    if (busy || !window.wNear) return; busy = 1;
    wNear(p).then(function (n) {
      busy = 0;
      if (kind === 'lost') {
        S.calm();
        /* داخل المدن أو على المسفلت: يدور موقف أو محل، مو ضايع */
        if ((n.town && n.town.d < 400) || (n.paved && n.paved.d < 250)) return;
        st('w_gdm', now + 30 * 60000); fire('lost');
      } else if (n.paved && n.paved.d > 5000 && (!n.town || n.town.d > 3000)) { st('w_gds', new Date(now).toDateString()); fire('sun', { m: kind.m, n: n, p: p }); }
    }).catch(function () { busy = 0; });
  }
  function sun(p, now) {
    if (now - moving > 10 * 60000 || gt('w_gds') === new Date(now).toDateString()) return;
    var m = wSense.sunset(p.la, p.lo, now); if (m > 60 || m < 5) return;
    if (S.base.length && S.base.some(function (b) { return wSense.hav(b, p) < 1500; })) return;
    check({ m: m }, p, now);
  }
  function fire(k, d) {
    pend = [k, d];
    if (document.hidden) {
      if (k === 'lost') note(7001, 'أحسك تلف حول نفس المكان', 'تبي أدلك؟ افتح وسمي وأوريك أقرب طريق');
      else note(7002, 'باقي شوي على الغروب', 'وأقرب مسفلت يبعد عنك ' + km(d.n.paved.d) + ' ' + dname(gpsBrg(d.p, d.n.paved)));
    } else open();
  }
  function open() {
    if (!pend || document.hidden) return; if (busyUI()) { setTimeout(open, 4000); return; }
    var k = pend[0], d = pend[1]; pend = null;
    if (k === 'lost') {
      nvSay('أحسك تلف حول نفس المكان، تبيني أدلك على الطريق؟', ['lost']);
      wBar.show('أحسك تلف حول نفس المكان', '<p>مريت من هنا قبل، تبي أدلك؟</p><button class="big" id="gdY">إيه دلني</button><button class="big g" id="gdN">لا، أعرف مكاني</button><button class="big g" id="gdT">أتمشى أو أدور فقع</button>');
      $('gdY').onclick = lost; $('gdN').onclick = function () { st('w_gdm', Date.now() + 2 * 36e5); wBar.shut(); }; $('gdT').onclick = function () { st('w_gdm', Date.now() + 14 * 36e5); wBar.shut(); };
    } else {
      nvSay('الشمس قربت تغيب، وأنت بعيد عن الطريق', ['sun']);
      wBar.show('باقي ' + A(Math.round(d.m)) + ' دقيقة على الغروب', '<p>أقرب مسفلت يبعد عنك ' + km(d.n.paved.d) + ' ' + dname(gpsBrg(d.p, d.n.paved)) + '</p><button class="big" id="gdG">ودّني له</button><button class="big g" id="gdN">بايت بالبر</button>');
      $('gdG').onclick = function () { wBar.shut(); nvTarget(d.n.paved.la, d.n.paved.lo, 'أقرب مسفلت', 'other'); }; $('gdN').onclick = wBar.shut;
    }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(open, 600); });

  /* ===== أنا ضايع ===== */
  function town(m) {
    return (window.nvPx ? nvPx() : Promise.reject()).then(function () { var b = null, bd = 1e12; (NVPX || []).forEach(function (x) { if (x.t > 2) return; var d = gpsHav(m, x); if (d < bd) { bd = d; b = x; } }); return b && { n: b.n, la: b.la, lo: b.lo, d: bd }; }).catch(function () { return null; });
  }
  function row(e, t, s, i) { return '<button class="rw" data-g="' + i + '"><span class="e">' + e + '</span><span class="tt"><b>' + t + '</b><small>' + s + '</small></span></button>'; }
  function sms(m, n) { return 'sms:' + (n || '') + '&body=' + encodeURIComponent('أنا ضايع بالبر، هذا موقعي:\n' + m.la.toFixed(5) + ', ' + m.lo.toFixed(5) + '\nhttps://maps.google.com/?q=' + m.la.toFixed(5) + ',' + m.lo.toFixed(5)); }
  function lost() {
    var m = me(); if (!m) { wBar.show('أنا ضايع', '<p>نحدد موقعك، اطلع بمكان مكشوف للسماء</p>'); setTimeout(function () { if (me()) lost(); }, 3000); return; }
    lostOn = 1; watchNet(); wBar.show('أنا ضايع', '<p>لا تخاف، نشوف أقرب مخرج لك</p>');
    Promise.all([wNear(m).catch(function () { return {}; }), town(m)]).then(function (r) {
      var n = r[0] || {}, t = r[1], go = [], h = '<div class="co"><span dir="ltr">' + m.la.toFixed(5) + ', ' + m.lo.toFixed(5) + '</span><small>موقعك، وصّله للي يساعدك</small></div>';
      function add(e, a, s, f) { h += row(e, a, s, go.length); go.push(f); }
      if (NV.pts.length > 5) add('↩️', 'رجّعني على جرتي', 'نفس الطريق اللي جيت منه', function () { wBar.back(); });
      if (n.any && n.paved && n.any.d < n.paved.d * .6) add('🛤️', 'أقرب طريق ترابي', km(n.any.d) + ' ' + dname(gpsBrg(m, n.any)), function () { go2(n.any, 'أقرب طريق'); });
      if (n.paved) add('🛣️', 'أقرب مسفلت', km(n.paved.d) + ' ' + dname(gpsBrg(m, n.paved)), function () { go2(n.paved, 'أقرب مسفلت'); });
      if (t) add('🏘️', 'أقرب ديرة: ' + esc(t.n), km(t.d) + ' ' + dname(gpsBrg(m, t)), function () { go2(t, t.n); });
      add('🔦', 'خلني مكاني وأنادي', 'الشاشة تومض والجوال يصفر عشان يشوفونك', beacon);
      h += '<a class="big" href="' + sms(m) + '">أرسل موقعي برسالة نصية</a><div class="two"><a class="big r" href="tel:911">اتصل 911</a><a class="big r" href="tel:998">الدفاع المدني 998</a></div><div class="two"><a class="big g" href="tel:0507911999">إنجاد للإنقاذ</a><a class="big g" href="https://wa.me/966507911999?text=' + encodeURIComponent('أنا ضايع بالبر، هذا موقعي: https://maps.google.com/?q=' + m.la.toFixed(5) + ',' + m.lo.toFixed(5)) + '">واتساب إنجاد</a></div>'
        + '<p style="margin:12px 0 0">إذا سيارتك معك خلك عندها، تنشاف أسرع من الشخص. وخل وسمي مفتوح، أول ما نلقط شبكة ننبهك</p>';
      wBar.show('أنا ضايع', h);
      Array.prototype.forEach.call(document.querySelectorAll('.nvmd [data-g]'), function (b) { b.onclick = function () { go[+b.dataset.g](); }; });
    });
  }
  function go2(p, n) { wBar.shut(); st('w_gdm', Date.now() + 36e5); nvTarget(p.la, p.lo, n, 'other'); }
  function esc(t) { return String(t).replace(/[&<>"]/g, ''); }

  /* نراقب الشبكة: أول ما ترجع ننبهه يرسل موقعه */
  function watchNet() {
    if (netT) return; var off = !navigator.onLine, n = 0;
    netT = setInterval(function () {
      if (++n > 720 || !lostOn) { clearInterval(netT); netT = null; return; }
      var c = window.AbortController ? new AbortController() : null, x = setTimeout(function () { c && c.abort(); }, 7000);
      fetch('https://wasmii.com/data/notice.json?n=' + Date.now(), { cache: 'no-store', signal: c && c.signal }).then(function (r) { clearTimeout(x); if (!r.ok) throw 0; if (off) { clearInterval(netT); netT = null; got(); } }).catch(function () { clearTimeout(x); off = true; });
    }, 15000);
  }
  function got() {
    var m = me(); if (document.hidden) { note(7003, 'لقطنا شبكة', 'أرسل موقعك الحين قبل تروح'); return; }
    nvSay('جاتنا شبكة، أرسل موقعك الحين', ['net']);
    if (m) wBar.show('لقطنا شبكة 📶', '<p>أرسل موقعك الحين قبل تروح</p><a class="big" href="' + sms(m) + '">أرسل موقعي برسالة نصية</a><div class="two"><a class="big r" href="tel:911">اتصل 911</a><a class="big g" href="tel:0507911999">إنجاد للإنقاذ</a></div>');
  }

  /* نداء: وميض نداء الاستغاثة بالشاشة وصفارة */
  function wav() { var R = 16000, L = R * 2.4 | 0, a = new Uint8Array(44 + L), v = new DataView(a.buffer), w = function (o, s) { for (var i = 0; i < s.length; i++) a[o + i] = s.charCodeAt(i); }; w(0, 'RIFF'); v.setUint32(4, 36 + L, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, L, true); for (var i = 0; i < L; i++) { var t = i / R, q = t % .8; a[44 + i] = 128 + (t < 2.1 && q < .5 ? 120 * Math.sign(Math.sin(6.28318 * (2900 + (q * 20 % 1 > .5 ? 250 : 0)) * t)) : 0); } return URL.createObjectURL(new Blob([a], { type: 'audio/wav' })); }
  function beacon() {
    wBar.shut(); var m = me(), d = document.createElement('div'), P = [1, 1, 1, 3, 3, 3, 1, 1, 1], U = 350, seq = [], i = 0, tm, snd = null; P.forEach(function (x) { seq.push([1, x], [0, 1]); }); seq.push([0, 4]);
    d.id = 'gdB'; d.innerHTML = '<div><b>أحتاج مساعدة</b><span dir="ltr">' + (m ? m.la.toFixed(5) + ', ' + m.lo.toFixed(5) : '') + '</span></div><div class="bt"><button id="gdS">شغّل الصفارة</button><button id="gdX">إغلاق</button></div>'; document.body.appendChild(d);
    function step() { var q = seq[i++ % seq.length]; d.className = q[0] ? 'l' : ''; tm = setTimeout(step, q[1] * U); } step(); nvWake();
    $('gdS').onclick = function () { if (snd) { snd.pause(); snd = null; this.textContent = 'شغّل الصفارة'; } else { snd = new Audio(wav()); snd.loop = true; snd.play().catch(function () {}); this.textContent = 'وقّف الصفارة'; } };
    $('gdX').onclick = function () { clearTimeout(tm); if (snd) snd.pause(); d.remove(); };
  }
  var css = document.createElement('style'); css.textContent = '#gdB{position:fixed;inset:0;z-index:100001;background:#000;color:#fff;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;font-family:Tajawal,sans-serif;padding:calc(env(safe-area-inset-top) + 60px) 20px calc(env(safe-area-inset-bottom) + 30px)}#gdB.l{background:#fff;color:#000}#gdB b{display:block;font-size:46px;font-weight:800;line-height:1.2}#gdB span{display:block;font-size:30px;font-weight:800;margin-top:14px}#gdB .bt{display:grid;gap:12px;width:100%}#gdB button{height:60px;border:2px solid #888;border-radius:18px;background:#d8342a;color:#fff;font:800 20px Tajawal,sans-serif}#gdB #gdX{background:#333}';
  document.head.appendChild(css);
  window.wLost = lost; window.wGuardTest = { S: S, fire: fire };
})();
