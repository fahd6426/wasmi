/* القارمن المختصر: لوحة تحت بدل القائمة القديمة (التطبيق بس) */
(function () {
  function $(i) { return document.getElementById(i); }
  function ic(p) { return '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  function init() {
    var w = document.querySelector('.nvw'), sh = $('nvSh'); if (!w || !sh || $('wPan')) return;
    var p = document.createElement('div'); p.id = 'wPan';
    p.innerHTML = '<div class="nm"><div class="r1"><div class="sp"><b id="wS">ننتظر موقعك…</b><span id="wI"></span></div><button class="rec" id="wR">سجّل جرتي</button></div>'
      + '<div class="r2"><button id="wP">' + ic('<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>') + 'أماكني</button><button id="wB">' + ic('<path d="M9 7L4.500 11.500 9 16"/><path d="M5 11.500h9a5 5 0 0 1 0 10h-2"/>') + 'رجّعني</button><button class="s" id="wE">' + ic('<path d="M12 4l9 16H3z"/><path d="M12 10.500v4M12 17.300v.2"/>') + 'طوارئ</button><button id="nvMsB">' + ic('<path d="M5 7h14M5 12h14M5 17h14"/>') + 'خيارات</button></div></div>'
      + '<div class="nv"><div class="g3"><div><b id="wS2">–</b>كم/س</div><div><b id="wL">–</b><span id="wLu">باقي</span></div><div><b id="wD">–</b>الاتجاه</div></div><div class="g2b"><button class="en" id="wX">إنهاء</button><button class="mu" id="wM">كتم الصوت</button></div></div>';
    var old = $('nvMsB'); if (old) old.id = 'nvMsBo';
    w.insertBefore(p, sh);
    var x = document.createElement('button'); x.id = 'wArX'; x.setAttribute('aria-label', 'إغلاق'); x.textContent = '✕'; sh.appendChild(x);
    x.onclick = function () { document.body.classList.remove('ard'); };
    $('wR').onclick = function () { gpsToggle(); ui(); }; $('wP').onclick = function () { wBar.places(); }; $('wB').onclick = function () { wBar.back(); }; $('wE').onclick = function () { wBar.sos(); }; $('nvMsB').onclick = function () { wBar.more(); };
    $('wM').onclick = function () { nvVoT(); ui(); };
    $('wX').onclick = function () { if (NV.tgt) { nvTgtOff(); ui(); } else if (NV.sh) location.replace('/garmin.html'); };
    window.nvArd = function () { document.body.classList.add('ard'); var b = $('nvBody'); if (b) b.scrollTop = 0; };
    new MutationObserver(ui).observe($('nvTurn'), { attributes: true, childList: true, subtree: true, characterData: true });
    if (window.ResizeObserver) new ResizeObserver(function () { w.style.setProperty('--ph', p.offsetHeight + 'px'); }).observe(p);
    setInterval(ui, 600); ui();
  }
  function set(i, t) { var e = $(i); if (e.textContent !== t) e.textContent = t; }
  function ui() {
    var T = $('nvTurn'), nav = T.classList.contains('on') && !T.classList.contains('ms') && !NV.ms;
    if (document.body.classList.contains('wnav') !== nav) { document.body.classList.toggle('wnav', nav); if (nav) document.body.classList.remove('ard'); setTimeout(function () { NV.map && NV.map.invalidateSize && NV.map.invalidateSize(); }, 60); }
    var sp = $('nvSp').textContent, hd = $('nvHd').textContent, al = $('nvAl').textContent, has = !!NV.co, c = sp === '–' ? '٠' : sp;
    set('wS', has ? c + ' كم/س' : 'ننتظر موقعك…');
    set('wI', !has ? '' : NV.rec || NV.pts.length > 1 ? 'مشيت ' + $('nvDs').textContent + ' كم' + (hd !== '–' ? ' · ' + hd : '') : [hd !== '–' ? hd : '', al !== '–' ? 'ارتفاع ' + al + ' م' : ''].filter(Boolean).join(' · '));
    set('wR', NV.rec ? 'وقّف' : NV.pts.length > 1 ? 'كمّل' : 'سجّل جرتي'); $('wR').classList.toggle('on', !!NV.rec);
    if (nav) {
      set('wS2', has ? c : '–'); set('wD', hd);
      var m = /باقي\s+([^\s]+)\s+([^\s·]+)/.exec($('nvTr').textContent), d = m || /^([^\s]+)\s+(كم|م|متر)$/.exec($('nvTd').textContent.trim());
      set('wL', d ? d[1] : '–'); set('wLu', d ? d[2] + ' باقي' : 'باقي'); set('wM', NV.voice ? 'كتم الصوت' : 'شغّل الصوت');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
