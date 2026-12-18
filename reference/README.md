# Paksa-In · Emak-AI

Prototipe web interaktif berbahasa Indonesia. Empat layar awal adalah cuplikan perjalanan pengguna: Hari Ini memakai Sarkas, pemilih menyorot Psycho, dan alarm serta kamera mencontohkan mode tersebut. Tekan **Gunakan Level Ini** untuk menerapkan pilihan ke profil. Alarm yang sedang berjalan tetap menggunakan level saat dibunyikan.

## Mencoba aplikasi

- Desktop: gunakan **Semua Layar** atau **Fokus**. Klik nama layar untuk memperbesarnya. Ponsel: gunakan panah bawah atau usap ke kiri/kanan. Panah keyboard juga dapat digunakan.
- Buka sebuah kartu jadwal untuk mengubah misi, jam, nada, bukti wajib, dan kontak. Tekan **Simpan & Coba Alarm**. Tombol suara di atas mengaktifkan audio melalui gestur pengguna.
- Buka kamera dari alarm. Ambil bukti contoh atau gunakan **Coba kopi** untuk menguji penolakan. Tombol kamera asli meminta izin perangkat; kamera web memerlukan HTTPS atau localhost. Menutup kamera hanya kembali ke alarm.
- **Profil → Ikuti jam perangkat** mengaktifkan pemicu jadwal lokal saat halaman terbuka. Lima menit sebelumnya, Dynamic Island di layar Hari Ini menampilkan hitung mundur. Ini bukan alarm sistem dan tidak menjamin eksekusi saat tab ditutup atau ditangguhkan.
- **Mode Cepu** otomatis menyiapkan draf setelah tiga menit. Ketuk kartu Mode Cepu untuk mempercepat simulasi menjadi lima detik. Pesan dan lampiran hanya dikirim oleh pengguna melalui WhatsApp atau panel berbagi sistem. Denda tidak melibatkan pembayaran.
- **Profil → Unduh Proyek SwiftUI** menyediakan contoh native lokal dengan `#Preview`. Lihat [panduan iOS](ios/README.md). Proyek ini tidak menyinkronkan data dengan web.

## Implementasi

- Next.js App Router dan React. `src/components/use-paksa.ts` mengelola alarm, perpindahan layar, dan hitung mundur; `src/lib/model.ts` berisi level, misi, dan validasi profil.
- PostgreSQL via Drizzle. Sediakan `DATABASE_URL`, instal paket dengan `npm ci`, dan terapkan skema dengan `npx drizzle-kit push` pada database lokal sandbox yang ditentukan di `drizzle.config.json`. Jalankan `npm run dev`. Sesuaikan konfigurasi Drizzle sebelum menggunakan database lain.
- `GET`/`PUT /api/profile` membaca dan menyimpan jadwal, riwayat, serta kontak di tabel `paksa_profiles` menggunakan ID acak dalam cookie HTTP-only. Profil ini untuk peramban demo, bukan autentikasi akun. **Reset Demo** mengganti data profil dengan contoh awal. Gunakan kontak fiktif untuk pengujian.
- `POST /api/verify` menerima `mission_type`, `strictness_level`, `proof`, dan gambar berupa data URL. Respons penilaian berisi `is_valid`, `detected_object`, `roast_message`, dan `alarm_action`. Alarm hanya selesai bila gambar dinyatakan valid dan aksinya `STOP`.

## Visi AI opsional

Tanpa kunci, sampel adalah simulasi deterministik. Kamera hanya melakukan pemeriksaan dasar di perangkat (mis. kecerahan dan ketersediaan bukti), bukan pengenalan isi. Foto pengguna tidak dikirim untuk simulasi. Pemindaian barcode dan baterai bergantung pada dukungan peramban; GPS hanya memeriksa keberhasilan memperoleh posisi tanpa mengirim koordinat.

Untuk menguji analisis visual, pasang `OPENAI_API_KEY` **di server** dan mulai ulang aplikasi. `OPENAI_VISION_MODEL` dapat dipakai untuk memilih model yang mendukung gambar serta Structured Outputs di Responses API (default `gpt-4o-mini`). Setelah pengguna mengonfirmasi, satu foto atau tiga cuplikan video terkompresi dikirim melalui server ke OpenAI dengan `store: false`. Paksa-In tidak menyimpan berkas kamera di database. Analisis dapat keliru dan penggunaan API dapat berbiaya. Contoh bawaan tetap simulasi.

Sebelum penggunaan publik di luar demo, perlukan autentikasi, kuota biaya API, kebijakan retensi data, serta pemisahan jalur simulasi dari validasi nyata.

## Aset

Foto-foto misi adalah ilustrasi yang dibuat untuk aplikasi ini. Emoji 3D: Microsoft Fluent Emoji, [lisensi MIT](public/images/fluent-emoji-LICENSE.txt). Versi web menggunakan font sistem dan Inter serta ikon Lucide dan SVG lokal. Contoh SwiftUI menggunakan tipografi sistem iOS dan SF Symbols.
