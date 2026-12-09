# Audio ORULOO KIDS

## Status sekarang

Folder ini **belum berisi rekaman**. Aplikasi tetap bisa dimainkan karena memakai cadangan sementara:

| Jenis | Sekarang (sementara) | Target produksi |
|---|---|---|
| Narasi Indonesia/Inggris | Suara bawaan perangkat (Web Speech API). Kualitas bergantung pada perangkat. | Rekaman pengisi suara manusia, bahasa Indonesia yang jelas dan ramah anak |
| Suara kendaraan | Efek sintetis yang lembut (`js/core/sfx.js`) | Rekaman berlisensi komersial |
| Suara hewan | Narator menirukan bunyinya ("Sapi berbunyi mooo") dan muncul gelembung teks | Rekaman hewan asli berlisensi komersial |
| Efek UI (benar, coba lagi, pop) | Efek sintetis | Boleh tetap sintetis atau diganti rekaman |
| Musik latar | Belum ada | Opsional, berlisensi |

## Cara menambah rekaman

1. Lihat `REQUIRED.csv`. Berisi setiap berkas yang bisa dipakai aplikasi (1.184 baris): path, bahasa, dan **kalimat persis yang harus direkam**.
   Buat ulang daftarnya setelah konten berubah: `node tools/audio-list.js`
2. Simpan berkas `.mp3` dengan nama persis sesuai kolom `path`, misalnya:
   - `assets/audio/id/animal_cow_name_id.mp3` → "Halo! Ini adalah sapi."
   - `assets/audio/en/animal_cow_name_en.mp3` → "Hello! This is a cow."
   - `assets/audio/animals/animal_cow_sound.mp3` → suara sapi asli
   - `assets/audio/vehicles/vehicle_train_sound.mp3` → suara kereta asli
3. Jalankan `node tools/build-audio-manifest.js`. Aplikasi hanya memutar berkas yang tercantum di `manifest.js`.
4. Berkas yang tidak ada atau rusak otomatis memakai cadangan di atas, tanpa error.

## Aturan

- Narasi tidak pernah tumpang tindih: memilih objek baru langsung menghentikan suara sebelumnya.
- Volume (Pelan/Sedang/Keras), narator, dan efek suara bisa diatur di Area Orang Tua.
- Pakai hanya audio dengan lisensi komersial. Simpan bukti lisensinya di luar folder aplikasi.
- Suara kendaraan darurat (ambulans, pemadam) harus pelan dan pendek. Jangan pakai sirene keras.
