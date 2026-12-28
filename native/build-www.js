// ينسخ ملفات موقع وسمي داخل www (يشتغل بدون نت) ويضيف جسر الجوال لكل صفحة
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'www');
const SKIP = new Set(['native', '.git', '.github', 'tools', 'README.md', 'CNAME', 'node_modules']);
fs.rmSync(OUT, { recursive: true, force: true });
function copy(s, d) {
  const st = fs.statSync(s);
  if (st.isDirectory()) { fs.mkdirSync(d, { recursive: true }); for (const f of fs.readdirSync(s)) if (!SKIP.has(f) && !/^\d+_\d+\.pmtiles$/.test(f)) copy(path.join(s, f), path.join(d, f)); }
  else fs.copyFileSync(s, d);
}
copy(SRC, OUT);
fs.copyFileSync(path.join(__dirname, 'native-bridge.js'), path.join(OUT, 'native-bridge.js'));
// تصميم التطبيق المختصر: صفحات التطبيق تحل مكان صفحات الموقع
(function over(s, d) { for (const f of fs.readdirSync(s)) { const a = path.join(s, f), b = path.join(d, f); if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); over(a, b); } else fs.copyFileSync(a, b); } })(path.join(__dirname, 'app'), OUT);
let n = 0;
(function inject(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) inject(p);
    else if (f.endsWith('.html')) {
      let h = fs.readFileSync(p, 'utf8');
      if (!h.includes('native-bridge.js')) { h = h.replace(/<head([^>]*)>/i, '<head$1><script src="/native-bridge.js"></script>'); h = h.replace(/<\/head>/i, '<link rel="stylesheet" href="/app/app.css">' + (f === 'garmin.html' ? '<link rel="stylesheet" href="/app/garmin.css">' : '') + '</head>'); { const i = h.lastIndexOf('</body>'), x = '<script src="/app/app.js"></script>' + (f === 'garmin.html' ? '<script src="/route/wroute.js"></script><script src="/route/sense.js"></script><script src="/app/garmin.js" defer></script><script src="/app/guard.js" defer></script><script src="/app/sawwit.js" defer></script><script src="/route/fflate.js"></script><script src="/app/ground.js" defer></script><script src="/app/hazard.js" defer></script>' : ''); h = i < 0 ? h + x : h.slice(0, i) + x + h.slice(i); } h = h.replace(/(<meta name="viewport" content="[^"]*)(")/i, (m, a, q) => a.includes('viewport-fit') ? m : a + ', viewport-fit=cover' + q); h = h.replace(/https:\/\/fonts\.googleapis\.com\/css2\?([^"']+)/g, (m, q) => { const f = [...q.matchAll(/family=([^:&]+)/g)].map(x => x[1]); return f.every(x => x === 'Tajawal' || x === 'Reem+Kufi') ? '/assets/ml/fonts.css' : m; }); fs.writeFileSync(p, h); n++; }
    }
  }
})(OUT);
// وضع الجولة (للتصوير الآلي بالمحاكي بس): ينقّل بين الصفحات لحاله
if (process.env.TOUR === '1') {
  const T = '<script>window.__TOUR=1;(function(){var s=sessionStorage,st=+(s.getItem("tour")||0),seq=["/garmin.html","/green.html","/seasons.html","/places.html","/garmin.html#to=26.6125,42.1975&n="+encodeURIComponent("بقعة الربيع")];if(location.pathname.indexOf("green")>=0)setTimeout(function(){try{greenLoc()}catch(e){}},2500);if(st<seq.length)setTimeout(function(){s.setItem("tour",st+1);location.href=seq[st]},st?14000:24000)})()</script>';
  for (const f of ['index.html', 'garmin.html', 'green.html', 'seasons.html', 'places.html']) { const p = path.join(OUT, f); if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/<head([^>]*)>/i, '<head$1>' + T)); }
  console.log('وضع الجولة شغال');
}
console.log('www جاهز، الصفحات:', n);
