import WidgetKit
import SwiftUI
import UIKit

struct SeasonEntry: TimelineEntry { let date: Date; let s: SeasonNow }
struct SeasonProvider: TimelineProvider {
  func placeholder(in context: Context) -> SeasonEntry { SeasonEntry(date: Date(), s: seasonNow(Date())) }
  func getSnapshot(in context: Context, completion: @escaping (SeasonEntry) -> Void) { completion(placeholder(in: context)) }
  func getTimeline(in context: Context, completion: @escaping (Timeline<SeasonEntry>) -> Void) {
    let now = Date(), c = Calendar.current, t = c.startOfDay(for: now)
    var e = [SeasonEntry(date: now, s: seasonNow(now))]
    for i in 1...10 { if let d = c.date(byAdding: .day, value: i, to: t) { e.append(SeasonEntry(date: d, s: seasonNow(d))) } }
    completion(Timeline(entries: e, policy: .atEnd))
  }
}
struct SeasonWidgetView: View {
  @Environment(\.widgetFamily) var fam
  let e: SeasonEntry
  var pic: Image? { Bundle.main.path(forResource: e.s.img, ofType: "jpg").flatMap { UIImage(contentsOfFile: $0) }.map { Image(uiImage: $0) } }
  var body: some View {
    Group {
      switch fam {
      case .accessoryInline: Text("\(e.s.name) · \(dayText(e.s))")
      case .accessoryCircular: Gauge(value: e.s.frac) { Text("يوم") } currentValueLabel: { Text(ar(e.s.day)) }.gaugeStyle(.accessoryCircularCapacity)
      case .accessoryRectangular: LockView(s: e.s)
      case .systemMedium: MediumView(s: e.s)
      default: SmallView(s: e.s)
      }
    }
    .containerBackground(for: .widget) { if fam == .systemSmall || fam == .systemMedium { Backdrop(img: pic) } }
    .widgetURL(URL(string: "wasmii:///seasons.html"))
  }
}
@main struct WasmiSeasonWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "WasmiSeason", provider: SeasonProvider()) { SeasonWidgetView(e: $0) }
      .configurationDisplayName("موسم البر").description("وش الموسم اليوم وكم باقي على اللي بعده")
      .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular, .accessoryInline])
  }
}
