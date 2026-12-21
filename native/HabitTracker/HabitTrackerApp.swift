import SwiftUI
import Combine

@MainActor
final class HabitStore: ObservableObject {
    @Published private(set) var data = HabitData()
    @Published private(set) var today = DayKey.key()
    @Published private(set) var readOnly = false
    @Published var errorMessage: String?
    private let file: HabitFile?

    init() {
        do {
            let directory = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                                         appropriateFor: nil, create: true)
            let storage = HabitFile(url: directory.appendingPathComponent("HabitTrackerAlpha1/habits.json"))
            file = storage
            do { data = try storage.load() }
            catch { readOnly = true; errorMessage = "Test data could not be opened. Existing data was not overwritten." }
        } catch {
            file = nil
            readOnly = true
            errorMessage = "Test data storage is unavailable."
        }
    }

    func refreshDay() { today = DayKey.key() }

    @discardableResult
    func add(name: String, group: HabitGroup) -> Bool {
        refreshDay()
        return change { try $0.add(name: name, group: group, day: today) }
    }

    func toggle(_ id: UUID) {
        refreshDay()
        _ = change { try $0.toggle(id, day: today, today: today) }
    }

    private func change(_ operation: (inout HabitData) throws -> Void) -> Bool {
        guard !readOnly, let file else { return false }
        do {
            var next = data
            try operation(&next)
            try file.save(next)
            data = next
            return true
        } catch {
            errorMessage = "Could not save your change. " + error.localizedDescription
            return false
        }
    }
}

@main
@MainActor
struct HabitTrackerApp: App {
    @StateObject private var store = HabitStore()
    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(store)
                .tint(Color(red: 0.26, green: 0.65, blue: 0.43))
        }
    }
}
