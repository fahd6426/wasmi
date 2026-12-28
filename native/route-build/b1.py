import pickle,collections,math,time,zlib,array,sys
sys.setrecursionlimit(10000);t=time.time()
W,loc=pickle.load(open('w.pkl','rb'))
use=collections.Counter()
for w in W:
  for r in w[4]:use[r]+=1
  use[w[4][0]]+=1;use[w[4][-1]]+=1
Q=1e5
def simp(p,tol=5.0):
  if len(p)<3:return p
  k=math.cos(math.radians(p[0][1]/Q));keep=[0]*len(p);keep[0]=keep[-1]=1;st=[(0,len(p)-1)]
  while st:
    a,b=st.pop();ax,ay=p[a][0]*k,p[a][1];dx,dy=p[b][0]*k-ax,p[b][1]-ay;L=dx*dx+dy*dy;mx=0;mi=-1
    for i in range(a+1,b):
      px,py=p[i][0]*k-ax,p[i][1]-ay;u=max(0,min(1,(px*dx+py*dy)/L)) if L else 0;d=math.hypot(px-u*dx,py-u*dy)*1.11
      if d>mx:mx=d;mi=i
    if mx>tol:keep[mi]=1;st+=[(a,mi),(mi,b)]
  return [q for q,z in zip(p,keep) if z]
def m(a,b):return math.hypot((a[0]-b[0])*math.cos(math.radians((a[1]+b[1])/2/Q)),a[1]-b[1])*1.1132
E=[]
for c,u,o,ms,ns,_ in W:
  ns=[n for n in ns if n in loc]
  if len(ns)<2:continue
  s=0
  for i in range(1,len(ns)):
    if i==len(ns)-1 or use[ns[i]]>1:
      sg=ns[s:i+1];s=i
      p=[(round(loc[n][0]*Q),round(loc[n][1]*Q)) for n in sg];L=sum(m(a,b) for a,b in zip(p,p[1:]))
      a,b=sg[0],sg[-1]
      if a==b and L<60:continue
      if o==2:a,b,p=b,a,p[::-1]
      E.append((a,b,c,int(u),1 if o else 0,L,simp(p)))
print('edges',len(E),round(time.time()-t))
P={}
def f(x):
  while P.setdefault(x,x)!=x:P[x]=P[P[x]];x=P[x]
  return x
for e in E:
  a,b=f(e[0]),f(e[1])
  if a!=b:P[a]=b
C=collections.Counter(f(e[0]) for e in E);K=collections.defaultdict(float)
for e in E:K[f(e[0])]+=e[5]
top=C.most_common(6);print('comps',len(C),[(n,round(K[r]/1000)) for r,n in top],'total km',round(sum(K.values())/1000))
main=top[0][0];trk=[sum(e[5] for e in E if e[2]==5 and (f(e[0])==main)==x)/1000 for x in(True,False)];print('track km main/other',trk)
pickle.dump((E,main,[f(e[0])==main for e in E]),open('e.pkl','wb'),4);print(round(time.time()-t))
