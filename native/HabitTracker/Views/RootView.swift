import SwiftUI
import Combine

private let green = Color(red: 0.26, green: 0.65, blue: 0.43)
private let panel = Color(uiColor: .secondarySystemGroupedBackground)
private let background = Color(uiColor: .systemGroupedBackground)

struct RootView: View {
    @EnvironmentObject private var store: HabitStore
    @Environment(\.scenePhase) private var scenePhase
    @State private var tab = 0
    @State private var showingAdd = false
    @State private var showingSettings = false

    var body: some View {
        TabView(selection: $tab) {
            NavigationStack {
                TodayView(add: { showingAdd = true })
                    .navigationTitle("Today")
                    .toolbar {
                        ToolbarItem(placement: .topBarTrailing) {
                            Button { showingSettings = true } label: { Image(systemName: "gearshape") }
                            .accessibilityLabel("Settings")
                        }
                    }
            }
            .tabItem { Label("Today", systemImage: "house") }.tag(0)
            NavigationStack {
                HistoryView().navigationTitle("History")
            }
            .tabItem { Label("History", systemImage: "calendar") }.tag(1)
            NavigationStack {
                ProgressViewScreen().navigationTitle("Progress")
            }
            .tabItem { Label("Progress", systemImage: "chart.bar.xaxis") }.tag(2)
        }
        .sheet(isPresented: $showingAdd) { AddHabitView() }
        .sheet(isPresented: $showingSettings) { SettingsView() }
        .onChange(of: scenePhase) { _, phase in if phase == .active { store.refreshDay() } }
        .onReceive(Timer.publish(every: 30, on: .main, in: .common).autoconnect()) { _ in store.refreshDay() }
        .alert("Habit Tracker", isPresented: Binding(get: { store.errorMessage != nil }, set: { if !$0 { store.errorMessage = nil } })) {
            Button("OK", role: .cancel) { store.errorMessage = nil }
        } message: { Text(store.errorMessage ?? "") }
    }
}

struct TodayView: View {
    @EnvironmentObject private var store: HabitStore
    let add: () -> Void
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                Text(DayKey.label(store.today)).font(.subheadline).foregroundStyle(.secondary)
                if store.readOnly { Text("Local test data is read-only.").font(.footnote).foregroundStyle(.red) }
                let summary = store.data.summary(on: store.today)
                HStack(spacing: 20) {
                    VStack(alignment: .leading, spacing: 7) {
                        Text(summary.total > 0 && summary.completed == summary.total ? "All done!" : "Today's habits")
                            .font(.title2.bold())
                        Text("\(summary.completed) of \(summary.total) completed").foregroundStyle(.secondary)
                    }
                    Spacer()
                    ZStack {
                        Circle().stroke(green.opacity(0.15), lineWidth: 7)
                        Circle().trim(from: 0, to: summary.fraction).stroke(green, style: StrokeStyle(lineWidth: 7, lineCap: .round))
                            .rotationEffect(.degrees(-90))
                        Text("\(summary.completed)/\(summary.total)").font(.headline.monospacedDigit())
                    }
                    .frame(width: 76, height: 76)
                    .accessibilityHidden(true)
                }
                .padding(20).background(green.opacity(0.12), in: RoundedRectangle(cornerRadius: 22))

                ForEach(HabitGroup.allCases) { group in
                    let habits = store.data.due(on: store.today).filter { $0.group == group }
                    if !habits.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            HStack {
                                Label(group.rawValue, systemImage: group == .morning ? "sunrise" : group == .evening ? "moon" : "sun.max")
                                    .font(.headline)
                                Spacer()
                                Text("\(habits.filter { store.data.isComplete($0, day: store.today) }.count)/\(habits.count)")
                                    .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                            }
                            ForEach(habits) { habit in
                                HabitRow(habit: habit, done: store.data.isComplete(habit, day: store.today)) { store.toggle(habit.id) }
                                    .disabled(store.readOnly)
                            }
                        }
                    }
                }
                if store.data.habits.isEmpty {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Start small").font(.headline)
                        Text("Add your first habit to build a daily routine.").foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading).padding(18)
                    .background(panel, in: RoundedRectangle(cornerRadius: 18))
                }
                Button(action: add) { Label("Add a habit", systemImage: "plus.circle").font(.headline).frame(maxWidth: .infinity) }
                    .buttonStyle(.borderedProminent).controlSize(.large).disabled(store.readOnly)
                Text("Native Alpha 1 · Test data only").font(.caption).foregroundStyle(.secondary).frame(maxWidth: .infinity)
            }
            .padding(20)
        }
        .background(background)
    }
}

struct HabitRow: View {
    let habit: Habit
    let done: Bool
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            HStack(spacing: 13) {
                Image(systemName: done ? "checkmark.circle.fill" : "circle")
                    .font(.system(size: 24)).foregroundStyle(done ? green : Color.secondary)
                Text(habit.name).font(.body.weight(.medium)).strikethrough(done)
                    .foregroundStyle(done ? Color.secondary : Color.primary)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 15).padding(.vertical, 16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(panel, in: RoundedRectangle(cornerRadius: 15))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(habit.name)
        .accessibilityValue(done ? "Completed" : "Not completed")
        .accessibilityHint("Toggles today's completion")
    }
}

struct AddHabitView: View {
    @EnvironmentObject private var store: HabitStore
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var group: HabitGroup = .general
    var body: some View {
        NavigationStack {
            Form {
                Section("Habit") {
                    TextField("Read 10 pages", text: $name)
                    Picker("Category", selection: $group) {
                        ForEach(HabitGroup.allCases) { Text($0.rawValue).tag($0) }
                    }
                    Text("Frequency: Every day").foregroundStyle(.secondary)
                }
                Section { Text("Alpha 1 supports daily yes/no habits. Other habit types will follow in the next phase.").font(.footnote) }
                if let error = store.errorMessage { Text(error).font(.footnote).foregroundStyle(.red) }
            }
            .navigationTitle("New habit")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { if store.add(name: name, group: group) { dismiss() } }
                        .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || name.count > 100)
                }
            }
        }
    }
}

struct HistoryView: View {
    @EnvironmentObject private var store: HabitStore
    var body: some View {
        List {
            ForEach(DayKey.recent(14), id: \.self) { day in
                let summary = store.data.summary(on: day)
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(DayKey.label(day))
                        Text(summary.total == 0 ? "No habits scheduled" : "\(summary.completed) of \(summary.total) completed")
                            .font(.caption).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Image(systemName: summary.total > 0 && summary.completed == summary.total ? "checkmark.circle.fill" : "circle")
                        .foregroundStyle(summary.total > 0 && summary.completed == summary.total ? green : Color.secondary)
                        .accessibilityHidden(true)
                }
            }
        }
        .listStyle(.insetGrouped)
    }
}

struct ProgressViewScreen: View {
    @EnvironmentObject private var store: HabitStore
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                let week = store.data.summary(days: DayKey.recent(7))
                let month = store.data.summary(days: DayKey.recent(30))
                metric("Last 7 days", week)
                metric("Last 30 days", month)
                VStack(alignment: .leading, spacing: 12) {
                    Text("Last 7 days").font(.headline)
                    HStack(alignment: .bottom, spacing: 12) {
                        ForEach(Array(DayKey.recent(7).reversed()), id: \.self) { day in
                            let result = store.data.summary(on: day)
                            VStack(spacing: 7) {
                                ZStack(alignment: .bottom) {
                                    RoundedRectangle(cornerRadius: 5).fill(green.opacity(0.14))
                                    RoundedRectangle(cornerRadius: 5).fill(green).frame(height: CGFloat(76 * result.fraction))
                                }.frame(height: 76)
                                Text(String(day.suffix(2))).font(.caption2).foregroundStyle(.secondary)
                            }
                            .frame(maxWidth: .infinity)
                            .accessibilityLabel(DayKey.label(day))
                            .accessibilityValue("\(result.completed) of \(result.total)")
                        }
                    }
                }.padding(18).background(panel, in: RoundedRectangle(cornerRadius: 18))
            }.padding(20)
        }
        .background(background)
    }
    private func metric(_ title: String, _ summary: DaySummary) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title).font(.subheadline).foregroundStyle(.secondary)
            Text(summary.total == 0 ? "—" : "\(Int((summary.fraction * 100).rounded()))%").font(.largeTitle.bold().monospacedDigit())
            Text("\(summary.completed) of \(summary.total) completed").font(.caption)
        }
        .frame(maxWidth: .infinity, alignment: .leading).padding(18)
        .background(panel, in: RoundedRectangle(cornerRadius: 18))
    }
}

struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            List {
                Section("About") {
                    LabeledContent("Version", value: "1.0 Alpha 1")
                    LabeledContent("Storage", value: "Local test data")
                }
                Section("Coming next") {
                    Text("All seven habit types, schedules, streaks and PWA backup import")
                    Text("Apple Health and native reminders")
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
        }
    }
}
