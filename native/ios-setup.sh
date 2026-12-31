#!/bin/bash
# يضبط مشروع iOS بعد ما ينبني: صلاحيات الموقع (وبالخلفية وقت التسجيل أو التوجيه بس)، رابط wasmii://، الاسم واللغة
set -e
PL=ios/App/App/Info.plist
B=/usr/libexec/PlistBuddy
set_s(){ $B -c "Delete :$1" "$PL" 2>/dev/null || true; $B -c "Add :$1 string $2" "$PL"; }
set_s CFBundleDisplayName "وسمي"
set_s CFBundleDevelopmentRegion "ar"
set_s NSLocationWhenInUseUsageDescription "نستخدم موقعك عشان نوريك مكانك بالخريطة، ونوجّهك للمكان اللي تبيه، ونحسب نسبة الربيع حولك."
set_s NSLocationAlwaysAndWhenInUseUsageDescription "عشان وسمي يكمّل يسجّل جرتك ويوجّهك وينبهك إذا ضعت بالبر حتى لو قفلت الشاشة، ويوقف إذا وقفت التسجيل."
set_s NSCameraUsageDescription "نستخدم الكاميرا لكشف الفقع في الأرض أمامك، ولتصوير النبتة ومعرفة اسمها. الفحص داخل جوالك."
set_s NSMicrophoneUsageDescription "عشان وسمي يسمع صوت الموقع اللي يرسله خويك من اللاسلكي ويقرا مكانه. ما نسجل ولا نرسل الصوت."
set_s NSPhotoLibraryUsageDescription "عشان تختار صورة نبتة من صورك ونقول لك اسمها."
set_s NSMotionUsageDescription "نستخدم بوصلة الجوال عشان الخريطة تلف مع اتجاهك."
$B -c "Delete :UIBackgroundModes" "$PL" 2>/dev/null || true
$B -c "Add :UIBackgroundModes array" "$PL"
$B -c "Add :UIBackgroundModes:0 string location" "$PL"
python3 patch-bg.py
$B -c "Delete :CFBundleURLTypes" "$PL" 2>/dev/null || true
$B -c "Add :CFBundleURLTypes array" "$PL"
$B -c "Add :CFBundleURLTypes:0 dict" "$PL"
$B -c "Add :CFBundleURLTypes:0:CFBundleURLName string com.wasmii.app" "$PL"
$B -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" "$PL"
$B -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string wasmii" "$PL"
$B -c "Delete :ITSAppUsesNonExemptEncryption" "$PL" 2>/dev/null || true
$B -c "Add :ITSAppUsesNonExemptEncryption bool false" "$PL"
# آيفون بس (بدون آيباد)
sed -i '' 's/TARGETED_DEVICE_FAMILY = "1,2";/TARGETED_DEVICE_FAMILY = 1;/g' ios/App/App.xcodeproj/project.pbxproj
# سحب من طرف الشاشة للرجوع للصفحة اللي قبل
python3 - <<'PY'
p='ios/App/App/AppDelegate.swift';t=open(p).read()
if 'allowsBackForwardNavigationGestures' not in t:
    t=t.replace('return true','DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { (self.window?.rootViewController as? CAPBridgeViewController)?.webView?.allowsBackForwardNavigationGestures = true }\n        return true',1)
    open(p,'w').write(t)
PY
# الإشعارات من السيرفر
python3 - <<'PY'
p='ios/App/App/AppDelegate.swift';t=open(p).read()
if 'didRegisterForRemoteNotifications' not in t:
    i=t.rindex('}')
    t=t[:i]+"""
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }
    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
}
"""
    open(p,'w').write(t)
PY
cat > ios/App/App.entitlements <<'PL'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>aps-environment</key><string>production</string></dict></plist>
PL
# الشراء من أبل: درب وسمي واشتراك الموسم
python3 iap/patch.py
# ودجت المواسم للشاشة الرئيسية وشاشة القفل
ruby widget/add-target.rb
# «وسمي» بقائمة المشاركة
ruby share/add-target.rb
echo "Info.plist جاهز"
