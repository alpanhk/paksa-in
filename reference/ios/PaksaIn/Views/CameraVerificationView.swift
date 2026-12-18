import SwiftUI

// Mockup dengan dua sampel berlabel. Tidak meminta izin kamera atau menilai foto pribadi.
struct CameraVerificationView: View {
    let habit: Habit
    let level: Strictness
    let onBack: () -> Void
    let onVerified: () -> Void
    @State private var coffee = false
    @State private var scanning = false
    @State private var failed = false
    @State private var flash = false

    private var rejection: String {
        switch level {
        case .lembut: return "Buktinya belum pas. Yuk, coba lagi!"
        case .sarkas: return "Es kopi lagi? Ini misi, bukan pesanan kafe, bestie."
        case .psycho: return "ITU KOPI! Bawa bukti yang bener, WOY!"
        }
    }
    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            GeometryReader { proxy in
                Image(coffee ? "kopi-susu" : habit.kind.sample)
                    .resizable().scaledToFill()
                    .frame(width: proxy.size.width, height: proxy.size.height)
                    .clipped().brightness(flash ? 0.16 : 0)
            }.ignoresSafeArea()
            VStack(spacing: 12) {
                HStack {
                    Button(action: onBack) { Image(systemName: "xmark") }
                        .accessibilityLabel("Kembali ke alarm")
                    Spacer()
                    Text("Verifikasi \(habit.name)").font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                    Spacer()
                    Button { flash.toggle() } label: { Image(systemName: flash ? "bolt.slash.fill" : "bolt.fill") }
                        .accessibilityLabel("Lampu kilat")
                }
                .buttonStyle(.bordered).buttonBorderShape(.circle).foregroundStyle(.white).tint(.white)
                .shadow(radius: 4)
                Spacer()
                RoundedRectangle(cornerRadius: 23)
                    .stroke(.white, style: StrokeStyle(lineWidth: 4, lineCap: .round, dash: [70, 151], dashPhase: 35))
                    .frame(width: 230, height: 230).shadow(radius: 5)
                Spacer()
                VStack(spacing: 14) {
                    if scanning {
                        HStack {
                            ProgressView().controlSize(.large)
                            Text(habit.kind == .food ? "Menganalisis gizi..." : "Memeriksa bukti...").font(.title3.bold())
                        }
                        Text("Emak-AI lagi ngecek. Jangan ngeles dulu!")
                    } else {
                        Text(failed ? rejection : "Bukti contoh · Simulasi").font(.headline)
                        Button {
                            scanning = true
                        } label: {
                            Label(failed ? "Coba Lagi" : "Verifikasi Bukti", systemImage: habit.mission.symbol)
                                .frame(maxWidth: .infinity)
                        }.buttonStyle(.borderedProminent).controlSize(.large).tint(level.accent)
                        Button(coffee ? "Ganti ke bukti yang benar" : "Tes pakai kopi susu") {
                            coffee.toggle()
                            failed = false
                        }
                    }
                    if habit.kind == .food {
                        Text("☕ Kopi susu bukan makan siang!").font(.footnote.bold())
                            .padding(10).background(Color.orange.opacity(0.25), in: Capsule())
                    }
                }
                .multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(20)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24))
            }.padding(18)
        }
        .preferredColorScheme(.light)
        .task(id: scanning) {
            guard scanning else { return }
            try? await Task.sleep(for: .seconds(habit.mission == .video ? 3 : 1.6))
            guard !Task.isCancelled else { return }
            if coffee { failed = true; scanning = false }
            else { onVerified() }
        }
    }
}

#Preview("Bukti Makan Siang") {
    CameraVerificationView(habit: .lunch, level: .sarkas, onBack: {}, onVerified: {})
}
