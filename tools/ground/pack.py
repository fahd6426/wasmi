import numpy as np,json,struct,sys,time,zlib,datetime as dt
from cfg import *
def pack(a,out,date=None,extra={}):
    c={};b=[];o=0
    for y in range(0,H,512):
        for x in range(0,W,512):
            z=np.zeros((512,512),'u1');q=a[y:y+512,x:x+512];z[:q.shape[0],:q.shape[1]]=q
            if not z.any():continue
            k=zlib.compressobj(9,zlib.DEFLATED,-15);s=k.compress(z.tobytes())+k.flush();e=[o,len(s)]
            if date is not None:
                d=date[y:y+512,x:x+512];d=d[d>0];e.append(str(dt.date(2026,1,1)+dt.timedelta(int(np.median(d)))) if len(d) else '')
            c[f'{x>>9}_{y>>9}']=e;b.append(s);o+=len(s)
    j=json.dumps({**extra,'c':c},separators=(',',':')).encode();open(out,'wb').write(struct.pack('<I',len(j))+j+b''.join(b));print(out,len(c),(len(j)+o)//1024,'KB')
if __name__=='__main__':
    import os;from matplotlib.path import Path as _P
    os.makedirs('out',exist_ok=True)
    if 'ter' in sys.argv:pack(np.memmap('ter.dat','u1','r',shape=(H,W)),'out/terrain.wsg');None
    c=np.array(np.memmap('cl.dat','u1','r',shape=(H,W)));st=np.unpackbits(np.load('out/mask.npz')['b'])[:H*W].reshape(H,W).astype(bool)
    yy=LA1-(np.arange(0,H,40)+20)*D;xx=LO0+(np.arange(0,W,40)+20)*D;X,Y=np.meshgrid(xx,yy);I=P.contains_points(np.c_[X.ravel(),Y.ravel()],radius=.12).reshape(X.shape);st|=~np.kron(I,np.ones((40,40),bool))[:H,:W]
    c=np.where((c>1)&~st,c-1,0).astype('u1');d=np.memmap('date.dat','u2','r',shape=(H,W));x=np.array(d[::9,::9]);last=str(dt.date(2026,1,1)+dt.timedelta(int(x.max())))
    print('wet km2',(c==1).sum()*.0043,'water',(c==2).sum()*.0043)
    pack(c,'out/ground.wsg',d,{'v':time.strftime('%Y%m%d%H'),'d':last});json.dump({'v':time.strftime('%Y%m%d%H'),'d':last},open('out/ground.json','w'))
