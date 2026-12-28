import osmium,collections,json,sys
C=collections.Counter();P=[]
def k(t):
    g=t.get
    if g('man_made') in('water_well','borehole','mineshaft','adit','petroleum_well','cutline'):return g('man_made')
    if g('natural') in('sinkhole','cave_entrance','cliff','spring','water_hole'):return g('natural')
    if g('waterway')in('waterhole',):return 'waterhole'
    if g('landuse')=='quarry':return 'quarry'
    if g('historic')=='mine' or g('hazard'):return 'mine/hazard'
    if g('barrier') in('ditch',):return 'ditch'
    if g('man_made')=='embankment' or g('embankment')=='yes':return 'embankment'
class H(osmium.SimpleHandler):
    def node(s,n):
        q=k(n.tags)
        if q and 34<n.location.lon<56 and 16<n.location.lat<32.3:C['n '+q]+=1;P.append((q,round(n.location.lat,5),round(n.location.lon,5),n.tags.get('name:ar') or n.tags.get('name') or '',n.tags.get('disused') or n.tags.get('abandoned') or ''))
    def way(s,w):
        q=k(w.tags)
        if q:
            C['w '+q]+=1
            try:
                a=[(x.lat,x.lon) for x in w.nodes];P.append((q+'_w',a,w.tags.get('name') or ''))
            except Exception:pass
h=H();h.apply_file('sa.osm.pbf',locations=True)
print(C);json.dump(P,open('hz.json','w'),ensure_ascii=False)
import random
print(random.sample([p for p in P if p[0] in('water_well','sinkhole','cave_entrance')],12))
