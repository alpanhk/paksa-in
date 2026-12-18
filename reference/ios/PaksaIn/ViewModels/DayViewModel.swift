import Foundation
import Observation

struct Day: Codable {
    var date = Date()
    var level: Strictness = .sarkas
    var habits = Habit.examples
    var contact = "Mama"
    var phone = ""
    var history: [String] = []
}

@Observable final class DayViewModel {
    // Preview tidak membaca atau menimpa data aplikasi di perangkat.
    private let defaults: UserDefaults?
    private let key = "paksa-in.day.v1"
    var ringing: Habit?
    var day: Day {
        didSet {
            if let data = try? JSONEncoder().encode(day) { defaults?.set(data, forKey: key) }
        }
    }

    init(example: Strictness? = nil) {
        if let example {
            defaults = nil
            day = Day(level: example)
        } else {
            defaults = .standard
            if let raw = UserDefaults.standard.data(forKey: "paksa-in.day.v1"),
               let restored = try? JSONDecoder().decode(Day.self, from: raw) {
                day = restored
            } else {
                day = Day()
            }
        }
        startNewDayIfNeeded()
    }

    var level: Strictness { day.level }
    var pending: [Habit] { day.habits.filter { !$0.done } }
    var percent: Int {
        let counted = day.habits.filter { $0.kind != .sleep && ($0.enabled || $0.done) }
        guard !counted.isEmpty else { return 0 }
        return Int((100.0 * Double(counted.filter(\.done).count) / Double(counted.count)).rounded())
    }
    func count(_ kind: HabitKind) -> (done: Int, total: Int) {
        let jobs = day.habits.filter { $0.kind == kind && ($0.enabled || $0.done) }
        return (jobs.filter(\.done).count, jobs.count)
    }
    func startNewDayIfNeeded() {
        guard !Calendar.current.isDateInToday(day.date) else { return }
        day.date = .now
        for index in day.habits.indices {
            day.habits[index].done = false
            day.habits[index].snoozes = 0
        }
    }
    func save(_ habit: Habit) {
        day.habits.removeAll { $0.id == habit.id }
        day.habits.append(habit)
        day.habits.sort { $0.clock < $1.clock }
    }
    func setEnabled(_ habit: Habit, _ enabled: Bool) {
        guard let index = day.habits.firstIndex(where: { $0.id == habit.id }) else { return }
        day.habits[index].enabled = enabled
    }
    func record(_ text: String) { day.history.insert(text, at: 0) }
    func snooze(_ habit: Habit) {
        guard let index = day.habits.firstIndex(where: { $0.id == habit.id }),
              day.habits[index].snoozes < level.maxSnoozes else { return }
        day.habits[index].snoozes += 1
        record("\(habit.name) · nunda 5 menit")
    }
    func finish(_ habit: Habit) {
        if let index = day.habits.firstIndex(where: { $0.id == habit.id }) {
            day.habits[index].done = true
        }
        ringing = nil
    }
}
