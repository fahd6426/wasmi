/* «صوّت لخويك»: يرسل الموقع بصوت قصير يمر من أي لاسلكي، والجوال الثاني يسمعه ويقرا مكانه. كله داخل الجوال وبدون نت، ولا نسجل صوت */
(function () {
// مودم صوتي قصير يمر من ميكروفون اللاسلكي (٣٠٠–٣٠٠٠ هرتز): ١٦ نغمة + تصحيح أخطاء ريد-سولومون GF(16) + CRC
const FS=16000,SYM=640,N=16,F0=700,DF=100; // ٤٠ مللي للرمز، نغمات ٧٠٠–٢٢٠٠
const K=22,P=22; // نيبلات بيانات، تصحيح (مقسومة كتلتين ١١+... )
// GF(16)
const E=[],Lg=[];{let x=1;for(let i=0;i<15;i++){E[i]=x;Lg[x]=i;x<<=1;if(x&16)x^=19}for(let i=15;i<45;i++)E[i]=E[i-15]}
const mul=(a,b)=>a&&b?E[Lg[a]+Lg[b]]:0;
function gen(n){let g=[1];for(let i=0;i<n;i++){const r=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){r[j]^=g[j];r[j+1]^=mul(g[j],E[i])}g=r}return g}
const NP=8,GP=gen(NP);               // RS(15,7) يصلح ٤ أخطاء لكل كتلة
function enc(d){const m=d.concat(new Array(NP).fill(0));for(let i=0;i<d.length;i++){const c=m[i];if(c)for(let j=1;j<=NP;j++)m[i+j]^=mul(GP[j],c)}return d.concat(m.slice(d.length))}
function dec(r){const n=r.length;const syn=[];let bad=0;for(let i=0;i<NP;i++){let s=0;for(const c of r)s=mul(s,E[i])^c;syn.push(s);bad|=s}if(!bad)return r.slice(0,n-NP);
 let C=[1],B=[1],L=0,m=1,b=1;for(let i=0;i<NP;i++){let d=syn[i];for(let j=1;j<=L;j++)d^=mul(C[j]||0,syn[i-j]);if(!d){m++;continue}const T=C.slice(),q=E[(Lg[d]-Lg[b]+15)%15];for(let j=0;j<B.length;j++)C[j+m]=(C[j+m]||0)^mul(q,B[j]);if(2*L<=i){L=i+1-L;B=T;b=d;m=1}else m++}
 for(let j=0;j<C.length;j++)C[j]=C[j]||0;if(L>NP/2)return null;const pos=[];for(let i=0;i<n;i++){let s=0;const xi=(15-i%15)%15;for(let j=0;j<C.length;j++)s^=mul(C[j],E[(xi*j)%15]);if(!s)pos.push(i)}if(pos.length!==L)return null;
 // حل خطي لقيم الأخطاء
 const A=[];for(let i=0;i<L;i++)A.push(pos.map(p=>E[(p*i)%15]).concat(syn[i]));for(let c=0;c<L;c++){let p=c;while(p<L&&!A[p][c])p++;if(p===L)return null;[A[c],A[p]]=[A[p],A[c]];const iv=E[(15-Lg[A[c][c]])%15];A[c]=A[c].map(v=>mul(v,iv));for(let k=0;k<L;k++)if(k!==c&&A[k][c]){const f=A[k][c];A[k]=A[k].map((v,z)=>v^mul(f,A[c][z]))}}
 const o=r.slice();pos.forEach((p,i)=>o[n-1-p]^=A[i][L]);for(let i=0;i<NP;i++){let s=0;for(const c of o)s=mul(s,E[i])^c;if(s)return null}return o.slice(0,n-NP)}
const AL=' ابتثجحخدذرزسشصضطظعغفقكلمنهويةىأءؤئ0123456789ABCDEFGH';
function crc(b){let c=0xffff;for(const x of b){c^=x<<12;for(let i=0;i<4;i++)c=c&0x8000?(c<<1^0x1021)&0xffff:c<<1&0xffff}return c}
function pack(o){ // موقع ٢٣+٢٣ بت (~٢ م)، نوع ٤، اسم ٥ حروف ٣٠ بت، CRC ١٦ => ٩٦+... = ٢٤ نيبل → نكمل ٢٨
 let bits='';const put=(v,n)=>{bits+=(BigInt(v)&((1n<<BigInt(n))-1n)).toString(2).padStart(n,'0')};put(Math.round((o.la-12)/24*8388607),23);put(Math.round((o.lo-32)/28*8388607),23);put(o.k||0,4);const nm=(o.n||'').padEnd(5).slice(0,5);for(const c of nm)put(Math.max(0,AL.indexOf(c)),6);put(0,16);
 const nb=[];for(let i=0;i<bits.length;i+=4)nb.push(parseInt(bits.substr(i,4),2));const c=crc(nb);for(let i=3;i>=0;i--)nb.push(c>>(4*i)&15);return nb}
function unpack(nb){const c=nb.slice(-4).reduce((a,x)=>a*16+x,0),d=nb.slice(0,-4);if(crc(d)!==c)return null;const b=d.map(x=>x.toString(2).padStart(4,'0')).join('');let p=0;const g=n=>{const v=parseInt(b.substr(p,n),2);p+=n;return v};const la=g(23)/8388607*24+12,lo=g(23)/8388607*28+32,k=g(4);let n='';for(let i=0;i<5;i++)n+=AL[g(6)]||' ';return{la,lo,k,n:n.trim()}}
const SYNC=[0,15,3,12,6,9,1,14];
function symbols(o){const d=pack(o),B=[];for(let i=0;i<d.length;i+=7)B.push(enc(d.slice(i,i+7)));const s=[];for(let j=0;j<15;j++)for(const b of B)if(j<b.length)s.push(b[j]);return SYNC.concat(s)}
const NB=pack({la:24,lo:45}).length;
function modulate(o,fs=FS){const s=symbols(o),L=Math.round(SYM*fs/FS),x=new Float32Array((s.length+6)*L);let ph=0;const all=new Array(6).fill(-1).concat(s);all.forEach((v,i)=>{const f=v<0?1450:F0+v*DF;for(let j=0;j<L;j++){ph+=2*Math.PI*f/fs;x[i*L+j]=.8*Math.sin(ph)*(i===0&&j<200?j/200:1)}});return x}
function tones(x,at,out,o){const w=SYM*.8|0,st=at+(SYM-w>>1);for(let k=0;k<N;k++){const c=2*Math.cos(2*Math.PI*(F0+k*DF)/FS);let a=0,b=0;for(let i=0;i<w;i++){const v=(x[st+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/w))+c*a-b;b=a;a=v}out[o+k]=Math.max(0,a*a+b*b-c*a*b)}}
function demod(x){const H=SYM/8|0,n=Math.floor((x.length-SYM)/H);if(n<8*8)return null;const T=new Float32Array(n*N);for(let i=0;i<n;i++){tones(x,i*H,T,i*N);let s=1e-12;for(let k=0;k<N;k++)s+=T[i*N+k];for(let k=0;k<N;k++)T[i*N+k]/=s}
 const nS=8+blocks().reduce((a,b)=>a+b,0),c=[];for(let i=0;i+nS*8<=n+4;i++){let s=0;for(let j=0;j<8;j++)s+=T[(i+j*8)*N+SYNC[j]]||0;c.push([s,i])}c.sort((a,b)=>b[0]-a[0]);
 for(const [s,i] of c.slice(0,24)){if(s<2)break;const r=[];for(let j=8;j<nS;j++){let m=-1,q=0;for(let k=0;k<N;k++){const v=T[(i+j*8)*N+k]||0;if(v>m){m=v;q=k}}r.push(q)}const bl=blocks(),B=bl.map(()=>[]);let p=0;for(let j=0;j<15;j++)for(let z=0;z<bl.length;z++)if(j<bl[z])B[z].push(r[p++]);let d=[];for(const b of B){const q=dec(b);if(!q){d=null;break}d=d.concat(q)}if(d){const u=unpack(d);if(u)return{...u,q:s/8}}}return null}
function blocks(){const o=[];for(let i=0;i<NB;i+=7)o.push(Math.min(7,NB-i)+NP);return o}


  if (typeof module !== 'undefined') { module.exports = { modulate: modulate, demod: demod, FS: FS }; return; }
  if (!window.NV || !window.wBar) return;
  function $(i) { return document.getElementById(i); }
  function gt(k) { try { return localStorage.getItem(k); } catch (e) { return null; } } function st(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(t) { return String(t || '').replace(/[&<>"]/g, ''); }
  function sess(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} }
  var ac = null, mic = null, buf = null, wp = 0, tm = null, last = {}, pop = {}, L5 = FS * 5, lay = null, busy = 0, el = null, nodes = null, ms = '', nm0 = gt('w_nm') || '';
  function me() { return NV.co ? { la: NV.co.latitude, lo: NV.co.longitude } : null; }
  function fr() { try { var a = JSON.parse(gt('w_fr') || '[]'); return Array.isArray(a) ? a.filter(function (f) { return Date.now() - f.t < 24 * 36e5; }) : []; } catch (e) { return []; } }
  function ago(t) { var m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'الحين' : m < 60 ? 'قبل ' + A(m) + ' د' : 'قبل ' + A(Math.round(m / 60)) + ' س'; }
  /* ===== إرسال ===== */
  function wav(x, R) { var a = new ArrayBuffer(44 + x.length * 2), v = new DataView(a); [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']].forEach(function (q) { for (var i = 0; i < 4; i++) v.setUint8(q[0] + i, q[1].charCodeAt(i)); }); v.setUint32(4, 36 + x.length * 2, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); v.setUint32(40, x.length * 2, true); for (var i = 0; i < x.length; i++) v.setInt16(44 + i * 2, x[i] * 32000, true); return new Blob([a], { type: 'audio/wav' }); }
  function send(k) {
    var p = me(); if (busy) return; if (!p) { say('ننتظر موقعك، اطلع بمكان مكشوف'); return; }
    var n = (($('swN') && $('swN').value) || nm0).trim().slice(0, 5); if (!n) { say('اكتب اسمك أول'); $('swN') && $('swN').focus(); return; } nm0 = n; st('w_nm', n);
    busy = 1; ui(); if (window.NVA && NVA.el) { NVA.id++; NVA.el.pause(); } if (!mic) sess('playback');
    var x = modulate({ la: p.la, lo: p.lo, n: n, k: k }, 44100), lead = new Float32Array(x.length + 13230); lead.set(x, 13230);
    var u = URL.createObjectURL(wav(lead, 44100)); el = el || new Audio(); el.src = u; function end(t) { busy = 0; URL.revokeObjectURL(u); if (!mic) sess('auto'); say(t); ui(); }
    el.onended = function () { end('انرسل، أفلت الزر'); }; say('نرسل، خل الجوال جنب المكرفون'); var q = el.play(); if (q && q.catch) q.catch(function () { end('ما اشتغل الصوت، جرب مرة ثانية'); });
  }
  /* ===== سماع ===== */
  function listen() {
    if (mic) return stop(); if (!navigator.mediaDevices) { say('جوالك ما يدعم السماع'); return; }
    sess('play-and-record'); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      mic = s; buf = new Float32Array(L5); wp = 0; var src = ac.createMediaStreamSource(s), lp = ac.createBiquadFilter(), pr = ac.createScriptProcessor(4096, 1, 1), R = ac.sampleRate / FS, ph = 0; lp.type = 'lowpass'; lp.frequency.value = 3400; src.connect(lp); lp.connect(pr); pr.connect(ac.destination); nodes = [src, lp, pr];
      pr.onaudioprocess = function (e) { var x = e.inputBuffer.getChannelData(0), m = 0; for (; ph < x.length - 1; ph += R) { var i = ph | 0, v = x[i] + (x[i + 1] - x[i]) * (ph - i); buf[wp++ % L5] = v; if (Math.abs(v) > m) m = Math.abs(v); } ph = Math.max(0, ph - x.length); var b = $('swV'); if (b) b.style.width = Math.min(100, m * 160) + '%'; e.outputBuffer.getChannelData(0).fill(0); };
      clearInterval(tm); tm = setInterval(function () { if (!mic || busy || wp < FS) return; if (ac.state !== 'running') ac.resume(); var y = new Float32Array(L5), s0 = wp % L5; y.set(buf.subarray(s0), 0); y.set(buf.subarray(0, s0), L5 - s0); var r = demod(y); if (r) got(r); }, 800);
      s.getTracks()[0].onended = stop; say('نسمع، خل الجوال جنب سماعة اللاسلكي'); wake(1); ui();
    }).catch(function () { mic = null; sess('auto'); say('اسمح لوسمي بالمكرفون من إعدادات الجوال، وجرب مرة ثانية'); });
  }
  function stop() { clearInterval(tm); if (mic) mic.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (nodes) { nodes[2].onaudioprocess = null; nodes.forEach(function (n) { n.disconnect(); }); } mic = nodes = null; sess('auto'); wake(0); say(''); ui(); }
  var wl = null; function wake(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { if (mic) wl = w; else w.release(); }).catch(function () {}); else if (wl) { wl.release(); wl = null; } } catch (e) {} }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && mic) { ac && ac.resume(); wake(1); } });
  function got(r) {
    var key = r.n + r.la.toFixed(5) + r.lo.toFixed(5); if (Date.now() - (last[key] || 0) < 7000) return; last[key] = Date.now();
    var a = fr().filter(function (f) { return f.n !== r.n; }); a.unshift({ n: r.n || 'خويك', la: r.la, lo: r.lo, k: r.k, t: Date.now() }); st('w_fr', JSON.stringify(a.slice(0, 20))); draw(); try { navigator.vibrate && navigator.vibrate(200); } catch (e) {}
    /* نفس الشخص يكرر: نحدّث مكانه بالخريطة بدون نافذة */
    if (r.k !== 2 && Date.now() - (pop[r.n] || 0) < 9e4) { say('تحدّث مكان ' + r.n); return; } pop[r.n] = Date.now(); card(a[0]);
  }
  function where(f) { var m = me(); if (!m) return ''; var d = gpsHav(m, f); return d < 30 ? 'جنبك' : 'يبعد عنك ' + nvFmt(d) + ' ' + dname(gpsBrg(m, f)); }
  function card(f) {
    wBar.show(f.k === 2 ? esc(f.n) + ' ضايع ويحتاجك' : 'جاك مكان ' + esc(f.n), '<div class="co"><b style="font-size:20px">' + (where(f) || 'وصل مكانه') + '</b><small dir="ltr">' + f.la.toFixed(5) + ', ' + f.lo.toFixed(5) + '</small></div><button class="big" id="swG">ودّني له</button><button class="big g" id="swL">كل اللي وصلوني</button>');
    $('swG').onclick = function () { go(f); }; $('swL').onclick = function () { sheet(); };
  }
  function go(f) { wBar.shut(); nvTarget(f.la, f.lo, f.n, 'other'); }
  function draw() { if (!NV.map) return; if (!lay) lay = L.layerGroup().addTo(NV.map); lay.clearLayers(); fr().forEach(function (f) { L.marker([f.la, f.lo], { zIndexOffset: 800, icon: L.divIcon({ className: 'nvpl', html: '<span style="margin-top:-26px;background:' + (f.k === 2 ? '#c9362b' : '#2f7d4f') + '"><i>' + (f.k === 2 ? '🆘' : '🙋‍♂️') + '</i>' + esc(f.n) + '</span>', iconSize: null }) }).on('click', function (e) { L.DomEvent.stopPropagation(e); card(f); }).addTo(lay); }); }
  function say(t) { ms = t; var e = $('swM'); if (e) e.textContent = t; }
  function ui() { var a = $('swS'), b = $('swR'), p = $('swP'); if (a) { a.disabled = !!busy; a.textContent = busy ? 'نرسل…' : 'أرسل مكاني'; } if (b) b.textContent = mic ? 'وقّف السماع' : 'اسمع خويي'; if (!p) { p = document.createElement('button'); p.id = 'swP'; p.onclick = function () { sheet(); }; p.style.cssText = 'position:fixed;z-index:3000;left:50%;transform:translateX(-50%);bottom:calc(var(--tab,84px) + var(--swb,190px));border:0;border-radius:22px;background:#2f7d4f;color:#fff;font:800 15px Tajawal,sans-serif;padding:11px 20px 8px;box-shadow:0 4px 16px rgba(0,0,0,.4)'; document.body.appendChild(p); } p.textContent = 'نسمع اللاسلكي'; var w = $('wPan'); if (w) p.style.setProperty('--swb', w.offsetHeight + 14 + 'px'); p.style.display = mic ? 'block' : 'none'; }
  function sheet(q) {
    var F = fr(), sos = q === 2; if (window.wPay && !sos && !wPay.safe()) { wPay.need('darb', function () { sheet(q); }); return; }
    wBar.show(sos ? 'أنا ضايع' : 'صوّت لخويك', '<p>أرسل مكانك من اللاسلكي وبدون نت. اضغط زر الكلام بجهازك وقرّب الجوال من المكرفون</p><input id="swN" maxlength="5" placeholder="اسمك (٥ حروف)" autocomplete="off" value="' + esc(nm0) + '"><button class="big" id="swS">أرسل مكاني</button><button class="big g" id="swR">اسمع خويي</button><div style="height:7px;border-radius:4px;background:rgba(250,243,230,.1);overflow:hidden;margin-top:12px"><i id="swV" style="display:block;height:100%;width:0;background:#7fd48a"></i></div><p id="swM" aria-live="polite" style="min-height:24px;margin:10px 0 4px;color:#f0c07a;font-weight:700"></p>'
      + F.map(function (f, i) { return '<div class="rw"><span class="e">' + (f.k === 2 ? '🆘' : '🙋‍♂️') + '</span><span class="tt"><b>' + esc(f.n) + '</b><small>' + where(f) + ' · ' + ago(f.t) + '</small></span><button class="go" data-i="' + i + '">ودّني</button></div>'; }).join('') + (F.length ? '<button class="big g" id="swC">امسح الأسماء</button>' : '') + '<p style="margin:12px 0 0;font-size:13.5px">أي أحد على نفس القناة وعنده وسمي يعرف مكانك</p>');
    $('swS').onclick = function () { send(sos ? 2 : 1); }; $('swR').onclick = listen; $('swN').onchange = function () { nm0 = this.value.trim().slice(0, 5); st('w_nm', nm0); }; if ($('swC')) $('swC').onclick = function () { st('w_fr', '[]'); draw(); sheet(); };
    Array.prototype.forEach.call(document.querySelectorAll('.nvmd [data-i]'), function (b) { if (b.className === 'go') b.onclick = function () { go(F[+b.dataset.i]); }; }); say(ms); ui();
  }
  window.wSaw = { open: sheet, send: send, got: got, demod: demod };
  function add() {
    var r = document.querySelector('#wPan .r2'); if (!r || !NV.map) return setTimeout(add, 800); if ($('wSw')) return;
    var b = document.createElement('button'); b.id = 'wSw'; b.innerHTML = '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="8" width="10" height="13" rx="2.200"/><path d="M9.500 8V3M10.500 12h3M10.500 15h3"/><path d="M18.500 4.200a4 4 0 0 1 0 4.600"/></svg>صوّت'; b.onclick = function () { sheet(); }; r.insertBefore(b, r.children[2]); r.style.gridTemplateColumns = 'repeat(5,1fr)'; draw();
  }
  add(); window.addEventListener('pagehide', function () { if (mic) stop(); });
})();
