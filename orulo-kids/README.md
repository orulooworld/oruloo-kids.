# ORULOO KIDS — Phase 1 + 2 + 3

Taman bermain edukasi digital untuk anak usia 1–5 tahun. Bahasa Indonesia sebagai bahasa utama, dengan bahasa Inggris dan mode dua bahasa. Berjalan di browser (iPad, tablet Android, HP) tanpa server dan tanpa dependensi.

## Cara menjalankan
- **Paling mudah:** buka `index.html` di Chrome atau Safari.
- **Disarankan (lebih mirip produksi):** jalankan server lokal di folder ini, misalnya `python3 -m http.server 8000`, lalu buka `http://localhost:8000`.
- **Untuk iPad/HP:** unggah folder ke hosting statis (GitHub Pages, Netlify), buka URL-nya, lalu "Tambahkan ke Layar Utama".

Font Fredoka/Nunito dimuat dari Google Fonts. Tanpa internet, aplikasi memakai font bulat bawaan perangkat.

## Isi aplikasi
**Phase 1:** splash, sambutan, profil anak, pilih usia, beranda Lumi, peta dunia, area orang tua dengan gerbang berhitung, bintang dan lencana.

**Phase 2 — tujuh dunia belajar** (170 objek, semuanya ilustrasi orisinal):

| Dunia | Isi | Aktivitas |
|---|---|---|
| Hewan | 30 hewan, 4 kelompok (ternak, liar, air, peliharaan) | Cari Hewan, Tebak Suara, Cari Bayangan, Kelompokkan |
| Buah | 20 buah dengan warnanya | Cari Buah, Pilih yang Sama, Warna Buah, Masukkan ke Keranjang |
| Warna & Bentuk | 10 warna (dengan contoh benda), 8 bentuk | Sentuh Warna, Warna yang Sama, Kelompokkan Warna, Cocokkan Bentuk, Bentuk Benda |
| Angka | 1–10, plus 11–20 untuk usia 4–5 | Berhitung, Cari Angka, Cocokkan Jumlah, Urutkan, Masukkan ke Keranjang |
| Huruf | A–Z, huruf besar dan kecil, kata dan gambar | Cari Huruf, Besar-Kecil, Huruf dan Gambar, Telusuri Huruf |
| Kendaraan | 20 kendaraan (darat, air, udara) | Tebak Suara, Cari, Bayangan, Bisa Terbang?, Darat-Air-Udara |
| Benda Sekitar | 36 benda: tubuh, rumah, pakaian, mainan, alam | Cari Benda, Bayangan, Kelompokkan |

Setiap objek bisa disentuh, lalu menampilkan detailnya: gambar besar beranimasi, narasi, bunyi (hewan dan kendaraan), keterangan sederhana, tombol dengar lagi, dan tombol sebelumnya/berikutnya (juga bisa digeser).

**Phase 3 — Mini Games Library "AYO BERMAIN!"** (tombol utama di beranda). Ada 14 permainan dalam 6 kategori. Setiap permainan punya layar mulai dengan pilihan tingkat kesulitan, tombol dengar lagi, tombol petunjuk, layar selesai, tombol main lagi, dan tombol keluar.

| Kategori | Permainan | Tingkat |
|---|---|---|
| A. Angka | Ayo Berhitung (benda acak, petunjuk hitung bersama) | 1–3 · 1–5 · 1–10 |
| B. Mencocokkan | Anak Hewan dan Induknya (seret) · Memory Match · Cari Bayangannya · Beri Makan Hewan (seret) · Temukan Pasangannya (6 mode) | 3–4 tingkat |
| C. Logika | Kelompokkan Warna (keranjang berwarna) · Cari yang Berbeda · Apa yang Berikutnya? (AB/AAB/ABC) · Masukkan ke Tempatnya | 3–4 tingkat |
| D. Puzzle | Puzzle Ceria: potongan jigsaw sungguhan dengan posisi dan validasi; tema Lumi, hewan, buah, kendaraan, pemandangan, mainan | 2 · 4 · 6 · 9 · 12 keping |
| E. Kreativitas | Susun Bentuk (rumah, pohon, mobil, ikan, bunga; boleh menaruh bebas) · Pop Balon (warna, angka, huruf, hewan, bentuk) | 3 tingkat |
| F. Suara | Tebak Suara (hewan, kendaraan, suara sehari-hari) | 3 tingkat |

- **Seret dan lepas:** semua permainan seret bisa juga dimainkan dengan ketuk benda, lalu ketuk tujuannya.
- **Tanpa tekanan:** tidak ada timer, hukuman, maupun papan peringkat.
- **Bintang:** satu bintang diberikan untuk tiap tingkat yang selesai pertama kali. Mengulang permainan tidak menambah bintang.
- **Progres:** jumlah main, tingkat yang selesai, dan waktu terakhir main disimpan di `progress`.
- **Tingkat bawaan:** mengikuti usia anak, atau bisa diatur orang tua di Area Orang Tua → Tingkat kesulitan.

**Identitas visual:**
- Lumi mengikuti "Lumi — official visual direction" (Master Design Guide V1): tubuh krem, bercak lavender, tanduk emas, scarf ungu dengan bintang. Gambarnya hanya ada di `js/core/lumi.js`.
- Logo resmi "oruloo world" ada di `assets/logo-oruloo.png` (latar transparan) dan dipakai di splash, sambutan, dan beranda.

**Penyesuaian usia:**
- **1–2 tahun:** kartu lebih besar, 2 pilihan jawaban, 3 putaran, angka sampai 3–5, tanpa aktivitas huruf.
- **3–4 tahun:** 3 pilihan, angka sampai 5–10.
- **4–5 tahun:** 4 pilihan, angka sampai 10–20, semua huruf, aktivitas klasifikasi.

Orang tua bisa mengubah usia kapan saja di Area Orang Tua. Tidak ada hukuman: jawaban salah hanya membuat kartu bergoyang dan Lumi berkata "Ayo coba lagi!".

## Struktur
```
index.html                 urutan pemuatan script
css/style.css              design system Phase 1
css/learn.css              gaya dunia belajar, detail, aktivitas (Phase 2)
js/content.js              teks antarmuka (id/en), dunia, usia, avatar
js/data/*.js               KONTEN BELAJAR — tambah/ubah materi di sini saja
js/art/kit.js + *.js       ilustrasi orisinal (SVG dengan bayangan gradien)
js/core/learning.js        registry konten belajar + kunci audio otomatis
js/core/audio.js           audio manager terpusat (manifest, fallback, tanpa tumpang tindih)
js/core/sfx.js             efek suara sintetis yang lembut
js/core/learn-ui.js        komponen: kartu, grid, kategori, tombol audio, Lumi asisten, detail, narator
js/screens/worlds.js       halaman dunia dan jelajah
js/games/engine.js         mesin aktivitas: pilih jawaban, seret-lepas, urutkan, telusuri
js/games/activities.js     30 aktivitas dunia (Phase 2)
js/games/engine-extra.js   mesin Phase 3: memory, puzzle jigsaw, balon, susun bentuk
js/games/library.js        14 mini game Phase 3 + kategori
js/screens/library.js      halaman "AYO BERMAIN!"
js/art/games-art.js        ilustrasi tambahan Phase 3 (anak hewan, makanan, area, keranjang warna, dll.)
css/games.css              gaya Phase 3
assets/audio/              rekaman (belum ada), manifest.js, REQUIRED.csv, README.md
tools/                     daftar rekaman, pembuat manifest, lembar kontak ilustrasi
tests/                     tes browser Phase 1–3, stabilitas, puzzle, dan tes visual Tahap 2
```

### Menambah objek belajar
Tambahkan entri pada file di `js/data/`, misalnya hewan baru di `animals.js`, lalu buat ilustrasinya di `js/art/`. Kunci audio dibuat otomatis (`animal_<id>_name_id.mp3`). Jalankan `node tools/audio-list.js` untuk memperbarui daftar rekaman.

### Menambah aktivitas
```js
ORULOO.activity({ id, world, title: {id, en}, icon: '<art id>', ages: ['3-4','4-5'],
  engine: 'quiz' | 'drag' | 'order' | 'trace', round(ctx) { ... } });
```
Contoh lengkap ada di `js/games/activities.js`.

## Audio
Lihat `assets/audio/README.md`. Saat ini belum ada rekaman. Narasi memakai suara perangkat, suara kendaraan memakai efek sintetis, dan bunyi hewan ditirukan narator. Begitu berkas `.mp3` ditaruh dan `node tools/build-audio-manifest.js` dijalankan, rekaman langsung dipakai.

## Tes
```
npm i -D playwright
node tests/e2e-smoke.js        # Phase 1
node tests/e2e-phase2.js       # Phase 2 (bisa: objects | activities | ages | audio | language | layout)
node tests/e2e-phase3.js       # Phase 3 (bisa: library | games | language | layout)
ORULOO_URL=http://localhost:8000/index.html node tests/e2e-phase2.js   # lewat server lokal
```
Tes Phase 2 membuka ke-170 objek, memainkan semua aktivitas sampai selesai di tiga kelompok usia, menguji seret-lepas dan telusuri huruf dengan gerakan pointer sungguhan, audio (rekaman, fallback, tanpa tumpang tindih, mute), bahasa dan mode dua bahasa, refresh browser, serta layout di iPad portrait/landscape dan HP.

### Tes visual (Tahap 2)
Tiga tes ini menjaga redesain visual: tidak ada isi yang hilang, tidak ada tata letak yang rusak, dan setiap perubahan tampilan terlihat jelas. Semuanya berjalan pada 17 layar dan 12 ukuran layar (HP 360 px sampai desktop 1920 px).
```
node tests/e2e-inventory.js    # 7 dunia, 170 objek, 44 aktivitas, id, gambar, nama audio, aksi tiap layar (tests/contract.json)
node tests/e2e-responsive.js   # gulir ke samping, tombol keluar layar/tertutup, target sentuh, ukuran teks, kontras, gerak, server luar
ORULOO_URL=http://localhost:8000/orulo-kids/index.html \
ORULOO_BASELINE_URL=http://localhost:8001/orulo-kids/index.html node tests/e2e-visual.js   # bandingkan piksel dengan versi yang disetujui
```
- `e2e-visual.js` memotret setiap layar di kedua alamat lalu menulis `report.html` (baseline, sekarang, selisih merah). Alamat baseline adalah salinan `main` yang sudah disetujui, misalnya dari `git worktree add`. Gambar baseline tidak disimpan di git karena ukurannya sekitar 80 MB. `ORULOO_VISUAL_STRICT=1` membuat setiap perbedaan gagal; pakai ini bila sebuah perubahan tidak boleh menyentuh tampilan.
- `tests/visual-known-issues.json` adalah daftar masalah tata letak yang sudah ada sekarang, sekaligus daftar target redesain. Tes hanya gagal bila muncul masalah baru. Masalah yang sudah diperbaiki dilaporkan sebagai FIXED.
- Font web disimpan di memori selama tes berjalan, jadi baseline dan versi baru memakai berkas font yang sama. `ORULOO_OFFLINE=1` memblokir semua server luar.

## Catatan
- Data tersimpan di localStorage perangkat. Belum ada akun atau sinkronisasi.
- Phase 4 (Marble World) dan Phase 5 (koleksi, stiker, dashboard progres) belum dikerjakan.
- Puzzle belum memakai rotasi potongan. Ini disengaja agar tidak membuat frustrasi; bisa ditambahkan untuk tingkat Tantangan.
