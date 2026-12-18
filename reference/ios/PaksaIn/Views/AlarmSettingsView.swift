import SwiftUI

struct AlarmSettingsView: View {
    let model: DayViewModel
    @State var habit: Habit
    var onTry: (Habit) -> Void
    @State private var contact = ""
    @State private var phone = ""
    @Environment(\.dismiss) private var dismiss

    private var valid: Bool { !habit.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    var body: some View {
        NavigationStack {
            Form {
                DatePicker("Waktu", selection: $habit.time, displayedComponents: .hourAndMinute)
                    .datePickerStyle(.wheel).labelsHidden()
                Section("Jadwal harian") {
                    TextField("Nama misi", text: $habit.name)
                    Picker("Aktivitas", selection: $habit.kind) {
                        ForEach(HabitKind.allCases) { Text($0.rawValue).tag($0) }
                    }
                    Toggle("Alarm aktif", isOn: $habit.enabled)
                    Picker("Nada dering", selection: $habit.tone) {
                        ForEach(Tone.allCases) { Text($0.rawValue).tag($0) }
                    }
                }
                Section("Bukti wajib") {
                    Picker("Verifikasi", selection: $habit.mission) {
                        ForEach(Mission.allCases) { Label($0.rawValue, systemImage: $0.symbol).tag($0) }
                    }
                    if habit.kind == .food {
                        Toggle("Wajib selfie", isOn: Binding(
                            get: { habit.mission == .selfie },
                            set: { habit.mission = $0 ? .selfie : .photo }
                        ))
                    }
                }
                Section("Mode Cepu · simulasi") {
                    TextField("Nama kontak", text: $contact)
                    TextField("WhatsApp", text: $phone).keyboardType(.phonePad)
                }
                Button { save(trial: true) } label: {
                    Label("Simpan & Coba Alarm", systemImage: "play.fill")
                }.disabled(!valid)
            }
            .onAppear {
                contact = model.day.contact
                phone = model.day.phone
            }
            .navigationTitle("Detail Alarm").navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Batal") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Simpan") { save(trial: false) }.disabled(!valid)
                }
            }
        }.tint(model.level.accent)
    }
    private func save(trial: Bool) {
        model.day.contact = contact.isEmpty ? "Mama" : contact
        model.day.phone = phone
        model.save(habit)
        if trial { onTry(habit) }
        dismiss()
    }
}

#Preview("Detail Alarm") {
    AlarmSettingsView(model: DayViewModel(example: .sarkas), habit: .lunch) { _ in }
}
