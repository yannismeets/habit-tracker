import Foundation

@main
struct CoreTests {
    static func main() throws {
        var count = 0
        func test(_ name: String, _ block: () throws -> Bool) throws {
            guard try block() else { fatalError("FAIL: \(name)") }
            count += 1
            print("PASS: \(name)")
        }

        let day = "2026-12-22"
        var data = HabitData()
        try test("Empty start") { data.habits.isEmpty && data.summary(on: day).total == 0 }
        try data.add(name: "  Read  ", group: .morning, day: day)
        let h = data.habits[0]
        try test("Trim and group") { h.name == "Read" && h.group == .morning }
        try test("No retroactive scheduling") { data.due(on: "2026-12-21").isEmpty }
        try data.toggle(h.id, day: day, today: day)
        try test("Daily completion") { data.isComplete(h, day: day) && data.summary(on: day).completed == 1 }
        try test("No carryover") { !data.isComplete(h, day: "2026-12-23") }
        try data.toggle(h.id, day: day, today: day)
        try test("Undo clears day") { data.checks[day] == nil }
        try test("Invalid name rejected") {
            do { try data.add(name: " ", group: .general, day: day); return false } catch { return true }
        }
        try test("Future toggles rejected") {
            do { try data.toggle(h.id, day: "2026-12-23", today: day); return false } catch { return true }
        }
        try test("Invalid date rejected") { DayKey.date(for: "2026-02-30") == nil }
        try test("Leap day") { DayKey.date(for: "2028-02-29") != nil }
        let calendar = DayKey.calendar(timeZone: TimeZone(identifier: "Europe/Brussels")!)
        try test("Calendar rollover across DST") {
            let end = DayKey.date(for: "2026-03-30", calendar: calendar)!
            return DayKey.recent(3, through: end, calendar: calendar) == ["2026-03-30","2026-03-29","2026-03-28"]
        }
        try data.toggle(h.id, day: day, today: day)
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: directory) }
        let file = HabitFile(url: directory.appendingPathComponent("test.json"))
        try test("No file is empty") { try file.load().habits.isEmpty }
        try file.save(data)
        try test("Atomic save and reload") { try file.load() == data }
        try test("Invalid schema rejected") {
            var broken = data
            broken.schema = 999
            do { _ = try broken.validated(); return false } catch { return true }
        }
        let corrupt = Data("invalid json".utf8)
        try corrupt.write(to: file.url)
        try test("Corrupt file not overwritten") {
            do { _ = try file.load(); return false } catch { return try Data(contentsOf: file.url) == corrupt }
        }
        print("\(count) core tests passed")
    }
}
