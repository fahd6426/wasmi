// «وسمي» بقائمة المشاركة: ياخذ رابط أو إحداثيات من قوقل ماب أو أي تطبيق، ويفتح المكان بدرب وسمي
import UIKit
import UniformTypeIdentifiers

@objc(ShareVC) class ShareVC: UIViewController {
    private let brown = UIColor(red: 0.165, green: 0.094, blue: 0.051, alpha: 1)
    private let honey = UIColor(red: 0.863, green: 0.635, blue: 0.306, alpha: 1)
    private let cream = UIColor(red: 0.98, green: 0.953, blue: 0.902, alpha: 1)
    private let head = UILabel(), body = UILabel(), go = UIButton(type: .system), shut = UIButton(type: .system)
    private var text = "", started = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = brown
        view.semanticContentAttribute = .forceRightToLeft
        head.text = "نفتح الموقع في وسمي"
        head.font = .systemFont(ofSize: 24, weight: .bold); head.textColor = cream
        body.font = .systemFont(ofSize: 17); body.textColor = cream.withAlphaComponent(0.8)
        for l in [head, body] { l.textAlignment = .center; l.numberOfLines = 0 }
        style(go, "افتح في وسمي", honey, brown); go.addTarget(self, action: #selector(tapGo), for: .touchUpInside); go.isHidden = true
        style(shut, "إلغاء", cream.withAlphaComponent(0.12), cream); shut.addTarget(self, action: #selector(done), for: .touchUpInside)
        let s = UIStackView(arrangedSubviews: [head, body, go, shut]); s.axis = .vertical; s.spacing = 14
        s.setCustomSpacing(26, after: body); s.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(s)
        NSLayoutConstraint.activate([s.centerYAnchor.constraint(equalTo: view.centerYAnchor), s.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 28), s.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -28), go.heightAnchor.constraint(equalToConstant: 56), shut.heightAnchor.constraint(equalToConstant: 52)])
    }
    private func style(_ b: UIButton, _ t: String, _ bg: UIColor, _ fg: UIColor) {
        b.setTitle(t, for: .normal); b.setTitleColor(fg, for: .normal); b.titleLabel?.font = .systemFont(ofSize: 18, weight: .bold); b.backgroundColor = bg; b.layer.cornerRadius = 16
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if started { return }; started = true
        Task { @MainActor in
            text = await read()
            guard looksLikePlace(text) else {
                head.text = "ما لقينا موقع في اللي شاركته"
                body.text = "شارك رابط من خرائط قوقل أو أبل، أو نص فيه إحداثيات"
                shut.setTitle("إغلاق", for: .normal); return
            }
            open()
        }
    }
    private func read() async -> String {
        var out: [String] = []
        for it in (extensionContext?.inputItems as? [NSExtensionItem]) ?? [] {
            for p in it.attachments ?? [] {
                if p.hasItemConformingToTypeIdentifier(UTType.url.identifier), let v = try? await p.loadItem(forTypeIdentifier: UTType.url.identifier) {
                    if let u = v as? URL, !u.isFileURL { out.append(u.absoluteString) } else if let d = v as? Data, let s = String(data: d, encoding: .utf8) { out.append(s) }
                } else if p.hasItemConformingToTypeIdentifier(UTType.plainText.identifier), let v = try? await p.loadItem(forTypeIdentifier: UTType.plainText.identifier) {
                    if let s = v as? String { out.append(s) } else if let d = v as? Data, let s = String(data: d, encoding: .utf8) { out.append(s) }
                }
            }
            if let s = it.attributedContentText?.string, !s.isEmpty { out.append(s) }
        }
        /* الرابط أول، والنص بعده */
        out.sort { a, b in a.hasPrefix("http") && !b.hasPrefix("http") }
        if let m = out.first(where: { looksLikePlace($0) }) { return String(m.prefix(1200)) }
        return ""
    }
    private func looksLikePlace(_ s: String) -> Bool {
        let p = "(goo\\.gl/|google\\.[a-z.]+/(maps|\\?)|maps\\.google|maps\\.apple|waze\\.com|geo:|wasmii\\.com/garmin|[0-9٠-٩]{1,3}[.٫][0-9٠-٩]{3,}|[0-9٠-٩]\\s*°)"
        return s.range(of: p, options: [.regularExpression, .caseInsensitive]) != nil
    }
    @objc private func tapGo() { open() }
    private func open() {
        var ok = CharacterSet.alphanumerics; ok = ok.intersection(CharacterSet(charactersIn: "\u{21}"..."\u{7E}")); ok.insert(charactersIn: "-._~")
        guard let q = text.addingPercentEncoding(withAllowedCharacters: ok), let url = URL(string: "wasmii://garmin.html#q=" + q) else { return }
        var r: UIResponder? = self
        while let x = r {
            if let a = x as? UIApplication { a.open(url, options: [:]) { [weak self] y in if y { self?.done() } else { self?.manual() } }; return }
            r = x.next
        }
        manual()
    }
    /* إذا آبل ما سمحت نفتح التطبيق من هنا: ننسخ الموقع ويلصقه بالبحث */
    private func manual() {
        UIPasteboard.general.string = text
        head.text = "نسخنا لك الموقع"
        body.text = "افتح وسمي ثم درب وسمي، والصقه في خانة البحث"
        go.setTitle("جرّب فتح وسمي", for: .normal); go.isHidden = false; shut.setTitle("إغلاق", for: .normal)
    }
    @objc private func done() { extensionContext?.completeRequest(returningItems: nil) }
}
