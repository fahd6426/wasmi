(()=>{const m=document.getElementById('mn');if(!m)return;const h=document.documentElement,s=m.querySelector('summary');
m.addEventListener('toggle',()=>{h.style.overflow=m.open?'hidden':''});
addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){m.open=false;s.focus()}});
m.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.pathname===location.pathname)m.open=false});
addEventListener('pagehide',()=>{m.open=false;h.style.overflow=''})})();
