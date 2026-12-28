import os,sys,time,numpy as np,rasterio,concurrent.futures as cf
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',AWS_NO_SIGN_REQUEST='YES',GDAL_HTTP_MAX_RETRY='4')
from scipy import ndimage as nd
from cfg import *
os.makedirs('dem',exist_ok=True)
def get(a):
    la,lo=a;f=f'dem/{la}_{lo}.npy'
    if os.path.exists(f):return a,1
    n=f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
    for k in range(3):
        try:
            with rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as r:z=r.read(1).astype('f4')
            break
        except Exception as e:
            if '404' in str(e):return a,0
            time.sleep(2)
    else:return a,repr(e)
    g=nd.gaussian_filter(z,.7);dy=111320/3600*.9933;dx=dy*np.cos(np.radians(la+.5));gy,gx=np.gradient(g,dy,dx)   # gy: لتحت = جنوب
    sl=np.degrees(np.arctan(np.hypot(gx,gy)));az=np.degrees(np.arctan2(-gx,gy))%360   # جهة النزول
    np.save(f,np.stack([np.minimum(sl*4,255).astype('u1'),(az/360*256).astype('i4').astype('u1')]));return a,1
if __name__=='__main__':
    L=[(la,lo) for la in range(16,33) for lo in range(34,56) if hit((lo,la,lo+1,la+1))];print(len(L),flush=True);t=time.time()
    with cf.ThreadPoolExecutor(3) as ex:
        for i,r in enumerate(ex.map(get,L)):
            if r[1]!=1 or i%20==0:print(i,r,round(time.time()-t),flush=True)
    print('done')
