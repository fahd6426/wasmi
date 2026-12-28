# التشغيل: ASC_KEY_P8 و APNS_P8 و APNS_KEY_ID و T و B و U و ONLY=test|all بالبيئة
# يرسل إشعار لأجهزة وسمي عن طريق أبل مباشرة (مجاني). ما يطبع أي رمز جهاز
import os, time, json, hashlib, asyncio, collections, jwt, httpx
E = os.environ
LK = hashlib.sha256(('wasmi-push-list|' + ''.join(E['ASC_KEY_P8'].split())).encode()).hexdigest()   # مفتاح القائمة مشتق من سر موجود
async def main():
    async with httpx.AsyncClient(timeout=60) as c:
        r = await c.get('https://enormous-anteater.pikapod.net/webhook/wasmi-push-list', headers={'x-key': LK})
        r.raise_for_status(); toks = r.json()['tokens']   # الأحدث أول
    if E['ONLY'] != 'all': toks = toks[:1]
    print('أجهزة:', len(toks))
    if not E.get('APNS_P8'): raise SystemExit('باقي مفتاح الإشعارات من أبل (APNS_P8)')
    au = 'bearer ' + jwt.encode({'iss': '58HXSLA5S8', 'iat': int(time.time())}, E['APNS_P8'], algorithm='ES256', headers={'kid': E['APNS_KEY_ID']})
    p = {'aps': {'alert': {'title': E['T'], 'body': E['B']}, 'sound': 'default'}}
    if E.get('U'): p['url'] = E['U']
    res = collections.Counter(); sem = asyncio.Semaphore(50)
    async with httpx.AsyncClient(http2=True, timeout=30) as c:
        async def one(t):
            async with sem:
                try:
                    r = await c.post('https://api.push.apple.com/3/device/' + t, content=json.dumps(p, ensure_ascii=False).encode(),
                        headers={'authorization': au, 'apns-topic': 'com.wasmii.app', 'apns-push-type': 'alert', 'apns-priority': '10', 'apns-expiration': str(int(time.time()) + 86400)})
                    res['وصل لأبل' if r.status_code == 200 else str(r.status_code) + ' ' + r.json().get('reason', '')] += 1
                except Exception as e: res[type(e).__name__] += 1
        await asyncio.gather(*(one(t) for t in toks))
    print(dict(res))
    if toks and not res['وصل لأبل']: raise SystemExit(1)
asyncio.run(main())
