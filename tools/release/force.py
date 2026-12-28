# التحديث الإجباري لحاله: أول ما تنزل نسخة جديدة بالاب ستور ويمر عليها ٦ ساعات، نجبر كل النسخ الأقدم منها
import json,sys,urllib.request,datetime as dt,random
V=lambda v:[int(x) for x in (str(v).split('.')+['0','0'])[:3]]
def step(n,store,now):
    ver,when=store['version'],dt.datetime.fromisoformat(store['currentVersionReleaseDate'].replace('Z','+00:00'))
    u=n.get('update') or {}
    if u.get('hold') or V(ver)<V('1.2.1') or now-when<dt.timedelta(hours=6) or (u.get('min') and V(u['min'])>=V(ver)):return False
    n['update']={'on':True,'min':ver,'title':u.get('title') or 'فيه تحديث جديد لوسمي','lines':u.get('lines') or ['حدّث التطبيق عشان تكمل']};return True
if __name__=='__main__':
    S=[]
    for c in('sa','us'):
        r=json.load(urllib.request.urlopen(f'https://itunes.apple.com/lookup?id=6842235743&country={c}&t={random.random()}',timeout=30))['results']
        if r:S.append(r[0])
    if not S:sys.exit('ما لقينا التطبيق بالمتجر')
    s=min(S,key=lambda x:V(x['version']));p='data/notice.json';n=json.load(open(p));ok=step(n,s,dt.datetime.now(dt.timezone.utc));print(s['version'],s['currentVersionReleaseDate'],'تغيّر' if ok else 'ما تغيّر')
    if ok:open(p,'w').write(json.dumps(n,ensure_ascii=False,indent=1)+'\n')
