import os,time,numpy as np,rasterio,concurrent.futures as cf
from rasterio.enums import Resampling
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',AWS_NO_SIGN_REQUEST='YES',GDAL_HTTP_MAX_RETRY='4')
def get(a):
    la,lo=a;f=f'd/{la}_{lo}.npy'
    if os.path.exists(f):return 1
    n=f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
    for k in range(4):
        try:
            with rasterio.open(f'https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as r:z=r.read(1,out_shape=(1800,1800),resampling=Resampling.average).astype('f4')
            np.save(f,z);return 1
        except Exception as e:
            if '404' in str(e) or 'does not exist' in str(e):return 0
            time.sleep(2)
    return repr((a,e))
L=[(la,lo) for la in range(15,34) for lo in range(33,57)]
with cf.ThreadPoolExecutor(8) as ex:
    r=list(ex.map(get,L));print(len(L),r.count(1),r.count(0),[x for x in r if isinstance(x,str)])
