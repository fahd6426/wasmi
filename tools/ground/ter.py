# طبقة ثابتة: وجوه الطعوس (١-٨ جهة النزول) والجبال الحادة (٩) والميول (١٠)
import numpy as np,os,glob
from scipy import ndimage as nd
from cfg import *
Q=np.memmap('stp.dat','u1','w+',shape=(H,W));O=np.memmap('ter.dat','u1','w+',shape=(H,W));I=np.memmap('sand.dat','u1','r',shape=(H,W));import sys
SI=int(sys.argv[1]) if len(sys.argv)>1 else 46;SL=float(sys.argv[2]) if len(sys.argv)>2 else 16
for f in sorted(glob.glob('dem/*.npy')):
    la,lo=map(int,os.path.basename(f)[:-4].split('_'));s,az=np.load(f);s=s.astype('f4')/4;h,w=s.shape
    x0,x1=int((lo-LO0)/D),int((lo+1-LO0)/D);y0,y1=int((LA1-la-1)/D),int((LA1-la)/D)
    # أكبر ميل داخل كل خلية (٢×٢ بكسل تقريباً)
    xs=((np.arange(x0,x1)+.5)*D+LO0-lo)*w;ys=(la+1-(LA1-(np.arange(y0,y1)+.5)*D))*h;xi=np.clip(xs.astype(int),0,w-2);yi=np.clip(ys.astype(int),0,h-2)
    c=np.stack([s[np.ix_(yi+a,xi+b)] for a in(0,1) for b in(0,1)]);z=np.stack([az[np.ix_(yi+a,xi+b)] for a in(0,1) for b in(0,1)]);k=c.argmax(0);m=np.take_along_axis(c,k[None],0)[0];a=np.take_along_axis(z,k[None],0)[0].astype('f4')*360/256
    q=I[y0:y1,x0:x1];idx=q%100;sm=q>=100;sf=nd.uniform_filter(((idx>=SI)&sm).astype('f4'),15);sand=(sf>.8)&(nd.uniform_filter((m>25).astype('f4'),31)<.03)
    r=np.zeros(m.shape,'u1');r[m>=15]=10;r[m>=25]=9;r[sand]=0;d=sand&(m>=SL);l,n=nd.label(d);z=np.bincount(l.ravel());z[0]=0;d=z[l]>=4;r[d]=((np.round(a/45).astype(int)%8)+1)[d];O[y0:y1,x0:x1]=r;Q[y0:y1,x0:x1]=nd.uniform_filter(m,5)>7
O.flush();Q.flush();print(np.bincount(O.ravel()[::5]))
