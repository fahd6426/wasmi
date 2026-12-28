import osmium,numpy as np,rasterio.features as F
from rasterio.transform import from_origin
from scipy import ndimage as nd
from cfg import *
L=[]
class Hh(osmium.SimpleHandler):
    def way(s,w):
        h=w.tags.get('highway')
        if h in('residential','living_street','service','tertiary','secondary','primary','trunk','unclassified','motorway','motorway_link','trunk_link'):
            try:c=[(n.lon,n.lat) for n in w.nodes]
            except Exception:return
            if len(c)>1 and LO0<c[0][0]<55.9 and 16<c[0][1]<LA1:L.append(({'type':'LineString','coordinates':c},1))
        if w.tags.get('building') and len(w.nodes)>3:
            try:c=[(n.lon,n.lat) for n in w.nodes]
            except Exception:return
            if LO0<c[0][0]<55.9 and 16<c[0][1]<LA1:L.append(({'type':'Point','coordinates':c[0]},1))
Hh().apply_file('/home/claude/rt/sa.osm.pbf',locations=True);print(len(L))
r=np.zeros((H,W),'u1')
for i in range(0,len(L),200000):F.rasterize(L[i:i+200000],out=r,transform=from_origin(LO0,LA1,D,D),all_touched=False)
o=np.unpackbits(np.load('out/mask.npz')['b'])[:H*W].reshape(H,W);a0=o.sum()
for y in range(0,H,2000):
    a=max(0,y-20);b=min(H,y+2020);d=nd.uniform_filter(r[a:b].astype('f4'),9)>.17;d=nd.binary_dilation(d,iterations=2);o[y:y+2000]|=d[y-a:y-a+2000][:o[y:y+2000].shape[0]].astype('u1')
print((o.sum()-a0)*.0043,'km2 زيادة');np.savez_compressed('out/mask.npz',b=np.packbits(o))
