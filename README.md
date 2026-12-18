# Paksa-In · Emak-AI

Paksa-In adalah ide aplikasi pengingat harian untuk orang yang sering mematikan alarm lalu lupa menjalankan niatnya. Pengguna memilih gaya bicara Emak-AI, mengatur misi, dan menunjukkan bukti saat pengingat berbunyi.

## Eksplorasi UI di Arena Versus

Salin [prompt siap pakai](PROMPT-ARENA.md) ke Arena. Setiap agen bebas memulai dari nol, memakai sebagian materi di sini, atau mengabaikan seluruh referensi. Pilihan visual, navigasi, teknologi, dan susunan layar terbuka.

## Isi referensi

Folder [reference](reference/) memuat 50 berkas asli dari `viral-app-prompt-framework.zip`. Kode web ada di [src](reference/src/), contoh SwiftUI ada di [ios](reference/ios/), dan [catatan prototipe](reference/README.md) menjelaskan alur lama.

Arsip asal tidak menyertakan beberapa gambar, audio, unduhan SwiftUI, dan `package-lock.json`. Versi web lama memerlukan PostgreSQL. Alamat database dalam konfigurasi Drizzle adalah contoh localhost. Untuk mencoba desain baru, agen bisa menggunakan data fiktif dan simulasi lokal tanpa layanan eksternal.
