import osmium,numpy as np,rasterio.features as F
from rasterio.transform import from_origin
from cfg import *
P=[]
class Hh(osmium.SimpleHandler):
    def area(s,a):
        g=a.tags.get
        if g('landuse') in('residential','industrial','commercial','retail','construction','railway','military') or g('aeroway')=='aerodrome' or (g('place') in('neighbourhood','suburb','quarter')):
            for o in a.outer_rings():
                c=[(n.lon,n.lat) for n in o]
                if len(c)>3 and LO0<c[0][0]<55.9 and 16<c[0][1]<LA1:P.append({'type':'Polygon','coordinates':[c]})
h=Hh();h.apply_file('/home/claude/rt/sa.osm.pbf',locations=True);print(len(P))
r=F.rasterize(((p,1) for p in P),out_shape=(H,W),transform=from_origin(LO0,LA1,D,D),dtype='u1');print(r.sum()*.0043,'km2')
s=np.memmap('stp.dat','u1','r',shape=(H,W));from pathlib import Path as Q
import os;os.makedirs('out',exist_ok=True);np.savez_compressed('out/mask.npz',b=np.packbits((r>0)|(s>0)));print(Q('out/mask.npz').stat().st_size)
