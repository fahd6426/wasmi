
// ===== متجر وسمي: شراء درب وسمي واشتراك الموسم من أبل (StoreKit 2) =====
import StoreKit

@objc(WasmiVC) public class WasmiVC: CAPBridgeViewController {
    override public func capacitorDidLoad() { bridge?.registerPluginInstance(WasmiStore()) }
}

@objc(WasmiStore) public class WasmiStore: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WasmiStore"
    public let jsName = "WasmiStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "manage", returnType: CAPPluginReturnPromise)
    ]
    static let darb = "com.wasmii.app.darb", trial = "com.wasmii.app.darb.trial7"
    static let year = "com.wasmii.app.season.year", month = "com.wasmii.app.season.month"
    static let all = [darb, trial, year, month]
    private var updates: Task<Void, Never>?

    override public func load() {
        updates = Task.detached { [weak self] in
            for await r in Transaction.updates {
                if case .verified(let t) = r { await t.finish() }
                self?.notifyListeners("change", data: [:])
            }
        }
    }
    deinit { updates?.cancel() }

    /// اللي يملكه المستخدم الحين. أبل تحفظه بالجوال فيشتغل بدون نت
    private func now() async -> [String: Any] {
        var o: [String: Any] = ["darb": false, "trial": 0, "season": false, "until": 0, "plan": ""]
        for await r in Transaction.currentEntitlements {
            guard case .verified(let t) = r, t.revocationDate == nil else { continue }
            switch t.productID {
            case WasmiStore.darb: o["darb"] = true
            case WasmiStore.trial: o["trial"] = t.originalPurchaseDate.timeIntervalSince1970 * 1000
            case WasmiStore.year, WasmiStore.month:
                o["season"] = true
                o["plan"] = t.productID
                o["until"] = (t.expirationDate?.timeIntervalSince1970 ?? 0) * 1000
            default: break
            }
        }
        /* نسخة تيست فلايت بس، ونسخة المتجر دايم false */
        o["beta"] = Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt"
        return o
    }
    @objc func status(_ call: CAPPluginCall) { Task { call.resolve(await self.now()) } }

    @objc func products(_ call: CAPPluginCall) {
        Task {
            do {
                var a: [[String: Any]] = []
                for p in try await Product.products(for: WasmiStore.all) {
                    var x: [String: Any] = ["id": p.id, "price": p.displayPrice]
                    if let s = p.subscription {
                        x["free"] = s.introductoryOffer?.paymentMode == .freeTrial ? await s.isEligibleForIntroOffer : false
                    }
                    a.append(x)
                }
                call.resolve(["items": a])
            } catch { call.reject("store") }
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), WasmiStore.all.contains(id) else { call.reject("id"); return }
        Task { @MainActor in
            do {
                guard let p = try await Product.products(for: [id]).first else { call.reject("store"); return }
                switch try await p.purchase() {
                case .success(let r):
                    guard case .verified(let t) = r else { call.reject("verify"); return }
                    await t.finish()
                    var o = await self.now(); o["r"] = "ok"; call.resolve(o)
                case .pending: call.resolve(["r": "pending"])
                case .userCancelled: call.resolve(["r": "cancel"])
                @unknown default: call.resolve(["r": "cancel"])
                }
            } catch { call.reject("store") }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            do { try await AppStore.sync(); call.resolve(await self.now()) } catch { call.reject("store") }
        }
    }

    @objc func manage(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let s = self.bridge?.viewController?.view.window?.windowScene else { call.reject("scene"); return }
            do { try await AppStore.showManageSubscriptions(in: s); call.resolve() } catch { call.reject("store") }
        }
    }
}
