import osmium,collections,time,pickle,array
t=time.time()
OK={'motorway':0,'trunk':0,'primary':1,'secondary':1,'tertiary':2,'unclassified':2,'residential':3,'living_street':3,'road':3,'service':4,'track':5,'path':6,'motorway_link':0,'trunk_link':0,'primary_link':1,'secondary_link':1,'tertiary_link':2}
UNP={'unpaved','gravel','dirt','sand','ground','earth','compacted','fine_gravel','pebblestone','mud','rock','grass'}
c=collections.Counter();kc=collections.Counter();W=[]
class H(osmium.SimpleHandler):
  def way(s,w):
    h=w.tags.get('highway')
    if h not in OK:return
    g=w.tags.get
    if g('area')=='yes' or g('access') in('no','private') and h in('service','track','path') and g('motor_vehicle')not in('yes',):kc['private '+h]+=1;return
    if g('motor_vehicle')=='no' or g('motorcar')=='no':return
    if h=='path' and g('motor_vehicle') not in('yes','designated','permissive') and g('motorcar') not in('yes',):return
    if h=='service' and g('service') in('parking_aisle','drive-through','emergency_access'):return
    if len(w.nodes)<2:return
    c[h]+=1
    u=g('surface') in UNP or(h in('track','path') and g('surface') not in('asphalt','paved','concrete'))
    o=g('oneway');o=1 if o in('yes','1','true') or(o is None and(h=='motorway' or g('junction') in('roundabout','circular'))) else 2 if o=='-1' else 0
    try:ms=int((g('maxspeed') or '0').split()[0])
    except:ms=0
    W.append((OK[h],u,o,ms,array.array('q',[n.ref for n in w.nodes]),g('surface') and 1 or 0))
H().apply_file('sa.osm.pbf');print(c,kc,len(W),round(time.time()-t))
use=collections.Counter()
for w in W:
  for r in w[4]:use[r]+=1
  use[w[4][0]]+=1;use[w[4][-1]]+=1
print('nodes',len(use),'junc',sum(1 for v in use.values() if v>1))
need=set(use);loc={}
class N(osmium.SimpleHandler):
  def node(s,n):
    if n.id in need:loc[n.id]=(n.location.lon,n.location.lat)
N().apply_file('sa.osm.pbf');print('loc',len(loc),round(time.time()-t))
pickle.dump((W,loc),open('w.pkl','wb'),4);print(round(time.time()-t))
