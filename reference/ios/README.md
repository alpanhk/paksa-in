# Paksa-In · Emak-AI

## Struktur Xcode (MVVM)

- `PaksaIn.xcodeproj/` — target iPhone, deployment target iOS 17.0.
- `PaksaIn/App/PaksaInApp.swift` — titik masuk aplikasi SwiftUI.
- `PaksaIn/Models/Habit.swift` — level, misi, nada, dan contoh jadwal harian.
- `PaksaIn/ViewModels/DayViewModel.swift` — model observasi, perhitungan cincin, riwayat, dan persistensi UserDefaults.
- `PaksaIn/Views/HomeView.swift` — Hari Ini, Misi, Hukuman, Profil.
- `PaksaIn/Views/LevelSelectorView.swift` — tiga kepribadian dan haptik.
- `PaksaIn/Views/AlarmSettingsView.swift` — jadwal, bukti, nada, serta kontak.
- `PaksaIn/Views/AlarmOverlayView.swift` — simulasi layar penuh, hitung mundur, aturan snooze, dan draf Cepu.
- `PaksaIn/Views/CameraVerificationView.swift` — mockup bukti dengan contoh diterima dan ditolak.
- `PaksaIn/Resources/` — katalog aset dan tiga nada WAV lokal.

## Menjalankan

1. Ekstrak arsip dan buka `PaksaIn.xcodeproj` dengan Xcode 16 atau lebih baru di macOS. Tidak perlu paket pihak ketiga atau layanan web.
2. Pilih skema **PaksaIn** dan simulator iPhone dengan iOS 17 atau 18, lalu Run. Untuk iPhone fisik, pilih Development Team dan bundle identifier milikmu di Signing & Capabilities.
3. Untuk Canvas, buka berkas view lalu pilih Editor → Canvas. Setiap view memiliki `#Preview`; preview overlay sengaja tanpa bunyi. Uji haptik di perangkat yang mendukung.
4. Ketuk badge mode di Hari Ini, pilih kepribadian, lalu tekan **Gunakan Level Ini**. Pilih jadwal → **Simpan & Coba Alarm**. Coba snooze di Lembut/Sarkas atau tunggu 3 menit di Psycho. Di kamera, uji kopi untuk menolak bukti, lalu ganti ke bukti benar.

Ini prototipe lokal, bukan layanan alarm OS. Alarm dimulai dari editor selama aplikasi aktif. Sampel kamera adalah foto ilustrasi; tidak ada akses kamera, jaringan, pembayaran, ataupun pengiriman otomatis. Profil disimpan lokal dan tidak disinkronkan dengan aplikasi web. Untuk pengujian visi pada foto perangkat, gunakan versi web yang mendukung API server terpisah. Jangan letakkan kunci API di proyek Xcode.

## Konsep Widget & Dynamic Island

Untuk versi distribusi, tambahkan target Widget Extension dengan WidgetKit dan ActivityKit. Widget kecil menampilkan tiga cincin hari ini dan jadwal berikutnya. Bagikan snapshot jadwal melalui App Group. Gunakan `ActivityAttributes` untuk ID dan nama misi serta `ContentState` untuk level, tenggat, dan status. Mulai Live Activity lima menit sebelum alarm jika aplikasi punya kesempatan eksekusi atau gunakan push ActivityKit yang dikonfigurasi server. Gunakan penghitung waktu berbasis tanggal, bukan permintaan jaringan tiap detik.

Di Dynamic Island, tampilkan ikon marah dan sisa waktu pada mode ringkas. Tampilan diperluas berisi nama misi dan tautan ke verifikasi. Saat Psycho terlambat, hitung mundur tiga menit menuju draf Cepu. Setelah bukti valid, akhiri Live Activity. Sembunyikan nomor dan isi laporan di layar kunci. Izin, pengaturan pengguna, dan kebijakan OS tetap berlaku. Target widget sungguhan tidak termasuk di prototipe ini.

Referensi: https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities
