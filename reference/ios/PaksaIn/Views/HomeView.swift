import SwiftUI

struct HomeView: View {
    @Bindable var model: DayViewModel
    @Environment(\.scenePhase) private var scenePhase
    @State private var tab = 0
    @State private var pickingLevel = false
    @State private var showNotice = false
    @State private var editing: Habit?
    @State private var launchAfterDismiss: Habit?

    var body: some View {
        TabView(selection: $tab) {
            dashboard.tabItem { Label("Hari Ini", systemImage: "house.fill") }.tag(0)
            missions.tabItem { Label("Misi", systemImage: "checkmark.square") }.tag(1)
            consequences.tabItem { Label("Hukuman", systemImage: "flame") }.tag(2)
            profile.tabItem { Label("Profil", systemImage: "person") }.tag(3)
        }
        .tint(model.level.accent)
        .sheet(isPresented: $pickingLevel) {
            LevelSelectorView(model: model).presentationDragIndicator(.visible)
        }
        .sheet(item: $editing, onDismiss: startTrialIfRequested) { habit in
            AlarmSettingsView(model: model, habit: habit) { updated in
                launchAfterDismiss = updated
            }
        }
        .fullScreenCover(item: $model.ringing) { habit in
            AlarmOverlayView(model: model, habit: habit).interactiveDismissDisabled()
        }
        .alert("Kabar dari Emak", isPresented: $showNotice) {
            Button("Oke") {}
        } message: {
            Text(model.pending.first(where: { $0.enabled }).map { "Setelah ini: \($0.name) jam \($0.clock). Siapkan bukti, bukan janji!" } ?? "Semua misi beres. Istirahat, ya!")
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { model.startNewDayIfNeeded() }
        }
    }

    // Tunggu editor menutup agar presentasi fullScreenCover tidak bertabrakan.
    private func startTrialIfRequested() {
        if let habit = launchAfterDismiss {
            launchAfterDismiss = nil
            model.ringing = habit
        }
    }

    private var dashboard: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HStack {
                    Image(systemName: "alarm.fill").foregroundStyle(.white).font(.title2)
                        .frame(width: 42, height: 42).background(.red.gradient, in: RoundedRectangle(cornerRadius: 12))
                    VStack(alignment: .leading, spacing: 0) {
                        Text("Paksa-In").font(.title3.bold())
                        Text("Emak-AI").font(.subheadline).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button { showNotice = true } label: {
                        Image(systemName: "bell.badge").font(.title2)
                    }.accessibilityLabel("Notifikasi")
                }
                VStack(alignment: .leading, spacing: 7) {
                    HStack(alignment: .top, spacing: 6) {
                        Text(model.pending.isEmpty ? "Misi beres!" : model.level.greeting)
                            .font(.system(size: 32, weight: .heavy, design: .rounded))
                            .minimumScaleFactor(0.7).lineLimit(2)
                        Spacer(minLength: 0)
                        Button("Mode: \(model.level.rawValue)") { pickingLevel = true }
                            .font(.subheadline.bold()).buttonStyle(.borderedProminent).buttonBorderShape(.capsule)
                    }
                    Text(model.level.caption).foregroundStyle(.secondary)
                }
                activityCard
                HStack {
                    Text("Jadwal Hari Ini").font(.title2.bold())
                    Spacer()
                    Button("Lihat Semua") { tab = 1 }.font(.subheadline)
                }
                VStack(spacing: 10) {
                    ForEach(model.pending) { habit in habitRow(habit) }
                }
                if model.pending.isEmpty { Text("Kerja bagus. Besok kita ketemu lagi!") }
            }.padding(18)
        }.background(Color(uiColor: .systemGroupedBackground))
    }

    private var activityCard: some View {
        let kinds: [HabitKind] = [.food, .water, .move]
        return HStack(spacing: 18) {
            ZStack {
                ForEach(kinds.indices, id: \.self) { i in
                    let kind = kinds[i]
                    let ratio = model.count(kind)
                    let fraction = CGFloat(ratio.done) / CGFloat(max(1, ratio.total))
                    ZStack {
                        Circle().stroke(kind.color.opacity(0.15), lineWidth: 11)
                        Circle().trim(from: 0, to: fraction)
                            .stroke(kind.color, style: StrokeStyle(lineWidth: 11, lineCap: .round))
                            .rotationEffect(.degrees(-90))
                    }.padding(CGFloat(i) * 14)
                }
            }.frame(width: 86, height: 86).padding(6).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text("Progres Bertahan Hidup").font(.subheadline.bold()).minimumScaleFactor(0.8).lineLimit(1)
                Text("\(model.percent)%").font(.system(size: 35, weight: .heavy, design: .rounded))
                Divider()
                HStack(spacing: 4) {
                    ForEach(kinds) { kind in
                        let count = model.count(kind)
                        HStack(spacing: 3) {
                            Image(systemName: kind.icon).foregroundStyle(kind.color)
                            VStack(alignment: .leading, spacing: 1) {
                                Text(kind.rawValue).lineLimit(1).minimumScaleFactor(0.7)
                                Text("\(count.done)/\(count.total)").bold()
                            }
                        }.frame(maxWidth: .infinity)
                    }
                }.font(.caption)
            }
        }
        .padding(16).background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 22))
    }

    private func habitRow(_ habit: Habit) -> some View {
        HStack {
            Button { editing = habit } label: {
                HStack(spacing: 10) {
                    Image(systemName: habit.kind.icon).font(.title2)
                        .foregroundStyle(habit.kind.color).frame(width: 50, height: 50)
                        .background(habit.kind.color.opacity(0.14), in: Circle())
                    VStack(alignment: .leading, spacing: 4) {
                        Text("\(habit.clock) – \(habit.name)").font(.headline).lineLimit(2).minimumScaleFactor(0.8)
                        Label(habit.mission.rawValue, systemImage: habit.mission.symbol)
                            .font(.subheadline).foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                }.contentShape(Rectangle())
            }.buttonStyle(.plain)
            if habit.done {
                Image(systemName: "checkmark.circle.fill").foregroundStyle(.green).font(.title2)
            } else {
                Toggle(habit.name, isOn: Binding(get: { habit.enabled }, set: { model.setEnabled(habit, $0) }))
                    .labelsHidden().tint(habit.kind.color)
            }
        }
        .padding(14).background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20))
    }

    private var missions: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(spacing: 10) { ForEach(model.day.habits) { habit in habitRow(habit) } }.padding()
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Misi")
            .toolbar {
                Button("Tambah", systemImage: "plus") {
                    editing = Habit(name: "Misi Baru", time: .now, kind: .food, mission: .selfie)
                }
            }
        }
    }

    private var consequences: some View {
        NavigationStack {
            List {
                Section("Aturan hari ini") { Text(model.level.subtitle) }
                Section("Riwayat simulasi") {
                    if model.day.history.isEmpty { Text("Masih bersih, nih. 😇") }
                    ForEach(model.day.history.indices, id: \.self) { index in Text(model.day.history[index]) }
                }
            }.navigationTitle("Hukuman")
        }
    }

    private var profile: some View {
        NavigationStack {
            Form {
                Section("Emak-AI") {
                    Button("Level: \(model.level.rawValue) \(model.level.emoji)") { pickingLevel = true }
                    TextField("Kontak Cepu", text: $model.day.contact)
                    TextField("Nomor WhatsApp", text: $model.day.phone).keyboardType(.phonePad)
                }
                Section("Widget & Dynamic Island") {
                    Text("Konsep Live Activity: wajah Emak dan timer muncul 5 menit sebelum alarm. Saat telat, tampilkan kontak dan sisa waktu Mode Cepu.")
                }
                Section("Cara coba") {
                    Text("Pilih kartu misi, lalu Simpan & Coba Alarm. Bunyi, bukti, laporan, dan denda adalah simulasi dalam aplikasi. Tidak ada foto atau pesan yang dikirim otomatis.")
                }
            }.navigationTitle("Profil")
        }
    }
}

#Preview("Hari Ini") {
    HomeView(model: DayViewModel(example: .sarkas))
}
