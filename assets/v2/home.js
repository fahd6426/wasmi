(()=>{const IM=new Proxy({},{get:(_,k)=>'/assets/v2/'+k+(k[0]==='h'&&k[1]==='0'?'.jpg':'.webp')});
const $=s=>document.querySelector(s),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const Q=seasonNow(),day=Q.day;$('#sn').textContent=S[Q.cur].n;$('#sp').textContent=`اليوم ${AR(Q.day)} من ${AR(Q.len)}، وباقي على ${S[Q.nx].n} ${AR(Q.left)} ${daysWord(Q.left)}.`;
$('#ticks').innerHTML=Array.from({length:Q.len},(_,i)=>`<i class="${i<day-1?'on':i===day-1?'cur':''}"></i>`).join('');
const cn=navigator.connection||{},still=matchMedia('(prefers-reduced-motion:reduce)').matches||cn.saveData||/2g|3g/.test(cn.effectiveType||'');
const cine=$('#cine'),cst=$('#cst');
/* cr: الجزء المقصوص للجوال، fx: نقطة التركيز، ht: ارتفاع الصورة بالجوال */
const HERO={cr:[.22,.84],fx:.53,ht:.80,pk:.205};
const PH=[{k:'dig',cr:[.33,.80],fx:.555,ht:.84,dy:.5,ar:3000/1380},{k:'mw',cr:[.25,.86],fx:.555,ht:.80,dy:.5},{k:'man',cr:[.42,1],fx:.80,ht:.72,dy:.5},{k:'wsh',cr:[.15,.85],fx:.64,ht:.84,dy:.4},{k:'green',cr:[.42,1],fx:.77,ht:.76,dy:.8},{k:'places',cr:[.28,.95],fx:.60,ht:.82,dy:.3},{k:'rules',cr:[.25,1],fx:.60,ht:.74,dy:.5},{k:'crane',cr:[0,.62],fx:.275,ht:.70,dy:.4},{k:'fire',cr:[0,.8],fx:.425,ht:.96,dy:1,oy:-.36},{k:'gear',cr:[.1,1],fx:.53,ht:.60,dy:.7}];
const st=$('#stage');
st.innerHTML=`<div class="sc"><div class="in"><div class="bx l0"><img alt=""></div><div id="mark" aria-hidden="true">وسمي</div><div class="bx l1"><img alt=""></div><div id="haze"></div><div class="bx l2"><img alt=""></div><canvas id="dust"></canvas></div><div class="sh"></div><div class="dk"></div></div>`+
 PH.map(p=>`<div class="sc top ${p.k==='fire'?'kf':''}"><div class="in"><div class="bx"><img alt="">${p.k==='fire'?'<div id="glow"></div>':p.k==='dig'?'<div id="night"></div><div id="lens"><img alt=""></div><div id="ring"></div>':''}</div></div><div class="sh ${p.k==='gear'?'gr':p.k==='green'||p.k==='man'?'lf':''}"></div><div class="dk"></div></div>`).join('');
const sc=[...document.querySelectorAll('.sc')],inn=sc.map(s=>s.querySelector('.in')),dk=sc.map(s=>s.querySelector('.dk')),tx=[...document.querySelectorAll('.tx')],L=['.l0','.l1','.l2'].map($),bx=sc.slice(1).map(s=>s.querySelector('.bx')),mark=$('#mark'),haze=$('#haze'),dc=$('#dust'),dg=dc.getContext('2d');
let dig;const N=11,edge=[0,.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5,9.5];let W,H,P,hero,goal=0,t=0,intro=still?1:0,var_='';
cine.style.height=100+(N-1)*105+'vh';
const lay=o=>{const c=P?o.cr:[0,1],A=o.ar||1.5,r=(c[1]-c[0])*A;let h=P?Math.max(H*o.ht,W/r):Math.max(H*(o.pk?.8:1),W/A)*(o.dz||1);const full=h*A;let x=P?W/2-full*o.fx:o.dz?0:(W-full)/2;x=cl(x,W-full*c[1],-full*c[0]);
 return{x:x+full*c[0],y:o.pk?(P?H-h:H*.2):(P?H*(o.oy||0):(H-h)*o.dy),w:full*(c[1]-c[0]),h}};
const got=new Set(),need=t=>PH.forEach((p,i)=>{if(got.has(i)||t<edge[i+1]-1.25)return;got.add(i);const m=bx[i].firstChild;m.decoding='async';m.src=IM[p.k+'_'+var_];if(p.k==='dig')$('#lens img').src=IM.macro});
const put=(e,b)=>Object.assign(e.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
const size=()=>{W=cst.clientWidth;H=cst.clientHeight;P=W<H;hero=lay(HERO);const b=hero;put(L[0],{x:b.x,y:b.y-b.h*.6,w:b.w,h:b.h*1.2});put(L[1],b);put(L[2],b);
 for(const e of[L[1],L[2]])e.style.transformOrigin=`${W/2-b.x}px ${H-b.y}px`;
 haze.style.top=b.y+b.h*.50+'px';PH.forEach((p,i)=>put(bx[i],lay(p)));dig=lay(PH[0]);
 const c=P?PH[8].cr:[0,1],g=$('#glow'),w=.46*(P?1:.66);g.style.width=w*100+'%';g.style.height=w*(c[1]-c[0])*150+'%';g.style.left=((.475-c[0])/(c[1]-c[0])-w/2)*100+'%';g.style.top=(.905-w*(c[1]-c[0])*.75)*100+'%';
 const d=Math.min(devicePixelRatio||1,2);dc.width=W*d;dc.height=H*d;dg.setTransform(d,0,0,d,0,0);
 const v=P?'p':'d';if(v!==var_){var_=v;['h0','h1','h2'].forEach((k,i)=>L[i].firstChild.src=IM[k+'_'+v]);got.clear();need(goal)}};
/* رمل ناعم يطير مع الهوا */
const G=Array.from({length:P||innerWidth<700?46:90},()=>({x:Math.random(),y:.42+Math.random()*.5,s:.35+Math.random()*1.1,v:.02+Math.random()*.06,p:Math.random()*6}));
function dust(tm){dg.clearRect(0,0,W,H);for(const g of G){const x=((g.x+tm*g.v)%1.1-.05)*W,y=(g.y+Math.sin(tm*.8+g.p)*.012)*H;dg.globalAlpha=.16+.3*Math.abs(Math.sin(tm*.6+g.p));dg.fillStyle='#ffe7bf';dg.beginPath();dg.ellipse(x,y,g.s*2.2,g.s*.7,-.08,0,7);dg.fill()}}
function draw(t,tm){need(Math.max(t,goal));
 const op=edge.map((e,i)=>i?ss(e-.34,e+.34,t):1);
 sc.forEach((s,i)=>{const nx=i<N-1?op[i+1]:0,on=op[i]>0&&nx<1;s.style.visibility=on?'visible':'hidden';if(!on)return;
  s.style.transform=`translate3d(0,${(1-op[i])*100}%,0)`;inn[i].style.transform=`translate3d(0,${-(1-op[i])*62-nx*0+nx*14}%,0)`;dk[i].style.opacity=nx*.6;
  if(i){const q=t-edge[i];bx[i-1].style.transform=`scale(${(1.13-.10*cl(q+.4,0,1.5)/1.5+Math.sin(tm*.18+i)*.006).toFixed(4)})`}});
 if(op[1]<1){const a=t*1.7+(1-ss(0,1,intro))*-.35,sw=Math.sin(tm*.32),z=Math.max(a,-.35);
  L[0].style.transform=`scale(${1.03+z*.02})`;
  L[1].style.transform=`translate3d(${sw*2.5}px,0,0) scale(${1.03+z*.10})`;
  L[2].style.transform=`translate3d(${sw*7}px,0,0) scale(${1.05+z*.24})`;
  haze.style.transform=`translate3d(${Math.sin(tm*.12)*9}%,${-t*26}px,0)`;haze.style.opacity=.75+.25*Math.sin(tm*.4);
  const fs=W*(P?.40:.19),k=1.03+t*.10,crest=H-(H-hero.y-hero.h*HERO.pk)*k;
  mark.style.transform=`translate3d(0,${hero.y+hero.h*HERO.pk-fs*(P?1.08:.97)+(1-ss(0,1,intro))*fs*.9+t*fs*1.7}px,0)`;if(!still)dust(tm)}
 if(op[1]>0&&op[2]<1){const b=dig,R=P?W*.285:H*.235,f=.5+.5*Math.cos(tm*.52-1.05),am=1-f*f*(3-2*f),dx=Math.sin(tm*.9)*am,dy=Math.cos(tm*.7)*am,cx=(P?W*.5:W*.36)-b.x+dx*W*(P?.19:.17),cy=H*(P?.44:.56)-b.y+dy*H*(P?.05:.10);
  const l=$('#lens'),g=$('#ring');l.style.width=l.style.height=g.style.width=g.style.height=2*R+'px';l.style.transform=g.style.transform=`translate3d(${cx-R}px,${cy-R}px,0)`;
  $('#lens img').style.transform=`translate3d(${R-1.9*R-dx*R*.85}px,${R-1.9*R-dy*R*.75}px,0)`}
 $('#glow').style.opacity=.42+.2*Math.sin(tm*9)*Math.sin(tm*5.7)+.12*Math.sin(tm*2.3);
 {const h=$('#hint'),o=ss(.5,1,intro)*(1-ss(.04,.2,t));h.style.opacity=o;h.style.visibility=o>.01?'visible':'hidden'}
 tx.forEach((e,i)=>{const d=i-t,o=(i||intro>.35?1:0)*(1-ss(.17,.40,Math.abs(d)));e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.style.transform=`translate3d(0,${d*130}px,0)`})}
const hint=$('#hint');hint.onclick=()=>scrollTo({top:span()/(N-1),behavior:still?'auto':'smooth'});
let seen=true;const span=()=>Math.max(1,cine.offsetHeight-H),read=()=>{const y=-cine.getBoundingClientRect().top;seen=y<span()+H;goal=cl(y/span())*(N-1)};
addEventListener('scroll',read,{passive:true});let ow=innerWidth;
addEventListener('resize',()=>{if(innerWidth===ow&&Math.abs(cst.clientHeight-H)<4)return;ow=innerWidth;size();read()});
size();read();t=goal;
Promise.all(L.map(e=>e.firstChild.decode().catch(()=>{})).concat(document.fonts.load('700 40px "Reem Kufi"','وسمي'))).then(()=>{let p=0,c=0;
 window.__shot=(q,tm=2)=>{window.__stop=1;goal=q;intro=1;draw(q,tm)};
 const loop=ms=>{if(window.__stop)return;requestAnimationFrame(loop);const dt=Math.min(.05,(ms-p)/1e3||0);p=ms;if(!seen)return;c+=still?0:dt;intro=Math.min(1,intro+dt/2);t=still?goal:t+(goal-t)*(1-Math.exp(-dt*6));draw(t,c)};requestAnimationFrame(loop)});
})();
