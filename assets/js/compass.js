/* 🧭 بوصلة وسمي: تفتح ملء الشاشة وتلف مع الجوال، والاتجاهات بأسمائها */
(function () {
  var NM = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  var KB = { la: 21.42249, lo: 39.82617 }, DEC = 3.6; // انحراف الشمال المغناطيسي بالسعودية تقريباً
  var qb = null, qbE, qlE;
  var box, dial, labs, nmE, dgE, msE, btE, rotE, on = false, listening = false, got = false, cur = 0, tmr, opt = {};
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var css = '#wCmp{display:none;position:fixed;inset:0;z-index:4000;background:#1a0d06;color:#f7efe2;font-family:Tajawal,sans-serif;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:calc(env(safe-area-inset-top) + 16px) 20px calc(env(safe-area-inset-bottom) + 20px);text-align:center;direction:rtl}'
    + '#wCmp.on{display:flex}#wCmp .cx{position:absolute;top:calc(env(safe-area-inset-top) + 14px);left:16px;border:1px solid rgba(247,239,226,.25);background:#2b1a0f;color:#f7efe2;border-radius:999px;padding:10px 18px;font:800 16px Tajawal,sans-serif}'
    + '#wCmp .rd b{display:block;font-weight:800;font-size:44px;line-height:1.15}#wCmp .rd span{display:block;font-weight:700;font-size:22px;color:#e8b878;min-height:28px}'
    + '#wCmp .dw{position:relative;width:min(84vw,46vh,380px);aspect-ratio:1}#wCmp .pt{position:absolute;top:-16px;left:50%;transform:translateX(-50%);width:0;height:0;border:13px solid transparent;border-top:20px solid #ff453a;border-bottom:0;z-index:2}'
    + '#wCmp svg{width:100%;height:100%;display:block;overflow:visible}#wCmp .dw{pointer-events:none}'
    + '#wCmp .ms{font-weight:500;font-size:16px;line-height:1.6;color:#dcc7a8;max-width:330px;min-height:52px;margin:0}'
    + '#wCmp .ql{font-weight:800;font-size:20px;color:#f5c15c;min-height:28px}#wCmp .ql.ok{color:#6fdc7c}'
    + '#wCmp .bt{display:none;border:0;border-radius:14px;padding:13px 22px;font:800 17px Tajawal,sans-serif;background:#c98f3e;color:#1a0d06}#wCmp .bt.on{display:block}'
    + '#wCmp .rt{display:none;border:1px solid rgba(201,143,62,.6);background:none;color:#f7efe2;border-radius:14px;padding:12px 20px;font:800 16px Tajawal,sans-serif}#wCmp .rt.on{display:block}';
  function build() {
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    var g = '', i, a;
    for (i = 0; i < 72; i++) { a = i * 5; var big = a % 45 === 0, mid = a % 15 === 0; g += '<line x1="150" y1="8" x2="150" y2="' + (big ? 26 : mid ? 20 : 15) + '" stroke="' + (a === 0 ? '#ff453a' : big ? '#f7efe2' : '#a98a63') + '" stroke-width="' + (big ? 3 : 1.5) + '" transform="rotate(' + a + ' 150 150)"/>'; }
    var L = [['شمال', 0, 25, '#ff6a5f'], ['شرق', 90, 25, '#f7efe2'], ['جنوب', 180, 25, '#f7efe2'], ['غرب', 270, 25, '#f7efe2'], ['شمال شرق', 45, 12.5, '#cdb291'], ['جنوب شرق', 135, 12.5, '#cdb291'], ['جنوب غرب', 225, 12.5, '#cdb291'], ['شمال غرب', 315, 12.5, '#cdb291']];
    L.forEach(function (l) { var r = l[2] > 20 ? 90 : 95, x = 150 + r * Math.sin(l[1] * Math.PI / 180), y = 150 - r * Math.cos(l[1] * Math.PI / 180); g += '<g class="lb" data-x="' + x + '" data-y="' + y + '"><text x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-family="Tajawal,sans-serif" font-weight="800" font-size="' + l[2] + '" fill="' + l[3] + '">' + l[0] + '</text></g>'; });
    g += '<g class="qb" style="display:none"><path d="M150 -2l11 22h-22z" fill="#f5c15c" stroke="#1a0d06" stroke-width="2"/></g>';
    g += '<path d="M150 88l15 62h-30z" fill="#ff453a"/><path d="M150 212l-15-62h30z" fill="#d9c6a8"/><circle cx="150" cy="150" r="7" fill="#1a0d06" stroke="#f7efe2" stroke-width="2.5"/>';
    box = document.createElement('div'); box.id = 'wCmp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'البوصلة');
    box.innerHTML = '<button class="cx">إغلاق ✕</button><div class="rd"><b></b><span></span></div><div class="dw"><i class="pt"></i><svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="147" fill="#2b1a0f" stroke="#c98f3e" stroke-width="3"/><g class="dl">' + g + '</g></svg></div><div class="ql"></div><p class="ms"></p><button class="bt">شغّل البوصلة</button><button class="rt"></button>';
    document.body.appendChild(box);
    qbE = box.querySelector('.qb'); qlE = box.querySelector('.ql'); dial = box.querySelector('.dl'); labs = box.querySelectorAll('.lb'); nmE = box.querySelector('.rd b'); dgE = box.querySelector('.rd span'); msE = box.querySelector('.ms'); btE = box.querySelector('.bt'); rotE = box.querySelector('.rt');
    box.querySelector('.cx').onclick = close; btE.onclick = start;
    rotE.onclick = function () { if (opt.toggle) opt.toggle(); close(); };
  }
  function draw(h) {
    cur += ((h - cur) % 360 + 540) % 360 - 180;
    dial.setAttribute('transform', 'rotate(' + (-cur) + ' 150 150)');
    labs.forEach(function (l) { l.setAttribute('transform', 'rotate(' + cur + ' ' + l.dataset.x + ' ' + l.dataset.y + ')'); });
    var d = Math.round((cur % 360 + 360) % 360) % 360;
    nmE.textContent = NM[Math.round(d / 45) % 8]; dgE.textContent = AR(d) + '°';
    if (qb != null && got) { var q = ((qb - cur) % 360 + 540) % 360 - 180, a = Math.abs(Math.round(q)); qlE.classList.toggle('ok', a <= 4); qlE.textContent = a <= 4 ? '🕋 القبلة قدامك' : '🕋 القبلة ' + (q > 0 ? 'يمينك ' : 'يسارك ') + AR(a) + '°'; }
  }
  function setPos(p) {
    if (!p) return; var r = Math.PI / 180, a = p.la * r, b = KB.la * r, d = (KB.lo - p.lo) * r;
    qb = (Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(d)) / r + 360) % 360;
    qbE.style.display = ''; qbE.setAttribute('transform', 'rotate(' + qb + ' 150 150)'); draw(cur);
  }
  function ev(e) {
    if (!on) return;
    var h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null ? 360 - e.alpha : null;
    if (h == null) return;
    var so = (screen.orientation && screen.orientation.angle) || window.orientation || 0; h = (h + so + DEC + 360) % 360;
    if (!got) { got = true; clearTimeout(tmr); btE.classList.remove('on'); cur = h; }
    var bad = e.webkitCompassAccuracy != null && (e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 30);
    msE.textContent = bad ? 'حرّك جوالك على شكل رقم 8 عشان تنضبط البوصلة، وابعده عن الحديد والمغناطيس.' : 'خل جوالك مستوي ووجّهه قدامك. الاسم المكتوب فوق هو الاتجاه اللي قدامك.';
    var df = ((h - cur) % 360 + 540) % 360 - 180; draw(cur + df * 0.35);
  }
  function listen() {
    if (!listening) { listening = true; window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', ev, true); }
    got = false; clearTimeout(tmr);
    tmr = setTimeout(function () { if (on && !got) { nmE.textContent = 'البوصلة'; msE.textContent = 'ما وصلتنا قراءة من بوصلة الجهاز. افتحها من الجوال، لأن بعض الأجهزة ما فيها بوصلة.'; } }, 3000);
  }
  function start() {
    var D = window.DeviceOrientationEvent;
    btE.classList.remove('on'); nmE.textContent = '…'; dgE.textContent = ''; msE.textContent = 'نشغّل البوصلة…';
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then(function (r) { if (r === 'granted') listen(); else denied(); }).catch(function () { ask(); });
    } else listen();
  }
  function ask() { nmE.textContent = 'البوصلة'; msE.textContent = 'اضغط الزر ووافق على إذن الحركة عشان تشتغل البوصلة.'; btE.classList.add('on'); }
  function denied() { nmE.textContent = 'البوصلة'; msE.textContent = 'الإذن مرفوض. قفّل الصفحة وافتحها من جديد، ووافق على إذن الحركة والاتجاه.'; btE.classList.add('on'); }
  function open(o) {
    opt = o || {}; if (!box) build();
    on = true; box.classList.add('on');
    rotE.classList.toggle('on', !!opt.toggle); if (opt.toggle) rotE.textContent = opt.rotating ? 'ثبّت الخريطة على الشمال' : 'خل الخريطة تلف مع اتجاهي';
    draw(cur); qlE.textContent = '';
    if (opt.pos) setPos(opt.pos); else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { setPos({ la: p.coords.latitude, lo: p.coords.longitude }); }, function () {}, { timeout: 10000, maximumAge: 600000 });
    start();
  }
  function close() { on = false; clearTimeout(tmr); if (box) box.classList.remove('on'); }
  window.wCompass = { open: open, close: close };
})();
