# صورة قمر صناعي خاصة بوسمي تشتغل بدون نت: سنتينل-٢ الخام (٢٠ متر)، وجه الشتا عشان يبان الطعس والشعيب
import sys,os,json,time,math,threading,collections,concurrent.futures as cf,urllib.request,numpy as np,cv2
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MULTIRANGE='YES',GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES',VSI_CACHE='TRUE',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',GDAL_CACHEMAX='256')
import rasterio
from rasterio.enums import Resampling as RS
from rasterio.warp import transform as TR
from cfg import *
A0,A1=os.environ.get('FROM','2026-10-15'),os.environ.get('TO','2026-12-28');Q=int(os.environ.get('Q','28'));TMP=os.environ.get('TMP_','tmp');OUT='sat';BN=('red','green','blue')
os.makedirs(TMP,exist_ok=True);os.makedirs(OUT,exist_ok=True)
def q(bb,d,cc):
    r=[];b={'collections':['sentinel-2-l2a'],'bbox':bb,'datetime':d,'limit':150,'query':{'eo:cloud_cover':{'lt':cc}}}
    while b:
        for k in range(6):
            try:j=json.load(urllib.request.urlopen(urllib.request.Request('https://earth-search.aws.element84.com/v1/search',json.dumps(b).encode(),{'Content-Type':'application/json'}),timeout=60));break
            except Exception as e:time.sleep(3+k*3)
        else:raise RuntimeError('search')
        r+=j['features'];n=[l for l in j.get('links',[]) if l['rel']=='next'];b=n[0].get('body') if n and j['features'] else None
    return r
def items(d,cc,bb):
    u={}
    with cf.ThreadPoolExecutor(5) as ex:
        for r in ex.map(lambda b:q(b,d,cc),bb):u.update({x['id']:x for x in r})
    t=collections.defaultdict(list)
    for x in u.values():
        if hit(x['bbox']):t[x['id'].split('_')[1]].append(x)
    return t
nod=lambda x:x['properties'].get('s2:nodata_pixel_percentage',0)
def order(L):   # أول وحدة: كاملة وصافية، بعدها أصفى صورة من كل مسار للقمر، والباقي تعبّي النواقص
    import datetime as dt
    ob=lambda x:dt.date.fromisoformat(x['properties']['datetime'][:10]).toordinal()%5
    L=sorted(L,key=lambda x:x['properties']['eo:cloud_cover']*3+nod(x));o=[L[0]];r=sorted(L[1:],key=lambda x:x['properties']['eo:cloud_cover']*3+nod(x)*.3);s={ob(L[0])};a=[]
    for x in r:
        if ob(x) not in s:s.add(ob(x));a.append(x)
    return (o+a+[x for x in r if x not in a])[:9]
def rd(x,n,N,rs=RS.average):
    for k in range(5):
        try:
            with rasterio.open(x['assets'][n]['href']) as r:return r.read(1,out_shape=(N,N),resampling=rs),r.crs,r.transform*r.transform.scale(r.width/N,r.height/N)
        except Exception as e:er=e;time.sleep(1.5+k)
    raise er
def comp(L,N):
    out=None
    for x in L:
        a,crs,T=rd(x,'red',N)
        if out is None:out=np.zeros((3,N,N),'u2');got=np.zeros((N,N),bool);C,TT=crs,T
        ok=a>0;cc=x['properties']['eo:cloud_cover']
        if cc>.4:
            s,_,_=rd(x,'scl',N,RS.nearest);bad=np.isin(s,[3,8,9,10]).astype('u1');bad=cv2.morphologyEx(bad,cv2.MORPH_OPEN,np.ones((3,3),'u1'))if N>1000 else bad;r=max(1,N//900);ok&=cv2.dilate(bad,np.ones((2*r+1,)*2,'u1'))==0
        f=ok&~got
        if f.mean()<.002:continue
        B=[a]+[rd(x,n,N)[0] for n in BN[1:]];ov=ok&got
        for i in range(3):
            b=B[i];g=1
            if ov.sum()>.01*N*N:
                k=(N//200) or 1;z=ov[::k,::k];w=(out[0][::k,::k]>1200)&z;g=np.median(out[i][::k,::k][w].astype('f4')/np.maximum(b[::k,::k][w],1)) if w.sum()>60 else 1;g=min(1.33,max(.75,float(g)))
            out[i][f]=np.minimum(b[f]*np.float32(g),65000)
        got|=f
        if got.mean()>.9985:break
    return out,got,C,TT
def tone(A):
    r=np.clip(A/10000,0,1.2);L=r.mean(0);c=L+(r-L)*.98;v=np.clip(c/.56,0,1)**.74;v=v*v*(3-2*v)*.45+v*.55;return np.clip(v*255,1,255)
P2=2**8;S=8192
def ll(x,y):return x/P2*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y/P2))))
def cells(bb):
    x0,x1=int((bb[0]+180)/360*P2),int((bb[2]+180)/360*P2);f=lambda la:int((1-math.log(math.tan(math.pi/4+math.radians(la)/2))/math.pi)/2*P2);o=[]
    for x in range(x0,x1+1):
        for y in range(f(bb[3]),f(bb[1])+1):
            a,b=ll(x,y),ll(x+1,y+1)
            if hit((a[0],b[1],b[0],a[1])):o.append((x,y))
    return o
locks=collections.defaultdict(threading.Lock)
def mm(c,m='r+'):
    f=f'{TMP}/{c[0]}_{c[1]}.dat'
    if not os.path.exists(f):np.memmap(f,'u1','w+',shape=(4,S,S)).flush()
    return np.memmap(f,'u1',m,shape=(4,S,S))
def paint(v,got,crs,T,cl):
    N=got.shape[0];w=np.minimum(cv2.distanceTransform(got.astype('u1'),cv2.DIST_L2,3)/200,1);w[got]=np.maximum(w[got],.02)
    for c in cl:
        g=np.arange(0,S+64,64);u=(c[0]+(g+.5)/S)/P2*360-180;l=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(c[1]+(g+.5)/S)/P2))));LO,LA=np.meshgrid(u,l);X,Y=TR('EPSG:4326',crs,LO.ravel(),LA.ravel())
        mx=((np.array(X)-T.c)/T.a-.5).reshape(LO.shape).astype('f4');my=((np.array(Y)-T.f)/T.e-.5).reshape(LO.shape).astype('f4')
        k=np.where((mx.max(1)>-90)&(mx.min(1)<N+90)&(my.max(1)>-90)&(my.min(1)<N+90))[0]
        if not len(k):continue
        for y in range(0,S,1024):
            G=(np.arange(S,dtype='f4')/64);H_=((y+np.arange(1024,dtype='f4'))/64);gx,gy=np.meshgrid(G,H_);a=cv2.remap(mx,gx,gy,cv2.INTER_LINEAR);b=cv2.remap(my,gx,gy,cv2.INTER_LINEAR)
            wn=cv2.remap(w,a,b,cv2.INTER_LINEAR,borderValue=0)
            if wn.max()<=0:continue
            nw=[cv2.remap(v[i],a,b,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4') for i in range(3)]
            with locks[c]:
                M=mm(c);wo=M[3,y:y+1024].astype('f4')/255;t=wn+wo;f=np.where(t>0,wn/np.maximum(t,1e-6),0)
                for i in range(3):o=M[i,y:y+1024].astype('f4');M[i,y:y+1024]=np.clip(o+(nw[i]-o)*f+.5,0,255).astype('u1')
                M[3,y:y+1024]=np.maximum(M[3,y:y+1024],np.ceil(np.minimum(wn,1)*255).astype('u1'))
BG=np.array([200,223,234],'u1')
def enc(a):
    return cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,Q])[1].tobytes()
from pmtiles.writer import Writer
from pmtiles.tile import zxy_to_tileid,TileType,Compression
def wr(f,T,z0,z1):
    with open(f,'wb') as h:
        w=Writer(h)
        for i in sorted(T):w.write_tile(i,T[i])
        w.finalize({'tile_type':TileType.WEBP,'tile_compression':Compression.NONE,'min_zoom':z0,'max_zoom':z1,'min_lon_e7':34*10**7,'min_lat_e7':16*10**7,'max_lon_e7':56*10**7,'max_lat_e7':33*10**7,'center_zoom':z0,'center_lon_e7':45*10**7,'center_lat_e7':24*10**7},{'attribution':'Contains modified Copernicus Sentinel data 2026'})
def finish(c):
    M=mm(c,'r');al=np.array(M[3])>0;im=np.stack([np.array(M[i]) for i in(2,1,0)],-1);im[~al]=BG;T={}
    # المستويات ١٠-١٢ بالخلية، والصغيرة للخريطة العامة
    for z in(12,11,10):
        n=im.shape[0]//512
        for i in range(n):
            for j in range(n):
                if al[j*512:j*512+512,i*512:i*512+512].any():T[zxy_to_tileid(z,c[0]*n+i,c[1]*n+j)]=enc(im[j*512:j*512+512,i*512:i*512+512])
        im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);al=cv2.resize(al.astype('u1'),im.shape[1::-1],interpolation=cv2.INTER_NEAREST)>0
    if T:wr(f'{OUT}/{c[0]}_{c[1]}.pmtiles',T,10,12);np.savez_compressed(f'{TMP}/{c[0]}_{c[1]}.npz',im=im,al=al)   # im: ١٠٢٤
    os.remove(f'{TMP}/{c[0]}_{c[1]}.dat')
def main():
    only=sys.argv[1].split(',') if len(sys.argv)>1 else None;t0=time.time()
    bb=[json.loads(os.environ.get('BB','[45,24,48.5,27]'))] if only else [[lo,la,lo+2,la+2] for lo in range(34,56,2) for la in range(16,33,2) if hit((lo,la,lo+2,la+2))]
    t=items(f'{A0}T00:00:00Z/{A1}T23:59:59Z',12,bb)
    weak=[k for k,v in t.items() if min(x['properties']['eo:cloud_cover']*2+nod(x) for x in v)>25]
    if not only:
        e=items(f'2026-08-20T00:00:00Z/{A0}T00:00:00Z',10,bb);[t[k].extend(v) for k,v in e.items() if k not in t or k in weak or len(t[k])<4]
    if only:t={k:v for k,v in t.items() if k in only}
    R={k:order(v) for k,v in t.items()};K=sorted(R,key=lambda k:-R[k][0]['bbox'][3]);print('tiles',len(K),'weak',len(weak),round(time.time()-t0),flush=True)
    # توحيد الإضاءة بين البلاطات
    def low(k):
        o,g,crs,T=comp(R[k],183);yy,xx=np.mgrid[0:183:3,0:183:3];X,Y=TR(crs,'EPSG:4326',(T.c+(xx+.5)*T.a).ravel(),(T.f+(yy+.5)*T.e).ravel());m=g[::3,::3].ravel()&(o[0][::3,::3].ravel()>1200);return {(int(a/.02),int(b/.02)):o[:,::3,::3].reshape(3,-1)[:,i] for i,(a,b) in enumerate(zip(X,Y)) if m[i]}
    LW={}
    with cf.ThreadPoolExecutor(12) as ex:
        for k,r in zip(K,ex.map(low,K)):LW[k]=r
    ix=collections.defaultdict(list);[ix[p].append(k) for k in K for p in LW[k]];pr=collections.defaultdict(list)
    for p,ks in ix.items():
        for i in range(len(ks)):
            for j in range(i+1,len(ks)):pr[ks[i],ks[j]].append(np.log(LW[ks[i]][p]/np.maximum(LW[ks[j]][p],1)))
    n=len(K);id_={k:i for i,k in enumerate(K)};A=[];B=[]
    for (a,b),v in pr.items():
        if len(v)<6:continue
        w=min(len(v),60)**.5;r=np.zeros(n);r[id_[a]]=w;r[id_[b]]=-w;A.append(r);B.append(-np.median(v,0)*w)
    A+=list(np.eye(n)*.8);B+=[np.zeros(3)]*n;Gn=np.exp(np.clip(np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0],-.3,.3));LW.clear();ix.clear();pr.clear();A=B=None;import gc,ctypes;gc.collect();ctypes.CDLL('libc.so.6').malloc_trim(0);print('gain',Gn.min(0),Gn.max(0),round(time.time()-t0),flush=True)
    CL={k:cells([min(x['bbox'][i] for x in R[k]) if i<2 else max(x['bbox'][i] for x in R[k]) for i in range(4)]) for k in K};left=collections.Counter(c for k in K for c in CL[k]);lk=threading.Lock();bad=[]
    fin=cf.ThreadPoolExecutor(int(os.environ.get('FT','2')));fs=[]
    def one(k):
        try:
            o,g,crs,T=comp(R[k],5490);G=Gn[id_[k]].astype('f4')[:,None,None];v=o
            for y in range(0,5490,549):v[:,y:y+549]=tone(o[:,y:y+549]*G)
            v=v.astype('u1');paint(v,g,crs,T,CL[k])
            if g.mean()<.97:print('gap',k,round(float(g.mean()),3),flush=True)
        except Exception as e:bad.append((k,repr(e)[:160]))
        with lk:
            for c in CL[k]:
                left[c]-=1
                if left[c]==0 and os.path.exists(f'{TMP}/{c[0]}_{c[1]}.dat'):fs.append(fin.submit(finish,c))
    with cf.ThreadPoolExecutor(int(os.environ.get('TH','4'))) as ex:
        for i,_ in enumerate(ex.map(one,K)):
            if i%10==0:print(i,K[i],round(time.time()-t0),'s',flush=True)
    fin.shutdown();[f.result() for f in fs];print('bad',len(bad),bad[:20])
    # العامة: ٤-٩
    T={};C={}
    for f in sorted(os.listdir(TMP)):
        if not f.endswith('.npz'):continue
        c=tuple(map(int,f[:-4].split('_')));z=np.load(f'{TMP}/{f}');m,a=z['im'],z['al']
        for i in(0,1):
            for j in(0,1):
                if a[j*512:j*512+512,i*512:i*512+512].any():T[zxy_to_tileid(9,c[0]*2+i,c[1]*2+j)]=enc(m[j*512:j*512+512,i*512:i*512+512])
        C[c]=(cv2.resize(m,(512,512),interpolation=cv2.INTER_AREA),cv2.resize(a.astype('u1'),(512,512),interpolation=cv2.INTER_NEAREST))
    x0,x1=min(c[0] for c in C)//16*16,max(c[0] for c in C)//16*16+16;y0,y1=min(c[1] for c in C)//16*16,max(c[1] for c in C)//16*16+16
    im=np.empty(((y1-y0)*512,(x1-x0)*512,3),'u1');im[:]=BG;al=np.zeros(im.shape[:2],'u1')
    for c,(m,a) in C.items():v,b=(c[1]-y0)*512,(c[0]-x0)*512;im[v:v+512,b:b+512]=m;al[v:v+512,b:b+512]=a*255
    C=None;z=8;X0,Y0=x0,y0
    while z>=4:
        for j in range(im.shape[0]//512):
            for i in range(im.shape[1]//512):
                if al[j*512:j*512+512,i*512:i*512+512].any():T[zxy_to_tileid(z,X0+i,Y0+j)]=enc(im[j*512:j*512+512,i*512:i*512+512])
        im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);al=cv2.resize(al,im.shape[1::-1],interpolation=cv2.INTER_AREA);z-=1;X0//=2;Y0//=2
    wr(f'{OUT}/base.pmtiles',T,4,9)
    J={'v':A1.replace('-',''),'cells':{f[:-8]:round(os.path.getsize(f'{OUT}/{f}')/1e6,2) for f in sorted(os.listdir(OUT)) if f.endswith('.pmtiles')}};json.dump(J,open(f'{OUT}/index.json','w'),separators=(',',':'));print('cells',len(J['cells']),'MB',round(sum(J['cells'].values())),'base',J['cells']['base'],round(time.time()-t0),'s')
main()
