# إضافة removeAllWatchers لإضافة الموقع بالخلفية: يوقف أي مراقب معلّق ويختفي سهم الموقع
d='node_modules/@capacitor-community/background-geolocation/ios/Plugin/'
m=open(d+'Plugin.m').read()
if 'removeAllWatchers' not in m:
    m=m.replace('CAP_PLUGIN_METHOD(removeWatcher, CAPPluginReturnPromise);','CAP_PLUGIN_METHOD(removeWatcher, CAPPluginReturnPromise);\n    CAP_PLUGIN_METHOD(removeAllWatchers, CAPPluginReturnPromise);')
    open(d+'Plugin.m','w').write(m)
s=open(d+'Swift/Plugin.swift').read()
NEW = """    @objc func removeAllWatchers(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            for w in self.watchers {
                w.locationManager.stopUpdatingLocation()
                w.locationManager.allowsBackgroundLocationUpdates = false
                if let c = self.bridge?.savedCall(withID: w.callbackId) { self.bridge?.releaseCall(c) }
            }
            self.watchers.removeAll()
            call.resolve()
        }
    }

    @objc func openSettings(_ call: CAPPluginCall) {"""
if 'removeAllWatchers' not in s:
    assert '    @objc func openSettings(_ call: CAPPluginCall) {' in s
    s=s.replace('    @objc func openSettings(_ call: CAPPluginCall) {',NEW,1)
    open(d+'Swift/Plugin.swift','w').write(s)
print('BG patched')
