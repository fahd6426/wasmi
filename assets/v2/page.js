(()=>{const $=s=>document.querySelector(s),ph=$('#ph'),bk=$('#bk'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* رجوع: لو جاي من وسمي يرجع لنفس مكانه، ولو جاي من قوقل يروح للقسم */
bk&&bk.addEventListener('click',e=>{let same=false;try{same=document.referrer&&new URL(document.referrer).origin===location.origin&&new URL(document.referrer).pathname!==location.pathname}catch(x){}if(same&&history.length>1){e.preventDefault();history.back()}});
const im=ph&&ph.querySelector('img');
if(im&&!still)addEventListener('scroll',()=>{if(scrollY<innerHeight)im.style.transform=`translate3d(0,${scrollY*.28}px,0)`},{passive:true});
if(!still&&'IntersectionObserver'in window){const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ob.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.wr .bk,.wr .pk,.wr .s,.wr .blk,.wr .rs,.wr .facts,.wr .tc,.wr>.prose,.wr>.warn,.wr .pn').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('rv');ob.observe(e)}})}
if(location.pathname.startsWith('/camera')&&ph){const l=document.createElement('div');l.className='hl';l.innerHTML='<img alt="" src="/assets/v2/macro.webp">';ph.appendChild(l);let W,H,R,cx,x,y,hold=0,t0=performance.now();const m=l.firstChild;
 const size=()=>{W=ph.clientWidth;H=ph.clientHeight;R=Math.min(W*.27,H*.24);l.style.width=l.style.height=2*R+'px';cx=W>H?W*.27:W*.5;x=cx;y=H*.4};size();addEventListener('resize',()=>{if(ph.clientWidth!==W)size()});
 const put=()=>{const c=v=>Math.max(-1,Math.min(1,v)),dx=c((x-cx)/(W*.3)),dy=c((y-H*.4)/(H*.2));l.style.transform=`translate3d(${x-R}px,${y-R}px,0)`;m.style.transform=`translate3d(${R-1.9*R-dx*R*.8}px,${R-1.9*R-dy*R*.8}px,0)`};
 l.onpointerdown=e=>{hold=1;l.setPointerCapture(e.pointerId)};l.onpointermove=e=>{if(hold!==1)return;const b=ph.getBoundingClientRect();x=Math.max(R*.5,Math.min(W-R*.5,e.clientX-b.left));y=Math.max(R*.8,Math.min(H*.72,e.clientY-b.top));put()};l.onpointerup=l.onpointercancel=()=>hold=2;
 const go=n=>{if(!hold&&!still){const t=(n-t0)/1e3;x=cx+Math.sin(t*.8)*Math.min(W*.17,150);y=H*.4+Math.sin(t*1.1)*H*.06}put();if(!still)requestAnimationFrame(go)};go(t0)}
})();
