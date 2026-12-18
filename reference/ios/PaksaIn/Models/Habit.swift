import SwiftUI

// Satu sumber untuk aksen, omelan, dan aturan snooze.
enum Strictness: String, CaseIterable, Identifiable, Codable {
    case lembut = "Lembut"
    case sarkas = "Sarkas"
    case psycho = "Psycho"

    var id: String { rawValue }
    var accent: Color {
        switch self {
        case .lembut: return Color(red: 0.03, green: 0.70, blue: 0.53)
        case .sarkas: return .orange
        case .psycho: return Color(red: 0.94, green: 0.10, blue: 0.23)
        }
    }
    var emoji: String {
        switch self {
        case .lembut: return "😇"
        case .sarkas: return "🙄"
        case .psycho: return "💀🔥"
        }
    }
    var subtitle: String {
        switch self {
        case .lembut: return "Diingetin halus kayak gebetan. Boleh snooze sampai 3×."
        case .sarkas: return "Dijulidin kalau telat. Snooze cuma 1× dan harus ngaku malas."
        case .psycho: return "Gak bisa snooze. Telat 3 menit, Emak bikin laporan buat kontakmu!"
        }
    }
    var maxSnoozes: Int {
        switch self {
        case .lembut: return 3
        case .sarkas: return 1
        case .psycho: return 0
        }
    }
    var greeting: String {
        switch self {
        case .lembut: return "Udah jaga diri\nhari ini? 😇"
        case .sarkas: return "Udah makan\nbelum, bro? 😒"
        case .psycho: return "WOY! Mana\nbuktinya?! 🔥"
        }
    }
    var caption: String {
        switch self {
        case .lembut: return "Pelan-pelan aja. Emak temenin, ya."
        case .sarkas: return "Jangan pura-pura sibuk ya. Lambungmu udah kirim protes!"
        case .psycho: return "Emak udah siap nyolek kontakmu. Jangan lama-lama!"
        }
    }
    func reminder(for kind: HabitKind) -> String {
        switch self {
        case .lembut: return "Yuk, waktunya \(kind.verb).\nAku tungguin, ya."
        case .sarkas: return "Masih sibuk?\nCoba \(kind.verb)\ndulu, bestie."
        case .psycho: return kind == .food ? "Woy! Mau mati kelaparan?!\nBuruan makan!!" : "WOY! Buruan \(kind.verb)!\nJangan ngeles!"
        }
    }
}

enum HabitKind: String, CaseIterable, Identifiable, Codable {
    case food = "Makan", water = "Minum", move = "Gerak", sleep = "Tidur"
    var id: String { rawValue }
    var icon: String {
        switch self {
        case .food: return "fork.knife"
        case .water: return "drop.fill"
        case .move: return "figure.run"
        case .sleep: return "bed.double.fill"
        }
    }
    var color: Color {
        switch self {
        case .food: return .orange
        case .water: return .blue
        case .move: return .green
        case .sleep: return .purple
        }
    }
    var sample: String {
        switch self {
        case .food: return "makan-siang"
        case .water: return "minum-air"
        case .move: return "gerak"
        case .sleep: return "tidur"
        }
    }
    var verb: String {
        switch self {
        case .food: return "makan"
        case .water: return "minum air"
        case .move: return "gerak"
        case .sleep: return "tidur"
        }
    }
}

enum Mission: String, CaseIterable, Identifiable, Codable {
    case selfie = "Selfie + Makanan", video = "Video 3 Detik", photo = "Bukti Foto"
    case sensor = "Cas HP + Lampu Mati", barcode = "Scan Barcode", gps = "Lokasi GPS"
    var id: String { rawValue }
    var symbol: String {
        switch self {
        case .selfie, .photo: return "camera.fill"
        case .video: return "video.fill"
        case .sensor: return "moon.fill"
        case .barcode: return "barcode.viewfinder"
        case .gps: return "location.fill"
        }
    }
}

enum Tone: String, CaseIterable, Identifiable, Codable {
    case classic = "Alarm Klasik", gentle = "Lonceng Lembut", siren = "Sirene Panik"
    var id: String { rawValue }
    var resource: String {
        switch self {
        case .classic: return "classic"
        case .gentle: return "gentle"
        case .siren: return "siren"
        }
    }
}

struct Habit: Codable, Identifiable {
    var id = UUID()
    var name: String
    var time: Date
    var kind: HabitKind
    var mission: Mission
    var tone: Tone = .classic
    var enabled = true
    var done = false
    var snoozes = 0

    var clock: String {
        let date = Calendar.current.dateComponents([.hour, .minute], from: time)
        return String(format: "%02d:%02d", date.hour ?? 0, date.minute ?? 0)
    }
    static func at(_ hour: Int, _ minute: Int) -> Date {
        Calendar.current.date(bySettingHour: hour, minute: minute, second: 0, of: .now) ?? .now
    }
    static let lunch = Habit(name: "Makan Siang", time: at(12, 30), kind: .food, mission: .selfie)
    static let examples: [Habit] = [
        Habit(name: "Sarapan", time: at(7, 0), kind: .food, mission: .selfie, done: true),
        Habit(name: "Air Pagi", time: at(8, 0), kind: .water, mission: .video, done: true),
        Habit(name: "Stretching Anti-Udang", time: at(9, 0), kind: .move, mission: .video, done: true),
        Habit(name: "Minum Lagi", time: at(10, 30), kind: .water, mission: .video, done: true),
        lunch,
        Habit(name: "Minum Air", time: at(14, 0), kind: .water, mission: .video),
        Habit(name: "Tidur Woy!", time: at(22, 0), kind: .sleep, mission: .sensor, tone: .gentle)
    ]
}
