import SwiftUI
import AppKit
import CoreText
@main struct P { @MainActor static func main() {
  for w in ["500","800"] { CTFontManagerRegisterFontsForURL(URL(fileURLWithPath: "widget/res/Tajawal-\(w).ttf") as CFURL, .process, nil) }
  var c = Calendar(identifier: .gregorian); let tz = TimeZone(identifier: "Asia/Riyadh")!; c.timeZone = tz
  func d(_ y: Int, _ m: Int, _ q: Int) -> Date { c.date(from: DateComponents(year: y, month: m, day: q, hour: 13))! }
  var x = d(2026, 12, 1); for _ in 0..<800 { let s = seasonNow(x, tz); print("D", c.component(.year, from: x), c.component(.month, from: x), c.component(.day, from: x), s.name, s.day, s.len, s.left); x = c.date(byAdding: .day, value: 1, to: x)! }
  func shot<V: View>(_ v: V, _ n: String) { ImageRenderer(content: v).render { size, draw in
    let c = CGContext(data: nil, width: Int(size.width * 3), height: Int(size.height * 3), bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    c.scaleBy(x: 3, y: 3); draw(c); let b = NSBitmapImageRep(cgImage: c.makeImage()!); try! b.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "prev/\(n).png")) } }
  for (i, q) in [d(2026,12,29), d(2027,1,11), d(2027,2,1), d(2027,4,1)].enumerated() { let s = seasonNow(q, tz); let im = NSImage(contentsOfFile: "widget/res/\(s.img).jpg").map { Image(nsImage: $0) }
    shot(SmallView(s: s).padding(16).frame(width: 158, height: 158).background(Backdrop(img: im)).clipShape(RoundedRectangle(cornerRadius: 24)), "s\(i)")
    shot(MediumView(s: s).padding(16).frame(width: 338, height: 158).background(Backdrop(img: im)).clipShape(RoundedRectangle(cornerRadius: 24)), "m\(i)")
    shot(LockView(s: s).foregroundStyle(.white).padding(4).frame(width: 160, height: 72).background(Color.black), "l\(i)") }
} }
