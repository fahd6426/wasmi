/* أدوات البر بقارمن وسمي: أماكني، رجّعني على جرتي، طوارئ، المزيد */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var TY = { camp: ['⛺', 'المخيم', '#a5552e'], car: ['🚙', 'السيارة', '#2f7fd1'], rawda: ['🌿', 'روضة', '#3f8f3a'], water: ['💧', 'مويه', '#1f9bb5'], other: ['📍', 'مكان', '#c98f3e'] };
  var css = '.nvmd{display:none;position:fixed;inset:0;z-index:3500;background:rgba(0,0,0,.6);align-items:flex-end;justify-content:center;direction:rtl}.nvmd.on{display:flex}'
    + '.nvmd>div{box-sizing:border-box;width:100%;max-width:480px;max-height:86vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#1a0f08;border:1px solid rgba(250,243,230,.14);border-bottom:0;border-radius:22px 22px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));color:#FAF3E6;font-family:Tajawal,sans-serif}'
    + '.nvmd .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.nvmd h3{margin:0;font:800 21px Tajawal,sans-serif;color:#FAF3E6}.nvmd .x{width:40px;height:40px;border:0;border-radius:50%;background:rgba(250,243,230,.1);color:#FAF3E6;font-size:17px}'
    + '.nvmd p{margin:0 0 12px;font:500 15px/1.6 Tajawal,sans-serif;color:#d9c6a8}'
    + '.nvmd .rw{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:right;border:0;border-bottom:1px solid rgba(250,243,230,.09);background:none;color:#FAF3E6;padding:12px 2px;font-family:Tajawal,sans-serif;text-decoration:none}.nvmd .rw:last-child{border-bottom:0}'
    + '.nvmd .rw .e{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;font-size:20px;background:rgba(250,243,230,.08)}.nvmd .rw .tt{flex:1;min-width:0}.nvmd .rw b{display:block;font-weight:800;font-size:16.5px;line-height:1.35;overflow-wrap:anywhere}.nvmd .rw small{display:block;font-weight:500;font-size:13.5px;line-height:1.45;color:#c9b496}'
    + '.nvmd .go{flex:none;border:0;border-radius:12px;background:#dca24e;color:#2a1508;font:800 15px Tajawal,sans-serif;padding:11px 16px}.nvmd .del{flex:none;width:40px;height:40px;border:0;border-radius:12px;background:rgba(250,243,230,.08);color:#d9c6a8;font-size:16px}'
    + '.nvmd .big{display:block;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:14px;margin-top:10px;font:800 17px Tajawal,sans-serif;background:#dca24e;color:#2a1508;text-align:center;text-decoration:none}.nvmd .big.r{background:#c9362b;color:#fff}.nvmd .big.g{background:rgba(250,243,230,.1);color:#FAF3E6}.nvmd .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '.nvmd .ty{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-bottom:12px}.nvmd .ty button{border:1.5px solid rgba(250,243,230,.16);background:none;color:#FAF3E6;border-radius:13px;padding:9px 2px 7px;font:700 13px Tajawal,sans-serif}.nvmd .ty button i{display:block;font-style:normal;font-size:21px;margin-bottom:3px}.nvmd .ty button.on{border-color:#dca24e;background:rgba(220,162,78,.2)}'
    + '.nvmd input{width:100%;box-sizing:border-box;border:1px solid rgba(250,243,230,.22);background:#2b190e;color:#FAF3E6;border-radius:13px;padding:13px 14px;font:700 17px Tajawal,sans-serif}'
    + '.nvmd .co{background:#2b190e;border-radius:14px;padding:12px 14px;margin-bottom:4px;font:800 20px Tajawal,sans-serif;text-align:center}.nvmd .co small{display:block;font:500 13.5px Tajawal,sans-serif;color:#d9c6a8;margin-top:3px}'
    + '.nvpl span{position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:flex;align-items:center;gap:4px;white-space:nowrap;font:800 12.5px Tajawal,sans-serif;color:#fff;border:2px solid #fff;border-radius:14px;padding:3px 9px 3px 7px;box-shadow:0 2px 6px rgba(0,0,0,.45);cursor:pointer}.nvpl i{font-style:normal}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var md = document.createElement('div'); md.className = 'nvmd'; md.innerHTML = '<div role="dialog"></div>'; document.body.appendChild(md);
  md.addEventListener('click', function (e) { if (e.target === md) shut(); });
  function show(t, h) { md.firstChild.innerHTML = '<div class="hd"><h3>' + t + '</h3><button class="x" aria-label="إغلاق">✕</button></div>' + h.replace(/([^.])\.(<\/p>)/g, '$1$2'); md.querySelector('.x').onclick = shut; md.classList.add('on'); md.firstChild.scrollTop = 0; }
  function shut() { md.classList.remove('on'); }
  function each(s, f) { Array.prototype.forEach.call(md.querySelectorAll(s), f); }
  function me() { return NV.co ? { la: NV.co.latitude, lo: NV.co.longitude } : null; }

  /* ===== أماكني ===== */
  function get() { try { var a = JSON.parse(localStorage.getItem('w_plc') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function put(a) { try { localStorage.setItem('w_plc', JSON.stringify(a)); return true; } catch (e) { return false; } }
  function draw() {
    if (!NV.map) return; if (!NV.plL) NV.plL = L.layerGroup().addTo(NV.map); NV.plL.clearLayers();
    get().forEach(function (p) {
      var c = TY[p.k] || TY.other;
      L.marker([p.la, p.lo], { zIndexOffset: 700, icon: L.divIcon({ className: 'nvpl', html: '<span style="background:' + c[2] + '"><i>' + c[0] + '</i>' + esc(p.n) + '</span>', iconSize: null }) })
        .on('click', function (ev) { L.DomEvent.stopPropagation(ev); nvPickN(p.la, p.lo, c[0] + ' ' + p.n, 'من أماكنك'); }).addTo(NV.plL);
    });
  }
  function places() {
    var a = get(), m = me();
    var h = '<button class="big" id="plNew">📍 احفظ مكاني الحين</button><div style="height:10px"></div>';
    if (!a.length) h += '<p style="margin-top:8px">ما حفظت أماكن للحين. احفظ المخيم أو السيارة وترجع لها بضغطة. وتقدر تضغط على أي مكان بالخريطة وتحفظه.</p>';
    else h += a.map(function (p, i) { return { p: p, i: i, d: m ? gpsHav(m, p) : 0 }; }).sort(function (x, y) { return m ? x.d - y.d : y.i - x.i; }).map(function (o) {
      var c = TY[o.p.k] || TY.other; return '<div class="rw"><span class="e">' + c[0] + '</span><span class="tt"><b>' + esc(o.p.n) + '</b><small>' + (m ? (o.d < 40 ? 'أنت عنده' : nvFmt(o.d) + ' · ' + dname(gpsBrg(m, o.p))) : c[1]) + '</small></span><button class="del" data-i="' + o.i + '" aria-label="حذف">🗑</button><button class="go" data-i="' + o.i + '">وديني</button></div>';
    }).join('');
    show('أماكني', h);
    $('plNew').onclick = function () { var q = me(); if (!q) { alert('ننتظر نحدد موقعك، جرّب بعد ثواني.'); return; } save(q.la, q.lo); };
    each('.go', function (b) { b.onclick = function () { var p = get()[+b.dataset.i]; shut(); if (p) nvTarget(p.la, p.lo, p.n, 'other'); }; });
    each('.del', function (b) { b.onclick = function () { var l = get(), p = l[+b.dataset.i]; if (p && confirm('تحذف «' + p.n + '»؟')) { l.splice(+b.dataset.i, 1); put(l); draw(); places(); } }; });
  }
  function save(la, lo, nm) {
    var k = nm ? 'other' : 'camp';
    show('احفظ المكان', '<div class="ty">' + Object.keys(TY).map(function (t) { return '<button data-k="' + t + '"' + (t === k ? ' class="on"' : '') + '><i>' + TY[t][0] + '</i>' + TY[t][1] + '</button>'; }).join('') + '</div><input id="plN" maxlength="40" placeholder="اسم المكان" autocomplete="off"><button class="big" id="plOk">احفظ</button>');
    var inp = $('plN'), touched = !!nm; inp.value = nm || TY[k][1];
    inp.oninput = function () { touched = true; };
    each('.ty button', function (b) { b.onclick = function () { k = b.dataset.k; each('.ty button', function (x) { x.classList.toggle('on', x === b); }); if (!touched || !inp.value.trim()) { touched = false; inp.value = TY[k][1]; } }; });
    $('plOk').onclick = function () {
      var l = get(); l.push({ n: (inp.value.trim() || TY[k][1]).slice(0, 40), la: +la.toFixed(6), lo: +lo.toFixed(6), k: k, t: Date.now() });
      if (!put(l)) { alert('ما قدرنا نحفظ على جهازك. تأكد إنك مو على التصفح الخاص.'); return; }
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
      draw(); places();
    };
  }

  /* ===== رجّعني على جرتي ===== */
  function back() {
    if (NV.pts.length < 2) { shut(); alert('ما فيه جرة مسجلة. اضغط «سجّل» أول ما تمشي، وبعدها نقدر نرجعك على نفس طريقك.'); return; }
    var m = me(); if (!m) { alert('ننتظر نحدد موقعك، جرّب بعد ثواني.'); return; }
    var P = NV.pts, bi = P.length - 1, bd = 1e12;
    /* أقرب نقطة من آخر الجرة: لو مر من نفس المكان مرتين نبدأ من الأخيرة */
    for (var i = P.length - 1; i >= 0; i--) { var d = gpsHav(m, { la: P[i][0], lo: P[i][1] }); if (d < bd - 15) { bd = d; bi = i; } }
    if (bi < 1) { shut(); alert('أنت عند بداية جرتك.'); return; }
    var sh = plSimp(P.slice(0, bi + 1).reverse(), 4);
    follow(sh, 'بداية جرتك');
  }
  /* امش على مسار جاهز (جرتي أو ملف GPX) */
  function follow(sh, name) {
    var m = me(), e = sh[sh.length - 1];
    if (NV.ms) nvMsOff(); shut();
    nvTarget(e[0], e[1], name, 'other', 1);
    NV.rt = { sh: sh, len: 0, e0: 0 }; nvPrep(NV.rt); NV.rt.len = NV.rt.shT;
    NV.rtL.clearLayers(); NV.rt.linePass = L.polyline([], { color: '#8d8478', weight: 6, opacity: .85 }).addTo(NV.rtL);
    NV.rt.lineRemH = L.polyline(sh, { color: '#ffffff', weight: 10, opacity: .95 }).addTo(NV.rtL); NV.rt.lineRem = L.polyline(sh, { color: '#1f6feb', weight: 6 }).addTo(NV.rtL);
    NV.tgLine.setStyle({ opacity: 0 }); NV.map.fitBounds(L.latLngBounds(sh.concat([[m.la, m.lo]])).pad(.2), { maxZoom: 16 }); nvTgtUpd(); nvLw();
  }

  /* ===== ملفات المسارات GPX ===== */
  function gx() { try { var a = JSON.parse(localStorage.getItem('w_gpx') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function gxPut(a) { try { localStorage.setItem('w_gpx', JSON.stringify(a)); return true; } catch (e) { return false; } }
  function len(p) { var s = 0; for (var i = 1; i < p.length; i++) s += gpsHav({ la: p[i - 1][0], lo: p[i - 1][1] }, { la: p[i][0], lo: p[i][1] }); return s; }
  function gpx(msg) {
    if (window.wPay && !wPay.has('darb')) { wPay.need('darb', function () { gpx(msg); }); return; }
    var a = gx();
    show('ملفات المسارات GPX', (msg ? '<p style="color:#9fe0a8">' + msg + '</p>' : '<p>افتح مسار جاي من جهاز قارمن أو أي برنامج رحلات وامش عليه، أو صدّر جرتك لها.</p>')
      + '<button class="big" id="gxO">📂 افتح ملف GPX</button><div class="two"><button class="big g" id="gxT">صدّر جرتي</button><button class="big g" id="gxP">صدّر أماكني</button></div><input type="file" id="gxF" style="display:none"><div style="height:10px"></div>'
      + a.map(function (g, i) { return '<div class="rw"><span class="e">🧭</span><span class="tt"><b>' + esc(g.n) + '</b><small>' + nvFmt(g.d) + '</small></span><button class="del" data-i="' + i + '" aria-label="حذف">🗑</button><button class="go" data-i="' + i + '">افتحه</button></div>'; }).join(''));
    var f = $('gxF'); $('gxO').onclick = function () { f.click(); };
    f.onchange = function () { var x = f.files[0]; if (!x) return; var r = new FileReader(); r.onload = function () { gxIn(String(r.result), x.name); }; r.onerror = function () { alert('ما قدرنا نقرأ الملف.'); }; r.readAsText(x); };
    $('gxT').onclick = function () { if (NV.pts.length < 2) { alert('ما فيه جرة مسجلة. اضغط «سجّل» أول ما تمشي، وبعدها صدّرها.'); return; }
      gxOut('جرتي', '<trk><name>جرتي من قارمن وسمي</name><trkseg>' + NV.pts.map(function (p) { return '<trkpt lat="' + p[0].toFixed(6) + '" lon="' + p[1].toFixed(6) + '"/>'; }).join('') + '</trkseg></trk>'); };
    $('gxP').onclick = function () { var l = get(); if (!l.length) { alert('ما حفظت أماكن للحين.'); return; }
      gxOut('أماكني', l.map(function (p) { return '<wpt lat="' + p.la + '" lon="' + p.lo + '"><name>' + esc(p.n) + '</name></wpt>'; }).join('')); };
    each('.go', function (b) { b.onclick = function () { gxGo(gx()[+b.dataset.i]); }; });
    each('.del', function (b) { b.onclick = function () { var l = gx(), g = l[+b.dataset.i]; if (g && confirm('تحذف «' + g.n + '»؟')) { l.splice(+b.dataset.i, 1); gxPut(l); gpx(); } }; });
  }
  function gxIn(s, fn) {
    var d = new DOMParser().parseFromString(s, 'text/xml'), T = function (e, t) { return Array.prototype.slice.call(e.getElementsByTagNameNS('*', t)); };
    if (!T(d, 'gpx').length || T(d, 'parsererror').length) { alert('هذا الملف مو GPX أو فيه خلل.'); return; }
    var nm = function (e) { for (var c = e.firstElementChild; c; c = c.nextElementSibling) if (c.localName === 'name') return c.textContent.trim(); return ''; };
    var pt = function (e) { return [+e.getAttribute('lat'), +e.getAttribute('lon')]; }, ok = function (p) { return isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 && (p[0] || p[1]); };
    var base = fn.replace(/\.[^.]*$/, ''), tr = T(d, 'trk').map(function (e) { return [nm(e), T(e, 'trkpt').map(pt).filter(ok)]; }).concat(T(d, 'rte').map(function (e) { return [nm(e), T(e, 'rtept').map(pt).filter(ok)]; })).filter(function (t) { return t[1].length > 1; });
    var wp = T(d, 'wpt').map(function (e) { var p = pt(e); return { n: (nm(e) || 'نقطة').slice(0, 40), la: p[0], lo: p[1] }; }).filter(function (p) { return ok([p.la, p.lo]); });
    if (!tr.length && !wp.length) { alert('الملف ما فيه مسارات ولا نقاط.'); return; }
    var l = gx(), nw = tr.map(function (t, i) { return { n: (t[0] || base + (tr.length > 1 ? ' ' + A(i + 1) : '')).slice(0, 60), d: Math.round(len(t[1])), p: plEnc(plSimp(t[1], 4)) }; });
    nw.forEach(function (g) { l = l.filter(function (o) { return o.p !== g.p; }); }); l = nw.concat(l);
    if (nw.length && !gxPut(l)) { alert('ما فيه مساحة كافية لحفظ المسار. احذف مسارات قديمة وجرّب.'); return; }
    var msg = [];
    if (wp.length && confirm('الملف فيه ' + A(wp.length) + ' نقطة محفوظة. تضيفها لأماكنك؟')) {
      var P = get(), n = 0; wp.forEach(function (w) { if (P.some(function (o) { return gpsHav(o, w) < 5; })) return; P.push({ n: w.n, la: +w.la.toFixed(6), lo: +w.lo.toFixed(6), k: 'other', t: Date.now() }); n++; });
      if (put(P)) { draw(); msg.push(n ? 'أضفنا ' + A(n) + ' نقطة لأماكنك.' : 'النقاط موجودة عندك من قبل.'); } else alert('ما فيه مساحة كافية لحفظ النقاط.');
    }
    if (nw.length === 1 && !msg.length) gxGo(nw[0]); else gpx((nw.length ? 'انحفظ ' + (nw.length === 1 ? 'المسار' : A(nw.length) + ' مسارات') + '. ' : '') + msg.join(' '));
  }
  function gxGo(g) {
    if (!g) return; var p = plDec(g.p), m = me(), a = m ? gpsHav(m, { la: p[0][0], lo: p[0][1] }) : 0, z = p[p.length - 1], b = m ? gpsHav(m, { la: z[0], lo: z[1] }) : 0;
    show(esc(g.n), '<p>طول المسار ' + nvFmt(g.d) + '.' + (m ? '<br>بدايته تبعد عنك ' + nvFmt(a) + '، ونهايته ' + nvFmt(b) + '.' : '') + '</p><button class="big" id="gx1">امش عليه من البداية</button><button class="big g" id="gx2">بالعكس، من النهاية للبداية</button><button class="big g" id="gx3">رجوع</button>');
    var go = function (s, n) { if (!me()) { alert('ننتظر نحدد موقعك، جرّب بعد ثواني.'); return; } follow(s, n); };
    $('gx1').onclick = function () { go(p, 'نهاية المسار'); }; $('gx2').onclick = function () { go(p.slice().reverse(), 'بداية المسار'); }; $('gx3').onclick = function () { gpx(); };
  }
  function gxOut(name, body) {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }, fn = name + '-' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '.gpx';
    var b = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="wasmii.com" xmlns="http://www.topografix.com/GPX/1/1">' + body + '</gpx>'], { type: 'application/gpx+xml' }), f = null;
    try { f = new File([b], fn, { type: 'application/gpx+xml' }); } catch (e) {}
    var dl = function () { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); };
    if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /iP(hone|ad|od)|Android|Mac/.test(navigator.userAgent)) navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== 'AbortError') dl(); }); else dl();
  }

  /* ===== طوارئ ===== */
  function last() { if (NV.co) return { la: NV.co.latitude, lo: NV.co.longitude, a: NV.co.accuracy, t: NV._coT || Date.now(), now: 1 }; try { return JSON.parse(localStorage.getItem('w_last')); } catch (e) { return null; } }
  function sos() {
    var p = last(), h = '';
    if (p) {
      var c = p.la.toFixed(5) + ', ' + p.lo.toFixed(5), tm = new Date(p.t), hh = tm.toLocaleTimeString('ar-SA', { hour: 'numeric', minute: '2-digit' }), old = Date.now() - p.t > 120000;
      var tx = 'أحتاج مساعدة، هذا موقعي:\n' + c + '\nhttps://maps.google.com/?q=' + p.la.toFixed(5) + ',' + p.lo.toFixed(5) + (old ? '\n(آخر موقع معروف ' + tm.toLocaleDateString('ar-SA-u-ca-gregory') + ' ' + hh + ')' : '');
      var ios = /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent);
      h += '<div class="co"><span dir="ltr">' + c + '</span><small>' + (old ? 'آخر موقع معروف: ' + hh : 'دقته ± ' + A(Math.round(p.a || 0)) + ' م') + '</small></div>'
        + '<a class="big" href="sms:' + (ios ? '&' : '?') + 'body=' + encodeURIComponent(tx) + '">💬 أرسل موقعي برسالة نصية</a>'
        + '<div class="two"><a class="big g" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(tx) + '">واتساب</a><button class="big g" id="soC">انسخ الموقع</button></div>';
      h += '<p style="margin:12px 0 0">إذا الشبكة ضعيفة، الرسالة النصية ممكن تمشي والواتساب لا.</p>';
    } else h += '<p>ما عندنا موقعك للحين. وافق على إذن الموقع واطلع بمكان مفتوح.</p>';
    h += '<div class="two"><a class="big r" href="tel:911">اتصل 911</a><a class="big r" href="tel:998">الدفاع المدني 998</a></div><div class="two"><a class="big g" href="tel:997">الإسعاف 997</a><a class="big g" href="tel:996">أمن الطرق 996</a></div>'
      + '<p style="margin:12px 0 0">911 بالرياض ومكة والمدينة والشرقية، وباقي المناطق 998. التطبيق ما يبلّغ أحد لحاله، لازم أنت ترسل أو تتصل.</p>';
    if (window.wLost) h = '<button class="big" id="soL" style="margin:0 0 14px">أنا ضايع، دلني</button>' + h + '<div class="two"><a class="big g" href="tel:0507911999">إنجاد للإنقاذ</a><a class="big g" href="https://wa.me/966507911999">واتساب إنجاد</a></div>';
    show('🆘 طوارئ', h);
    if (window.wLost) $('soL').onclick = wLost;
    var b = $('soC'); if (b) b.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(function () { b.textContent = 'انسخ ✓'; }).catch(function () { prompt('انسخ:', tx); }); };
  }

  /* ===== الخريطة بدون نت ===== */
  function mb(n) { return n < 10 ? A(n.toFixed(1)).replace('.', '٫') : A(Math.round(n)); }
  function off() {
    if (!window.wOff) { try { sessionStorage.setItem('w_off', '1'); } catch (e) {} location.href = '/garmin.html?new=1'; return; }
    show('الخريطة بدون نت', '<p>لحظة…</p>');
    wOff.ready().then(function (ok) {
      if (!md.classList.contains('on')) return;
      if (!ok) { show('الخريطة بدون نت', '<p>ما قدرنا نجيب قائمة الخرائط. شبّك على النت وجرّب.</p>'); return; }
      var b = NV.map.getBounds(), m = me(), o = [], big = b.getNorth() - b.getSouth() > 6;
      if (m) o.push(['📍', 'حول موقعي', 'تقريباً ١٥٠ كم من كل جهة', wOff.cellsIn(m.la - 1.35, m.lo - 1.5, m.la + 1.35, m.lo + 1.5)]);
      if (!big) o.push(['🗺️', 'المنطقة اللي على الشاشة', 'حرّك الخريطة لوجهتك وارجع هنا', wOff.cellsIn(b.getSouth(), b.getWest(), b.getNorth(), b.getEast())]);
      o.push(['🇸🇦', 'السعودية كاملة', 'يفضّل على الواي فاي', wOff.all()]);
      var ap = !!window.Capacitor, st = ap && wOff.sat(wOff.all()).length, on = st && localStorage.getItem('w_ofs') !== '0'; if (on) o.forEach(function (r) { r[3] = r[3].concat(wOff.sat(r[3])); });
      var h = '<p>نزّل المنطقة وأنت على النت، وبعدها الخريطة والطرق الترابية وأسماء المعالم تشتغل بدون شبكة.</p>' + (st ? '<button class="rw" id="ofI" role="switch" aria-checked="' + !!on + '"><span class="e">🛰️</span><span class="tt"><b>مع صور القمر الصناعي</b><small>تشوف الطعوس والشعبان والفياض</small></span><b style="flex:none;color:' + (on ? '#7fdc8c' : '#a9957c') + '">' + (on ? 'شغال ✓' : 'موقف') + '</b></button>' : '') + o.map(function (r, i) {
        var n = wOff.need(r[3]), s = wOff.size(n); return '<div class="rw"><span class="e">' + r[0] + '</span><span class="tt"><b>' + r[1] + '</b><small>' + r[2] + '</small></span>' + (n.length ? '<button class="go" data-i="' + i + '">نزّل ' + mb(s) + ' ميقا</button>' : '<b style="flex:none;color:#7fdc8c">موجودة ✓</b>') + '</div>';
      }).join('');
      var l = wOff.list(); if (l.length) h += '<p style="margin:14px 0 0">عندك الحين ' + mb(wOff.size(l)) + ' ميقا محفوظة.</p><button class="big g" id="ofD">احذف الخرائط المحفوظة</button>';
      h += '<p style="margin:12px 0 0;font-size:13.5px">' + (window.wRoute ? 'حساب الطريق والتضاريس داخل التطبيق وتشتغل بدون نت' + (window.wPay && !wPay.has('darb') ? '، والتنزيل ضمن درب وسمي الكامل' : '') : 'القمر الصناعي وحساب الطريق يحتاجون نت. بدون نت يوجهك بخط مستقيم أو على جرتك.') + '</p>';
      show('الخريطة بدون نت', h);
      each('.go', function (x) { x.onclick = function () { load(o[+x.dataset.i]); }; });
      if ($('ofI')) $('ofI').onclick = function () { localStorage.setItem('w_ofs', on ? '0' : '1'); off(); };
      if ($('ofD')) $('ofD').onclick = function () { if (confirm('تحذف كل الخرائط المحفوظة؟')) wOff.clear().then(off); };
    });
  }
  function load(r) {
    if (window.wPay && !wPay.has('darb')) { wPay.need('darb', function () { load(r); }); return; }
    var n = wOff.need(r[3]), ctl = {};
    show('ننزّل: ' + r[1], '<div style="height:14px;border-radius:9px;background:rgba(250,243,230,.12);overflow:hidden"><i id="ofB" style="display:block;height:100%;width:0;background:#dca24e;transition:width .3s"></i></div><p id="ofT" style="margin:12px 0 0">٠٪ · خل ' + (window.Capacitor ? 'التطبيق مفتوح' : 'الصفحة مفتوحة') + ' لين يخلص</p><button class="big g" id="ofX">وقّف</button>');
    $('ofX').onclick = function () { ctl.stop = 1; off(); };
    wOff.get(n, function (f) { if ($('ofB')) { $('ofB').style.width = Math.round(f * 100) + '%'; $('ofT').textContent = A(Math.round(f * 100)) + '٪ · خل ' + (window.Capacitor ? 'التطبيق مفتوح' : 'الصفحة مفتوحة') + ' لين يخلص'; } }, ctl)
      .then(function () { names(r[3].filter(function (k) { return k.charAt(0) !== 's'; })); if (NV.map.refresh) NV.map.refresh(); if (window.nvNet) nvNet(); if (!ctl.stop && $('ofB')) { show('تم ✓', '<p>' + r[1] + ' محفوظة على جوالك وتشتغل بدون نت.</p><button class="big" id="ofK">تمام</button>'); $('ofK').onclick = shut; } })
      .catch(function (e) { if (e === 'stop' || !$('ofB')) return; ctl.stop = 1; show('وقف التنزيل', '<p>انقطع النت أو ما فيه مساحة كافية. اللي نزل محفوظ، وتقدر تكمّل من نفس المكان.</p><button class="big" id="ofK">كمّل</button>'); $('ofK').onclick = function () { load(r); }; });
  }
  /* أسماء المعالم لنفس المنطقة */
  function names(cs) { cs.forEach(function (c) { var a = c.split('_'), n = 256, w = a[0] / n * 360 - 180, e = (+a[0] + 1) / n * 360 - 180, f = function (y) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI; }; try { nvCells(f(+a[1] + 1), w, f(+a[1]), e); } catch (x) {} }); }

  /* ===== المزيد ===== */
  function more() {
    var R = [['back', '↩️', 'رجّعني على جرتي', NV.pts.length > 1 ? 'نفس طريقك اللي جيت منه' : 'سجّل جرتك أول'], ['loc', '📍', 'شارك موقعي', 'رابط يوديهم لك'], ['trk', '🚙', 'شارك الجرة', 'أرسل طريقك للي وراك'], ['gx', '🧭', 'ملفات المسارات GPX', 'افتح مسار جاهز أو صدّر جرتك'], ['ms', '📏', 'قياس المسافة', 'بين نقطتين أو أكثر على الخريطة'], ['cp', '📋', 'انسخ الإحداثيات', NV.co ? NV.co.latitude.toFixed(5) + ', ' + NV.co.longitude.toFixed(5) : 'ننتظر موقعك'], ['rs', '🗑', 'امسح الجرة', 'تبدأ تسجيل من جديد']];
    R.unshift(['off', '📥', 'الخريطة بدون نت', 'نزّل منطقتك قبل ما تطلع']);
    if (window.Capacitor) R.splice(1, 0, ['ard', '⛰️', 'وش حولي', 'الشعبان والجبال والقرى القريبة'], ['mk', '🔵', 'شكل موقعي', 'دائرة أو سهم أو سيارة'], ['vo', NV.voice ? '🔊' : '🔇', 'صوت التوجيه', NV.voice ? 'شغال' : 'موقف']);
    show(window.Capacitor ? 'خيارات' : 'المزيد', R.map(function (r) { return '<button class="rw" data-a="' + r[0] + '"><span class="e">' + r[1] + '</span><span class="tt"><b' + (r[0] === 'cp' ? ' id="nvCl"' : '') + '>' + r[2] + '</b><small>' + r[3] + '</small></span></button>'; }).join(''));
    var F = { ard: function () { shut(); nvArd(); }, mk: function () { nvMark({ dot: 'arrow', arrow: 'car' }[NV.mk] || 'dot'); shut(); }, vo: function () { nvVoT(); more(); }, off: off, back: back, gx: function () { gpx(); }, loc: function () { nvShareLoc(); }, trk: function () { nvShare(); }, ms: function () { shut(); nvMs(); }, cp: function () { gpsCopy(); }, rs: function () { if (!NV.pts.length) { alert('ما فيه جرة مسجلة.'); return; } if (confirm('تمسح الجرة المسجلة؟')) { gpsReset(); shut(); } } };
    each('.rw', function (b) { b.onclick = function () { F[b.dataset.a](); }; });
  }
  window.wBar = { places: places, save: save, back: back, sos: sos, more: more, draw: draw, show: show, shut: shut };
  if (window.NV && NV.map) draw();
  /* جاي من زر «الخريطة بدون نت» في الخريطة القديمة: افتحها له على طول */
  try { if (sessionStorage.getItem('w_off')) { sessionStorage.removeItem('w_off'); window.wNoAsk = 1; var n0 = 0, tm = setInterval(function () { var q = $('nvAsk'); if (++n0 > 240) return clearInterval(tm); if (window.wOff && window.NV && NV.map && NV.co && !(q && q.classList.contains('on'))) { clearInterval(tm); off(); } }, 500); } } catch (e) {}
  /* التطبيق: أول ما يفتح القارمن نعرض عليه ينزّل خريطة السعودية */
  /* رسالة القارمن: نصها من data/notice.json بالموقع، فنغيّرها أو نوقفها بدون تحديث للتطبيق. تطلع مرة وحدة لكل رسالة */
  var ntc = null, ntOk = !window.Capacitor;
  if (window.Capacitor) fetch('/data/notice.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    var g = j && j[window.wPay ? 'garmin13' : 'garmin']; if (g && g.on && Date.now() < Date.parse(g.until) && localStorage.getItem('w_ntc') !== String(g.id)) ntc = g;
  }).catch(function () {}).then(function () { ntOk = true; });
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function notice(g) {
    show(esc(g.title), (g.lines || []).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '<button class="big" id="ntK">' + esc(g.ok || 'تمام') + '</button><a class="big g" href="mailto:info@wasmii.com?subject=' + encodeURIComponent('ملاحظة على القارمن') + '">أرسل ملاحظة</a>');
    try { localStorage.setItem('w_ntc', String(g.id)); } catch (e) {}
    $('ntK').onclick = shut;
  }
  if (window.Capacitor) { var n1 = 0, t1 = setInterval(function () {
    if (++n1 > 120) return clearInterval(t1);
    var q = $('nvAsk'); if (n1 < 5 || !window.wOff || !window.NV || !NV.map || NV.tgt || (q && q.classList.contains('on')) || md.classList.contains('on')) return;
    if (!ntOk && n1 < 12) return;
    if (ntc) { var g = ntc; ntc = null; notice(g); return; }
    clearInterval(t1);
    try { if (Date.now() < +(localStorage.getItem('w_offLater') || 0)) return; } catch (e) {}
    if (!navigator.onLine) return;
    wOff.ready().then(function (ok) {
      if (!ok || wOff.list().some(function (k) { return k !== 'base'; })) return;
      var all = wOff.all();
      show('القارمن بدون نت', '<p>نزّل خريطة السعودية مرة وحدة، وتشتغل معك بالبر بدون شبكة: الطرق الترابية والشعبان وأسماء المعالم.</p><button class="big" id="ofA">نزّل السعودية كاملة · ' + mb(wOff.size(wOff.need(all))) + ' ميقا</button>' + (wOff.sat(all).length ? '<button class="big g" id="ofZ">مع صور القمر الصناعي · ' + mb(wOff.size(wOff.need(all.concat(wOff.sat(all))))) + ' ميقا</button>' : '') + '<button class="big g" id="ofS">اختر منطقة أصغر</button><button class="big g" id="ofL">بعدين</button><p style="margin:12px 0 0;font-size:13.5px">يفضّل على الواي فاي. وتلقاها بأي وقت في «المزيد».</p>');
      try { localStorage.setItem('w_offLater', Date.now() + 3 * 864e5); } catch (e) {}
      $('ofA').onclick = function () { load(['', 'السعودية كاملة', '', all]); }; if ($('ofZ')) $('ofZ').onclick = function () { load(['', 'السعودية كاملة', '', all.concat(wOff.sat(all))]); }; $('ofS').onclick = off; $('ofL').onclick = shut;
    });
  }, 700); }
})();
