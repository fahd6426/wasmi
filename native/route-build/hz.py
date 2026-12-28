# يبني native/app/route/hz.json (دحول وقلبان وجالات) من مخرجات OSM (ODbL): python3 hz.py hz_raw.json out.json
import json,sys,re,math,collections
P=json.load(open(sys.argv[1]));SKIP=re.compile('سبيل|خزان|برادة|ثلاجة|محطة|مشروع|زمزم|بئر رومة|بئر غرس|هداج')
IN=lambda a,o:16.2<a<32.3 and 34.4<o<55.8
K={'sinkhole':0,'cave_entrance':3,'mineshaft':4,'adit':4,'water_well':1}   # 2 = جرف
pts=[]
def add(k,a,o,n):
    if not IN(a,o) or SKIP.search(n):return
    for q in pts[-1:]+G.get((round(a,2),round(o,2)),[]):
        if abs(q[1]-a)<.0004 and abs(q[2]-o)<.0004:return
    r=[k,round(a,5),round(o,5),n if re.search('[؀-ۿ]',n) else ''];pts.append(r);G.setdefault((round(a,2),round(o,2)),[]).append(r)
G={}
for p in P:
    if p[0] in K:add(K[p[0]],p[1],p[2],p[3])
    elif p[0] in('sinkhole_w','water_well_w','mineshaft_w','cave_entrance_w','adit_w'):
        a=sum(x[0] for x in p[1])/len(p[1]);o=sum(x[1] for x in p[1])/len(p[1]);add(K[p[0][:-2]],a,o,p[2])
def dp(l,e):
    if len(l)<3:return l
    a,b=l[0],l[-1];c=math.cos(math.radians(a[0]));X=(b[1]-a[1])*c;Y=b[0]-a[0];L=math.hypot(X,Y) or 1e-12;m=0;j=0
    for i in range(1,len(l)-1):
        d=abs((l[i][1]-a[1])*c*Y-(l[i][0]-a[0])*X)/L if L>1e-9 else math.hypot((l[i][1]-a[1])*c,l[i][0]-a[0])
        if d>m:m=d;j=i
    return dp(l[:j+1],e)[:-1]+dp(l[j:],e) if m>e else [a,b]
cl=[]
for p in P:
    if p[0]=='cliff_w' and IN(*p[1][0]):
        l=dp([tuple(x) for x in p[1]],15/111000)
        f=[]
        for x in l:f+=[round(x[0],5),round(x[1],5)]
        cl.append(f)
json.dump({'p':pts,'c':cl},open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
print(collections.Counter(x[0] for x in pts),len(cl),sum(len(c)//2 for c in cl))
