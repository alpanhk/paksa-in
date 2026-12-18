import AVFoundation
import Combine
import SwiftUI

struct AlarmOverlayView: View {
    let model: DayViewModel
    let habit: Habit
    var preview = false

    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var player: AVAudioPlayer?
    @State private var now = Date()
    @State private var deadline = Date().addingTimeInterval(180)
    @State private var snoozed = false
    @State private var reported = false
    @State private var fined = false
    @State private var camera = false
    @State private var pulse = false
    private let tick = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    private var left: Int { max(0, Int(ceil(deadline.timeIntervalSince(now)))) }
    private var timerText: String { String(format: "%02d:%02d", left / 60, left % 60) }
    private var extreme: Bool { model.level == .psycho }
    private var snoozes: Int {
        let used = model.day.habits.first(where: { $0.id == habit.id })?.snoozes ?? 0
        return max(0, model.level.maxSnoozes - used)
    }
    private var contact: String { model.day.contact.isEmpty ? "Mama" : model.day.contact }

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            Circle().fill(RadialGradient(colors: [model.level.accent.opacity(0.64), .clear], center: .center, startRadius: 1, endRadius: 310))
                .frame(width: 580, height: 580).offset(y: -110)
                .scaleEffect(pulse ? 1.08 : 0.94)
                .frame(width: 1, height: 1)
            VStack(spacing: 16) {
                Label(islandText, systemImage: "alarm.fill").font(.subheadline.bold())
                    .lineLimit(1).minimumScaleFactor(0.75).monospacedDigit()
                    .padding(.horizontal, 16).padding(.vertical, 10).background(.black, in: Capsule())
                    .overlay(Capsule().stroke(model.level.accent))
                Spacer(minLength: 0)
                VStack(spacing: 6) {
                    Label(habit.name, systemImage: "alarm.fill").font(.title2.bold()).lineLimit(1)
                    Text("Misi wajib: \(habit.mission.rawValue)").font(.subheadline)
                }
                Text(snoozed ? timerText : (preview ? "12:33" : habit.clock))
                    .font(.system(size: 120, weight: .heavy)).tracking(-5).monospacedDigit()
                    .minimumScaleFactor(0.45).lineLimit(1)
                Text(snoozed ? "Istirahat sebentar. Emak bakal balik!" : model.level.reminder(for: habit.kind))
                    .font(.system(size: 39, weight: .heavy, design: .rounded)).italic()
                    .minimumScaleFactor(0.55).lineLimit(4).multilineTextAlignment(.center)
                    .opacity(pulse ? 1 : 0.9)
                Spacer(minLength: 0)
                if snoozed {
                    action("Bunyikan Sekarang", symbol: "bell.fill") { resume(at: Date()) }
                } else {
                    rules
                    action(habit.mission == .selfie ? "Foto Selfie + Makanan" : habit.mission.rawValue,
                           symbol: habit.mission.symbol) { camera = true }
                    if extreme {
                        Button(fined ? "Denda simulasi tercatat" : "Saya mengaku malas (Denda Rp5.000)") {
                            fined = true
                            model.record("\(habit.name) · Denda simulasi Rp5.000")
                        }.disabled(fined).underline()
                    } else if snoozes > 0 {
                        Button(model.level == .lembut ? "Tunda 5 menit (\(snoozes)× lagi)" : "Iya deh, aku emang pemalas") {
                            model.snooze(habit)
                            now = Date()
                            deadline = now.addingTimeInterval(300)
                            snoozed = true
                            player?.pause()
                        }.underline()
                    } else {
                        Text("Jatah snooze habis. Buktikan sekarang!").font(.footnote)
                    }
                }
            }
            .padding(.horizontal, 20).padding(.vertical, 10).foregroundStyle(.white).tint(.white)
            if camera {
                CameraVerificationView(habit: habit, level: model.level, onBack: { camera = false }) {
                    player?.stop()
                    model.finish(habit)
                    dismiss()
                }
            }
        }
        .preferredColorScheme(extreme ? .dark : nil)
        .interactiveDismissDisabled()
        .onAppear {
            deadline = Date().addingTimeInterval(preview ? 135 : 180)
            if !reduceMotion {
                withAnimation(.easeInOut(duration: 1.2).repeatForever(autoreverses: true)) { pulse = true }
            }
            playTone()
        }
        .onReceive(tick) { date in
            now = date
            guard date >= deadline else { return }
            if snoozed { resume(at: date) }
            else if extreme && !reported {
                reported = true
                // Simulasi saja: tidak mengirim apa pun ke luar perangkat.
                model.record("Draf Cepu ke \(contact): \(habit.name) telat 3 menit!")
            }
        }
        .onDisappear { player?.stop() }
    }

    private var islandText: String {
        if snoozed { return "Ditunda · \(timerText)" }
        if extreme { return reported ? "Draf Cepu siap" : "Cepu ke \(contact) dlm \(timerText)" }
        return "Mode \(model.level.rawValue) · \(snoozes)× snooze"
    }
    private var rules: some View {
        VStack(alignment: .leading, spacing: 8) {
            Label(extreme ? "Mode Cepu Aktif" : "Mode \(model.level.rawValue)",
                  systemImage: extreme ? "paperplane.fill" : "alarm").font(.headline)
            if extreme {
                Text(reported ? "Waktu habis! Lihat draf di Hukuman." : "Kalau masih ngeles dalam \(timerText), Emak bikin draf laporan buat \(contact).")
                    .monospacedDigit()
            } else { Text(model.level.subtitle) }
        }
        .font(.subheadline).frame(maxWidth: .infinity, alignment: .leading).padding()
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
    }
    private func action(_ text: String, symbol: String, perform: @escaping () -> Void) -> some View {
        Button(action: perform) {
            HStack {
                Image(systemName: symbol).foregroundStyle(model.level.accent).font(.title)
                Text(text).font(.title3.bold()).foregroundStyle(.black)
            }.lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: .infinity)
                .padding(.vertical, 17).background(.white, in: Capsule())
                .shadow(color: model.level.accent.opacity(0.8), radius: 17)
        }.buttonStyle(.plain)
    }
    private func resume(at date: Date) {
        now = date
        deadline = date.addingTimeInterval(180)
        snoozed = false
        player?.play()
    }
    private func playTone() {
        guard !preview, let url = Bundle.main.url(forResource: habit.tone.resource, withExtension: "wav") else { return }
        player = try? AVAudioPlayer(contentsOf: url)
        player?.numberOfLoops = -1
        player?.volume = 0.3
        player?.play()
    }
}

#Preview("Alarm Psycho · simulasi senyap") {
    AlarmOverlayView(model: DayViewModel(example: .psycho), habit: .lunch, preview: true)
}
