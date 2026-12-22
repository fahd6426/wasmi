# يركّب التصميم الجديد (assets/v2) على صفحات الموقع الداخلية بدون ما يغيّر العنوان أو الوصف أو الكلام.
# آمن ينعاد: أي صفحة عليها التصميم يتخطاها. شغّله بعد أي أداة تبني صفحات (build_green / build_garmin ...).
# الصفحة الأولى index.html تنعدل باليد. التصميم القديم كامل محفوظ بالفرع old-design-2026-12-22
import re,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
V='20261222'
KIND={'places.html':'places','rules.html':'rules','birds.html':'crane','seasons.html':'mw','store.html':'gear','camera.html':'dig','about.html':'man','privacy.html':'man'}
SEA=dict(wasm='green',murabbaniya='mw',shabt='rules',aqarib='green',hamimain='green',thiraain='green',thurayya='places',tuwaibi='places',jawza='places',mirzam='places',kulaibain='places',suhail='mw')
# صور أماكن حقيقية بس. اللي ماله صورة موثوقة يطلع بدون صورة
PLACE={'nafud':'dig'}
TOOL={'green.html':('green','وسمت أرضك؟','شيك على نسبة الربيع حولك، وشف أقرب الأماكن اللي ربّعت.'),'kashta.html':('fire','نسّق كشتتكم','افتح كشتة، وأرسل الرابط للقروب، وكل واحد يختار وش بيجيب.')}
link=lambda n:f'<link rel="stylesheet" href="/assets/v2/{n}.css?v={V}">'
JS=f'<script defer src="/assets/v2/page.js?v={V}"></script>'
def hero(k,t,l,alt=''):
    if not k:im='';c='nopic'
    elif k[0]=='@':im=f'<img src="{k[1:]}" alt="{alt}" fetchpriority="high">';c='bird'
    else:im=f'<picture><source media="(max-aspect-ratio:1/1)" srcset="/assets/v2/h_{k}_p.webp"><img src="/assets/v2/h_{k}_d.webp" alt="" fetchpriority="high"></picture>';c='k-'+k
    return f'<header id="ph" class="{c}">{im}<div id="pt"><h1>{t}</h1>{f"<p>{l}</p>" if l else ""}</div></header>'
def bk(up):return f'<a id="bk" href="{up}">› رجوع</a>'
def head(h,css):
    h=h.replace('Tajawal:wght@400;500;700&','Tajawal:wght@400;500;700;800&')
    if 'theme-color' in h:h=re.sub(r'(name="theme-color" content=")[^"]*',r'\1#150b06',h)
    else:h=h.replace('</title>','</title>\n<meta name="theme-color" content="#150b06">',1)
    return h.replace('</head>',''.join(map(link,css))+JS+'\n</head>',1)
def inner(f):
    h=open(R+f,encoding='utf-8').read()
    if '/assets/v2/' in h:return 0
    a=h.index('<nav class="nav">');m0=h.index('<main');m1=h.index('</main>')
    b=h[h.index('>',m0)+1:m1];tail=h[m1+7:]
    up='/'+f.split('/')[0]+'.html' if '/' in f else '/'
    b=re.sub(r'<div class="crumb">.*?</div>','',b,count=1,flags=re.S);b=re.sub(r'<p[^>]*><a href="/seasons\.html"[^>]*>‹ تقويم المواسم</a></p>','',b)
    m=re.search(r'<h1[^>]*>(.*?)</h1>',b,re.S);t=m[1];b=b[:m.start()]+b[m.end():];lead=''
    if f=='camera.html':
        b=re.sub(r'<svg.*?</svg>','',b,count=1,flags=re.S);b=b.replace('<div><span class="tag">قريباً</span></div>','')
        lead=re.search(r'<p>(جوالك.*?)</p>',b,re.S)[1];b=re.sub(r'<p>جوالك.*?</p>','',b,count=1,flags=re.S)
    else:
        m2=re.match(r'\s*<p style="color:var\(--muted\)[^"]*">(.*?)</p>',b[m.start():],re.S)
        if m2:lead=m2[1];b=b[:m.start()]+b[m.start()+m2.end():]
    k=KIND.get(f);s=f.split('/')[-1][:-5];alt=''
    if f.startswith('seasons/'):k=SEA[s]
    if f.startswith('places/'):k=PLACE.get(s)
    if f.startswith('birds/'):
        x=re.search(r'<div class="hero"><img src="([^"]+)"([^>]*)></div>',b)
        if x:
            k='@'+x[1];z=re.search(r'alt="([^"]*)"',x[2]);alt=z[1] if z else '';b=b.replace(x[0],'')
        elif s!='rahw' and os.path.exists(R+f'assets/birds/{s}.jpg'):k=f'@/assets/birds/{s}.jpg'
        else:k='crane'
    # الأقسام المكررة تحت كل صفحة والفوتر ينشالون، والسكربتات تبقى
    tail=re.sub(r'<section class="wrap xtra">.*?</section>','',tail,flags=re.S);tail=re.sub(r'<footer.*?</footer>','',tail,flags=re.S)
    tail=re.sub(r"<script>document\.getElementById\('yr'\).*?</script>",'',tail)
    assert 'getElementById(\'yr\')' not in tail,f
    b=re.sub(r"document\.getElementById\('yr'\)\.textContent=[^;<]*;?",'',b)
    o=head(h[:a],['page','hero'])+'\n'.join([bk(up),hero(k,t,lead,alt),'<main class="wr">'+b.strip(),'</main>'])+tail
    open(R+f,'w',encoding='utf-8').write(re.sub(r'\n{3,}','\n\n',o));return 1
def tool(f):
    h=open(R+f,encoding='utf-8').read()
    if '/assets/v2/' in h:return 0
    if f=='garmin.html':h=h.replace('</head>',link('tool')+'\n</head>',1)
    else:
        k,t,l=TOOL[f];h=head(h,['hero','tool',f[:-5]]);h=re.sub(r'<header class="gtop">.*?</header>\n?','',h,flags=re.S)
        h=re.sub(r'<body([^>]*)>',lambda m:m[0]+'\n'+bk('/')+'\n'+hero(k,t,l),h,count=1)
    open(R+f,'w',encoding='utf-8').write(h);return 1
MENU=[('/','الرئيسية'),('/camera.html','كاشف الفقع'),('/seasons.html','تقويم المواسم'),('/garmin.html','قارمن وسمي'),('/green.html','وسمت أرضك؟'),('/places.html','أماكن البر'),('/rules.html','أنظمة البر'),('/birds.html','الطيور المهاجرة'),('/kashta.html','نسّق كشتتكم'),('/store.html','مستلزمات البر')]
def menu(f):
    # زر الأقسام: على كل الصفحات ما عدا القارمن
    h=open(R+f,encoding='utf-8').read()
    if 'id="mn"' in h:return 0
    me='/' if f=='index.html' else '/'+f
    a=''.join(f'<a href="{u}"'+(' aria-current="page"' if u==me else '')+f'>{t}</a>' for u,t in MENU)
    n=f'<details id="mn"><summary><i></i><span class="op">الأقسام</span><span class="cl">إغلاق ✕</span></summary><nav aria-label="الأقسام"><div><div class="g">{a}</div><div class="sm"><a href="/about.html">من نحن</a><a href="/about.html#contact">تواصل معنا</a><a href="/privacy.html">سياسة الخصوصية</a></div></div></nav></details>'
    h=h.replace('</head>',link('menu')+f'<script defer src="/assets/v2/menu.js?v={V}"></script>\n</head>',1)
    h=re.sub(r'<body[^>]*>',lambda m:m[0]+'\n'+n,h,count=1)
    open(R+f,'w',encoding='utf-8').write(h);return 1
if __name__=='__main__':
    L=list(KIND)+sorted(os.path.relpath(x,R) for d in('birds','places','seasons') for x in glob.glob(R+d+'/*.html'))
    print('صفحات:',sum(map(inner,L)),'من',len(L),'| أدوات:',sum(map(tool,('garmin.html','green.html','kashta.html'))))
    print('زر الأقسام:',sum(map(menu,L+['index.html','green.html','kashta.html'])))
