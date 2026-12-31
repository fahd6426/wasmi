# يضيف متجر وسمي للمشروع: الكود داخل AppDelegate.swift، والشاشة الرئيسية تستخدم WasmiVC عشان تسجّل الإضافة
p='ios/App/App/AppDelegate.swift';t=open(p,encoding='utf-8').read()
if 'class WasmiStore' not in t:
    open(p,'w',encoding='utf-8').write(t+open('iap/WasmiStore.swift',encoding='utf-8').read())
p='ios/App/App/Base.lproj/Main.storyboard';t=open(p,encoding='utf-8').read()
a='customClass="CAPBridgeViewController" customModule="Capacitor"'
if 'customClass="WasmiVC"' not in t:
    assert t.count(a)==1,'storyboard'
    open(p,'w',encoding='utf-8').write(t.replace(a,'customClass="WasmiVC" customModule="App" customModuleProvider="target"'))
print('IAP patched')
