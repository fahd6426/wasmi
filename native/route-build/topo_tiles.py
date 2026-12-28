# خريطة تضاريس وسمي (ألوان الارتفاع + ظل) تشتغل بدون نت — Copernicus DEM
import os,sys,io,math,numpy as np,cv2
from multiprocessing import Pool
sys.path.insert(0,'/home/claude/gr')
from cfg import hit
ZM=int(sys.argv[1]);Q=int(sys.argv[2]);ONE=sys.argv[3:] ;S=512;N=1800
_c={}
def cell(la,lo):
    k=(la,lo)
    if k not in _c:
        if len(_c)>14:_c.pop(next(iter(_c)))
        f=f'd/{la}_{lo}.npy';_c[k]=np.load(f) if os.path.exists(f) else None
    return _c[k]
def dem(z,x,y,p):
    n=2**z;px=(x+(np.arange(-p,S+p)+.5)/S)/n;py=(y+(np.arange(-p,S+p)+.5)/S)/n
    lo=px*360-180;la=np.degrees(np.arctan(np.sinh(np.pi*(1-2*py))))
    a0,a1,o0,o1=[math.floor(v) for v in(la.min()-.01,la.max()+.01,lo.min()-.01,lo.max()+.01)]
    st=max(1,int(360/n/S*N/1.6));m=N//st if N%st==0 else None
    while N%st:st-=1
    m=N//st;M=np.zeros(((a1-a0+1)*m,(o1-o0+1)*m),'f4')
    for a in range(a0,a1+1):
        for o in range(o0,o1+1):
            c=cell(a,o)
            if c is not None:M[(a1-a)*m:(a1-a+1)*m,(o-o0)*m:(o-o0+1)*m]=c if st==1 else cv2.resize(c,(m,m),interpolation=cv2.INTER_AREA)
    X=np.float32((lo-o0)*m-.5);Y=np.float32((a1+1-la)*m-.5);return cv2.remap(M,*np.meshgrid(X,Y),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),la.mean()
E=np.array([-50,0,150,400,700,1000,1400,1900,2400,3000]);C=np.array([[236,232,212],[238,232,208],[243,231,200],[241,221,178],[234,204,154],[222,184,134],[203,161,115],[181,139,103],[160,124,102],[196,184,174]],'f4')
def render(a):
    z,x,y=a;h,la=dem(z,x,y,8);r=360/2**z/S*111320*math.cos(math.radians(la))
    h=cv2.GaussianBlur(h,(0,0),.6);gx=cv2.Sobel(h,cv2.CV_32F,1,0,scale=1/8)/r;gy=cv2.Sobel(h,cv2.CV_32F,0,1,scale=1/8)/r
    ex=2.2*(r/70)**.45;g=np.hypot(gx,gy);k=ex/(1+3.0*g);gx*=k;gy*=k   # نبرز الطعوس بدون ما تسود الجبال
    nz=1/np.sqrt(1+gx*gx+gy*gy);sh=0
    for az,w in((315,.6),(270,.2),(0,.2)):
        t=math.radians(az);sh=sh+w*np.clip(nz*(math.sin(math.radians(45))+math.cos(math.radians(45))*(-gx*math.sin(t)+gy*math.cos(t))),0,1)
    d=(sh-.7071)/.7071;c=np.stack([np.interp(h,E,C[:,i]) for i in range(3)],-1)
    d=d[...,None];c=np.where(d<0,c*(1+d*np.array([.95,1.05,1.12])),c+(255-c)*np.minimum(d*1.5,.8));c=np.clip(c[8:-8,8:-8],0,255).astype('u1')
    return cv2.imencode('.webp',c[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,Q])[1].tobytes()
def lst(z):
    n=2**z;o=[]
    f=lambda la,lo:(int((lo+180)/360*n),int((1-math.log(math.tan(math.pi/4+math.radians(la)/2))/math.pi)/2*n))
    x0,y0=f(32.6,34);x1,y1=f(15.9,56)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            u=lambda yy:math.degrees(math.atan(math.sinh(math.pi*(1-2*yy/n))))
            if z<6 or hit((x/n*360-180,u(y+1),(x+1)/n*360-180,u(y))):o.append((z,x,y))
    return o
if __name__=='__main__':
    if ONE:
        import random;random.seed(1);L=lst(ZM);s=random.sample(L,40);t=[len(render(a)) for a in s];print(len(L),np.mean(t),'MB',len(L)*np.mean(t)/1e6*1.33)
        o=[]
        for la,lo in((26.6,46.4),(24.6,46.5),(21.3,40.4),(28.2,41.0)):
            n=2**ZM;x=int((lo+180)/360*n);y=int((1-math.log(math.tan(math.pi/4+math.radians(la)/2))/math.pi)/2*n);o.append(cv2.imdecode(np.frombuffer(render((ZM,x,y)),'u1'),1))
        cv2.imwrite('t.png',np.hstack(o))
    else:
        from pmtiles.writer import Writer
        from pmtiles.tile import zxy_to_tileid,TileType,Compression
        L=sorted([a for z in range(4,ZM+1) for a in lst(z)],key=lambda a:zxy_to_tileid(*a));print(len(L))
        with Pool(2) as p,open('topo.pmtiles','wb') as f:
            w=Writer(f)
            for a,b in zip(L,p.imap(render,L,chunksize=8)):w.write_tile(zxy_to_tileid(*a),b)
            w.finalize({'tile_type':TileType.WEBP,'tile_compression':Compression.NONE,'min_zoom':4,'max_zoom':ZM,'min_lon_e7':34*10**7,'min_lat_e7':16*10**7,'max_lon_e7':56*10**7,'max_lat_e7':33*10**7,'center_zoom':5,'center_lon_e7':45*10**7,'center_lat_e7':24*10**7},{'attribution':'Copernicus DEM'})
        print(os.path.getsize('topo.pmtiles')/1e6)
