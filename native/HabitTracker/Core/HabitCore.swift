import Foundation

// Alpha 1 schema is intentionally separate from the production PWA.
enum HabitGroup: String, Codable, CaseIterable, Identifiable {
    case morning = "Morning", general = "General", evening = "Evening"
    var id: String { rawValue }
}

struct Habit: Codable, Identifiable, Equatable {
    let id: UUID
    let name: String
    let group: HabitGroup
    let created: String
}

enum HabitError: LocalizedError {
    case invalidName, invalidDate, invalidData, missingHabit
    var errorDescription: String? {
        switch self {
        case .invalidName: return "Enter a name between 1 and 100 characters."
        case .invalidDate: return "Invalid habit date."
        case .invalidData: return "The local test data has an unsupported or invalid format."
        case .missingHabit: return "This habit is no longer available."
        }
    }
}

enum DayKey {
    static func calendar(timeZone: TimeZone = .autoupdatingCurrent) -> Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timeZone
        return calendar
    }
    static func key(for date: Date = Date(), calendar: Calendar = DayKey.calendar()) -> String {
        let c = calendar.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
    static func date(for key: String, calendar: Calendar = DayKey.calendar()) -> Date? {
        let parts = key.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 3, parts[0].count == 4, parts[1].count == 2, parts[2].count == 2,
              let year = Int(parts[0]), let month = Int(parts[1]), let day = Int(parts[2]),
              year >= 2000, year <= 9999,
              let date = calendar.date(from: DateComponents(year: year, month: month, day: day, hour: 12)),
              self.key(for: date, calendar: calendar) == key else { return nil }
        return date
    }
    static func recent(_ count: Int, through end: Date = Date(), calendar: Calendar = DayKey.calendar()) -> [String] {
        guard count > 0 else { return [] }
        let noon = calendar.date(bySettingHour: 12, minute: 0, second: 0, of: end) ?? end
        return (0..<count).compactMap { offset in
            calendar.date(byAdding: .day, value: -offset, to: noon).map { key(for: $0, calendar: calendar) }
        }
    }
    static func label(_ key: String) -> String {
        guard let d = date(for: key) else { return key }
        return d.formatted(.dateTime.weekday(.wide).month(.abbreviated).day().locale(Locale(identifier: "en_US")))
    }
}

struct DaySummary: Equatable {
    let completed: Int
    let total: Int
    var fraction: Double { total == 0 ? 0 : Double(completed) / Double(total) }
}

struct HabitData: Codable, Equatable {
    var schema = 1
    var habits: [Habit] = []
    var checks: [String: Set<UUID>] = [:]

    func due(on day: String) -> [Habit] { habits.filter { $0.created <= day } }
    func isComplete(_ habit: Habit, day: String) -> Bool {
        habit.created <= day && checks[day, default: []].contains(habit.id)
    }
    func summary(on day: String) -> DaySummary {
        let due = due(on: day)
        return DaySummary(completed: due.filter { isComplete($0, day: day) }.count, total: due.count)
    }
    func summary(days: [String]) -> DaySummary {
        days.map { summary(on: $0) }.reduce(DaySummary(completed: 0, total: 0)) {
            DaySummary(completed: $0.completed + $1.completed, total: $0.total + $1.total)
        }
    }
    mutating func add(name: String, group: HabitGroup, day: String) throws {
        let cleaned = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleaned.isEmpty, cleaned.count <= 100 else { throw HabitError.invalidName }
        guard DayKey.date(for: day) != nil else { throw HabitError.invalidDate }
        habits.append(Habit(id: UUID(), name: cleaned, group: group, created: day))
    }
    mutating func toggle(_ id: UUID, day: String, today: String) throws {
        guard DayKey.date(for: day) != nil, day <= today else { throw HabitError.invalidDate }
        guard let habit = habits.first(where: { $0.id == id }), habit.created <= day else { throw HabitError.missingHabit }
        if checks[day, default: []].contains(id) {
            checks[day]?.remove(id)
            if checks[day]?.isEmpty == true { checks.removeValue(forKey: day) }
        } else { checks[day, default: []].insert(id) }
    }
    func validated() throws -> HabitData {
        guard schema == 1, Set(habits.map(\.id)).count == habits.count,
              habits.allSatisfy({ !$0.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
                $0.name.count <= 100 && DayKey.date(for: $0.created) != nil }) else { throw HabitError.invalidData }
        let byID = Dictionary(uniqueKeysWithValues: habits.map { ($0.id, $0) })
        for (day, ids) in checks {
            guard DayKey.date(for: day) != nil,
                  ids.allSatisfy({ id in byID[id].map { $0.created <= day } ?? false }) else { throw HabitError.invalidData }
        }
        return self
    }
}

struct HabitFile {
    let url: URL
    func load() throws -> HabitData {
        guard FileManager.default.fileExists(atPath: url.path) else { return HabitData() }
        return try JSONDecoder().decode(HabitData.self, from: Data(contentsOf: url)).validated()
    }
    func save(_ data: HabitData) throws {
        _ = try data.validated()
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        try encoder.encode(data).write(to: url, options: .atomic)
    }
}
