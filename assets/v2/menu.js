(()=>{const m=document.getElementById('mn');if(!m)return;const h=document.documentElement,s=m.querySelector('summary');
m.addEventListener('toggle',()=>{h.style.overflow=m.open?'hidden':''});
addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){m.open=false;s.focus()}});
m.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.pathname===location.pathname)m.open=false});
addEventListener('pagehide',()=>{m.open=false;h.style.overflow=''})})();
/* شريط «حمّل التطبيق» فوق كل صفحات الموقع (مو داخل التطبيق)، وإذا قفله ما يرجع بنفس الزيارة */
(()=>{if(window.Capacitor)return;const U='https://apps.apple.com/sa/app/id6842235743',ip=/iPhone|iPod/.test(navigator.userAgent);
let off=0;try{off=sessionStorage.getItem('ab')==='0'}catch(e){}
if(!off){const b=document.createElement('div');b.id='ab';b.setAttribute('role','complementary');b.setAttribute('aria-label','تطبيق وسمي');
b.innerHTML='<img src="/assets/logo/wasmi-app-icon.png" alt="" width="40" height="40"><div><b>تطبيق وسمي</b><small>على الآيفون</small></div><a href="'+U+'">حمّل التطبيق</a><button type="button" aria-label="إغلاق">✕</button>';
document.body.prepend(b);const r=document.documentElement;r.classList.add('hab');b.lastChild.onclick=()=>{b.remove();r.classList.remove('hab');try{sessionStorage.setItem('ab','0')}catch(e){}}}
/* من الآيفون: كاشف الفقع ووسمت أرضك يفتحون التطبيق بالمتجر على طول */
if(ip)addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a&&a.origin===location.origin&&/^\/(camera|green)\.html$/.test(a.pathname)){e.preventDefault();location.href=U}},true)})();
