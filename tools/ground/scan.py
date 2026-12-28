import sys,os,json,time,collections,concurrent.futures as cf,numpy as np,datetime as dt
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MULTIRANGE='YES',GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES',VSI_CACHE='TRUE',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',GDAL_CACHEMAX='256')
import urllib.request,rasterio
from rasterio.enums import Resampling as RS
from rasterio.warp import reproject
from rasterio.transform import from_origin
from scipy import ndimage as nd
from cfg import *
N=1830
def q(bb,d,cc):
    r=[];body={'collections':['sentinel-2-l2a'],'bbox':bb,'datetime':d,'limit':200,'query':{'eo:cloud_cover':{'lt':cc}}};u='https://earth-search.aws.element84.com/v1/search'
    while body:
        for k in range(4):
            try:j=json.load(urllib.request.urlopen(urllib.request.Request(u,json.dumps(body).encode(),{'Content-Type':'application/json'}),timeout=60));break
            except Exception as e:time.sleep(3)
        r+=j['features'];n=[l for l in j.get('links',[]) if l['rel']=='next'];body=n[0].get('body') if n and len(j['features']) else None
    return r
def items(d,cc):
    u={}
    bb=[[lo,la,lo+4,la+4] for lo in range(34,56,4) for la in range(16,33,4)]
    with cf.ThreadPoolExecutor(6) as ex:
        for r in ex.map(lambda b:q(b,d,cc),bb):
            for x in r:u[x['id']]=x
    t=collections.defaultdict(list)
    for x in u.values():
        if hit(x['bbox']):t[x['id'].split('_')[1]].append(x)
    return t
def rd(x,n,rs=RS.average):
    for k in range(4):
        try:
            with rasterio.open(x['assets'][n]['href']) as r:return r.read(1,out_shape=(N,N),resampling=rs),r.crs,r.transform*r.transform.scale(r.width/N,r.height/N)
        except Exception as e:err=e;time.sleep(1.5)
    raise err
def scene(x,bands):
    s,crs,T=rd(x,'scl',RS.nearest);o={n:rd(x,n)[0].astype('f4') for n in bands};ok=~np.isin(s,[0,1,8,9,10,11])&(o[bands[0]]>0);return o,ok,s==3,crs,T
BN=['green','red','nir','swir16']
def comp(L,bands,mx,need):
    out=None
    for i,x in enumerate(L[:mx]):
        o,ok,sh,crs,T=scene(x,bands)
        ok&=~nd.binary_dilation(np.isin(0,1)|~ok&(o[bands[0]]>0),iterations=2) if (~ok&(o[bands[0]]>0)).any() else True
        if out is None:out={n:np.zeros((N,N),'f4') for n in bands};got=np.zeros((N,N),bool);date=np.zeros((N,N),'u2');C,TT=crs,T
        f=ok&~got
        for n in bands:out[n][f]=o[n][f]
        got|=f;date[f]=(dt.date.fromisoformat(x['properties']['datetime'][:10])-dt.date(2026,1,1)).days
        if got.mean()>need:break
    return out,got,date,C,TT
def one(a):
    t,win,base=a
    try:
        win=sorted(win,key=lambda x:x['properties']['datetime'],reverse=True);base=sorted(base,key=lambda x:(x['properties'].get('s2:nodata_pixel_percentage',0)>30,x['properties']['eo:cloud_cover']+x['properties'].get('s2:nodata_pixel_percentage',0)*.3))
        b,g1,d1,crs,T=comp(win,BN,4,.985);a0,g0,_,_,_=comp(base,BN+['blue'],2,.97)
        nx=lambda d:((d['green']-d['swir16'])/(d['green']+d['swir16']+1),(d['nir']-d['red'])/(d['nir']+d['red']+1))
        m0,v0=nx(a0);m,v=nx(b);f=lambda x:nd.gaussian_filter(x,.6)
        ok=g1&g0
        water=(((m>.1)&(v<.15))|((f(b['swir16'])<1300)&(f(b['green'])<1100)&(m>-.05)))&g1
        ratio=f(b['swir16'])/np.maximum(f(a0['swir16']),1)
        wet=((f(m)>-.2)|((ratio<.78)&(a0['swir16']>2600)&(f(m)-f(m0)>.02)))&(v<.17)&(v0<.17)&~water&ok
        def big(z,k):
            l,c=nd.label(z);s=np.bincount(l.ravel());s[0]=0;return s[l]>=k
        water=big(water,2);wet=big(nd.binary_opening(wet),7)
        r0,bl,sw=a0['red'],a0['blue'],a0['swir16'];mu=nd.uniform_filter(r0,5);sd=np.sqrt(np.maximum(nd.uniform_filter(r0*r0,5)-mu*mu,0))
        sand=np.where((v0<.16)&(r0>1800)&(sw>3500)&g0,np.clip((r0-bl)/(r0+bl+1)*160,1,99)+np.where(sd/np.maximum(mu,1)<.09,100,0),0).astype('u1')
        cl=np.where(water,2,np.where(wet,1,0)).astype('u1')+1;cl[~g1]=0
        from rasterio.warp import transform_bounds
        w,s,e,n=transform_bounds(crs,'EPSG:4326',T.c,T.f+T.e*N,T.c+T.a*N,T.f);x0=max(0,int((w-LO0)/D)-1);y0=max(0,int((LA1-n)/D)-1);x1=min(W,int((e-LO0)/D)+2);y1=min(H,int((LA1-s)/D)+2)
        if x1<=x0 or y1<=y0:return t,None
        tr=from_origin(LO0+x0*D,LA1-y0*D,D,D);R=[]
        for src in(cl,sand,d1):
            z=np.zeros((y1-y0,x1-x0),src.dtype);reproject(src,z,src_transform=T,src_crs=crs,dst_transform=tr,dst_crs='EPSG:4326',resampling=RS.nearest,src_nodata=0,dst_nodata=0);R.append(z)
        return t,(x0,y0,R)
    except Exception as e:return t,repr(e)[:200]
if __name__=='__main__':
    end=dt.date.today();w=items(f'{end-dt.timedelta(17)}T00:00:00Z/{end}T23:59:59Z',60);b=items('2026-08-05T00:00:00Z/2026-09-25T00:00:00Z',8)
    T=sorted(set(w)&set(b));print('tiles',len(w),len(b),len(T),'missing',sorted(set(w)^set(b))[:20],flush=True)
    if len(sys.argv)>1:T=[t for t in T if t in sys.argv[1].split(',')]
    M=[np.memmap(n,dt_,'w+',shape=(H,W)) for n,dt_ in(('cl.dat','u1'),('sand.dat','u1'),('date.dat','u2'))]
    t0=time.time();bad=[]
    with cf.ThreadPoolExecutor(int(os.environ.get('TH','8'))) as ex:
        for i,(t,r) in enumerate(ex.map(one,[(t,w[t],b[t]) for t in T])):
            if r is None or isinstance(r,str):bad.append((t,r));continue
            x0,y0,R=r;h,ww=R[0].shape;d=M[2][y0:y0+h,x0:x0+ww];f=(R[0]>0)&(R[2]>=d)
            for k in(0,1,2):z=M[k][y0:y0+h,x0:x0+ww];z[f if k!=1 else R[1]>0]=R[k][f if k!=1 else R[1]>0]
            if i%10==0:print(i,t,round(time.time()-t0),'s',flush=True)
    print('bad',bad);[m.flush() for m in M]
