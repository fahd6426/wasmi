import SwiftUI

// نفس حساب مواسم التطبيق (seasons-data.js): كله داخل الجوال وبدون نت
struct Season { let n: String; let m: Int; let d: Int; let img: String }
let SEASONS: [Season] = [
  Season(n: "الوسم", m: 10, d: 12, img: "w_rules"), Season(n: "المربعانية", m: 12, d: 3, img: "w_mw"),
  Season(n: "الشبط", m: 1, d: 12, img: "w_fire"), Season(n: "العقارب", m: 2, d: 7, img: "w_green"),
  Season(n: "الحميمين", m: 3, d: 18, img: "w_green"), Season(n: "الذراعين", m: 4, d: 13, img: "w_places"),
  Season(n: "الثريا", m: 5, d: 9, img: "w_places"), Season(n: "التويبع", m: 6, d: 17, img: "w_places"),
  Season(n: "الجوزاء", m: 6, d: 30, img: "w_places"), Season(n: "المرزم", m: 7, d: 26, img: "w_places"),
  Season(n: "الكليبين", m: 8, d: 8, img: "w_places"), Season(n: "سهيل", m: 8, d: 20, img: "w_places"),
]
struct SeasonNow { let name: String; let next: String; let day: Int; let len: Int; let left: Int; let img: String
  var frac: Double { Double(day) / Double(max(len, 1)) } }

func seasonNow(_ date: Date, _ tz: TimeZone = .current) -> SeasonNow {
  var c = Calendar(identifier: .gregorian); c.timeZone = tz
  let t = c.startOfDay(for: date), y = c.component(.year, from: t)
  func st(_ i: Int, _ y: Int) -> Date { c.date(from: DateComponents(year: y, month: SEASONS[i].m, day: SEASONS[i].d))! }
  func days(_ a: Date, _ b: Date) -> Int { c.dateComponents([.day], from: a, to: b).day! }
  var cur = 0, cs = Date.distantPast
  for i in SEASONS.indices { for yy in [y - 1, y] { let d = st(i, yy); if d <= t && d > cs { cur = i; cs = d } } }
  let nx = (cur + 1) % SEASONS.count, sy = c.component(.year, from: cs)
  var ns = st(nx, sy); if ns <= cs { ns = st(nx, sy + 1) }
  return SeasonNow(name: SEASONS[cur].n, next: SEASONS[nx].n, day: days(cs, t) + 1, len: days(cs, ns), left: days(t, ns), img: SEASONS[cur].img)
}
func ar(_ n: Int) -> String { String(String(n).map { c in Character(UnicodeScalar(0x0660 + UInt32(c.wholeNumberValue ?? 0))!) }) }
func leftText(_ s: SeasonNow) -> String { "باقي على \(s.next) " + (s.left == 1 ? "يوم" : s.left == 2 ? "يومين" : ar(s.left) + (s.left <= 10 ? " أيام" : " يوم")) }
func dayText(_ s: SeasonNow) -> String { "اليوم \(ar(s.day)) من \(ar(s.len))" }

let SAND = Color(red: 0.98, green: 0.953, blue: 0.902), HONEY = Color(red: 0.878, green: 0.71, blue: 0.435), DARK = Color(red: 0.102, green: 0.051, blue: 0.024)
func tj(_ s: CGFloat, _ bold: Bool = true) -> Font { .custom(bold ? "Tajawal-ExtraBold" : "Tajawal-Medium", fixedSize: s) }

struct Bar: View { let f: Double
  var body: some View { GeometryReader { g in ZStack(alignment: .leading) { Capsule().fill(SAND.opacity(0.25)); Capsule().fill(HONEY).frame(width: max(6, g.size.width * f)) } }.frame(height: 6) } }

struct SmallView: View { let s: SeasonNow
  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      Text("وسمي").font(tj(13)).foregroundStyle(HONEY)
      Spacer(minLength: 0)
      Text(s.name).font(tj(30)).foregroundStyle(SAND).lineLimit(1).minimumScaleFactor(0.6)
      Text(dayText(s)).font(tj(14, false)).foregroundStyle(SAND).padding(.bottom, 7)
      Bar(f: s.frac)
      Text(leftText(s)).font(tj(12, false)).foregroundStyle(SAND.opacity(0.85)).lineLimit(1).minimumScaleFactor(0.7).padding(.top, 7)
    }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).environment(\.layoutDirection, .rightToLeft)
  } }
struct MediumView: View { let s: SeasonNow
  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      Text("وسمي").font(tj(14)).foregroundStyle(HONEY)
      Spacer(minLength: 0)
      Text(s.name).font(tj(38)).foregroundStyle(SAND).lineLimit(1).minimumScaleFactor(0.6).padding(.bottom, 4)
      HStack { Text(dayText(s)); Spacer(); Text(leftText(s)) }.font(tj(15, false)).foregroundStyle(SAND).lineLimit(1).minimumScaleFactor(0.7).padding(.bottom, 9)
      Bar(f: s.frac)
    }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).environment(\.layoutDirection, .rightToLeft)
  } }
struct LockView: View { let s: SeasonNow
  var body: some View {
    VStack(alignment: .leading, spacing: 1) {
      Text(s.name).font(tj(18)).lineLimit(1)
      Text(dayText(s)).font(tj(14, false)).lineLimit(1)
      Text(leftText(s)).font(tj(13, false)).lineLimit(1).minimumScaleFactor(0.7)
    }.frame(maxWidth: .infinity, alignment: .leading).environment(\.layoutDirection, .rightToLeft)
  } }
struct Backdrop: View { let img: Image?
  var body: some View {
    ZStack { DARK
      if let img { GeometryReader { g in img.resizable().scaledToFill().frame(width: g.size.width, height: g.size.height).clipped() } }
      LinearGradient(colors: [DARK.opacity(0.35), DARK.opacity(0.45), DARK.opacity(0.88)], startPoint: .top, endPoint: .bottom) }
  } }
