import pickle,collections,math,time,gzip,struct
t=time.time();E,main,ok=pickle.load(open('e.pkl','rb'));E=[e for e,k in zip(E,ok) if k]
# نحذف مداخل قصيرة مسدودة ما تفيد (service < 120م)
for _ in range(3):
  d=collections.Counter()
  for e in E:d[e[0]]+=1;d[e[1]]+=1
  n=len(E);E=[e for e in E if not(e[2]==4 and e[5]<120 and (d[e[0]]==1 or d[e[1]]==1))]
  if len(E)==n:break
# ندمج العقد اللي ما فيها تفرع
adj=collections.defaultdict(list)
for i,e in enumerate(E):adj[e[0]].append(i);adj[e[1]].append(i)
alive=[True]*len(E)
def rev(e):return (e[1],e[0],e[2],e[3],e[4],e[5],e[6][::-1])
mg=0
for v in list(adj):
  l=adj[v]
  if len(l)!=2 or l[0]==l[1]:continue
  i,j=l;a,b=E[i],E[j]
  if a[2:5]!=b[2:5] or a[0]==a[1] or b[0]==b[1]:continue
  if a[4]:
    if a[1]==v and b[0]==v:pass
    elif b[1]==v and a[0]==v:a,b=b,a
    else:continue
  else:
    if a[1]!=v:a=rev(a)
    if b[0]!=v:b=rev(b)
  if a[0]==b[1] or a[5]+b[5]>20000:continue
  E[i]=(a[0],b[1],a[2],a[3],a[4],a[5]+b[5],a[6]+b[6][1:]);alive[j]=False;mg+=1
  for x in (a[0],b[1]):adj[x]=[i if q==j else q for q in adj[x]]
  adj[v]=[]
E=[e for e,k in zip(E,alive) if k];print('edges',len(E),'merged',mg,round(time.time()-t))
pos={}
for e in E:pos[e[0]]=e[6][0];pos[e[1]]=e[6][-1]
def hil(x,y,n=1<<15):
  d=0;s=n>>1
  while s:
    rx=1 if x&s else 0;ry=1 if y&s else 0;d+=s*s*((3*rx)^ry)
    if not ry:
      if rx:x=n-1-x;y=n-1-y
      x,y=y,x
    s>>=1
  return d
X0,Y0=min(p[0] for p in pos.values()),min(p[1] for p in pos.values());print(X0,Y0)
ids=sorted(pos,key=lambda k:hil((pos[k][0]-X0)//80,(pos[k][1]-Y0)//80));ix={k:i for i,k in enumerate(ids)}
def vu(o,v):
  while v>127:o.append(v&127|128);v>>=7
  o.append(v)
def zz(o,v):vu(o,v<<1 if v>=0 else (-v<<1)-1)
nx,ny,ed,at,ln,np_,gx,gy=[bytearray() for _ in range(8)]
px=py=0
for k in ids:
  x,y=pos[k];zz(nx,x-px);zz(ny,y-py);px,py=x,y
R=[]
for e in E:
  a,b=ix[e[0]],ix[e[1]]
  if a>b and not e[4]:e=rev(e);a,b=b,a
  R.append((a,b,e))
R.sort(key=lambda r:(r[0],r[1]));pa=0
for a,b,e in R:
  vu(ed,a-pa);zz(ed,b-a);pa=a
  at.append(min(e[2],5)|e[3]<<3|e[4]<<4)
  p=e[6];vu(np_,len(p)-2);x,y=p[0]
  for q in p[1:-1]:zz(gx,q[0]-x);zz(gy,q[1]-y);x,y=q
sec=[nx,ny,ed,at,np_,gx,gy]
raw=b'WSR1'+struct.pack('<III',len(ids),len(R),len(sec))+b''.join(struct.pack('<I',len(s)) for s in sec)+b''.join(sec)
z=gzip.compress(raw,9);open('roads.bin','wb').write(raw);open('roads.bin.gz','wb').write(z)
print('nodes',len(ids),'edges',len(R),'raw %.1f gz %.1f MB'%(len(raw)/1e6,len(z)/1e6),[(round(len(s)/1e6,1),round(len(gzip.compress(bytes(s),9))/1e6,1)) for s in sec],round(time.time()-t))
