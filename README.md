# Arabic Pet Adventure 🐰

Website pembelajaran Bahasa Arab interaktif bersama MIMO. Dibangun dengan React, TypeScript, dan Vite; siap dikembangkan melalui GitHub dan dideploy ke Vercel.

## Fitur yang sudah tersedia

- Dashboard kamar virtual MIMO dengan interaksi memberi makan, mandi, tidur, bermain, dan menyapa.
- Indikator kenyang, bahagia, energi, dan kebersihan.
- 15 topik materi Bahasa Arab, lengkap dengan kosakata berharakat, transliterasi, arti, contoh, audio browser, dan hiwar.
- Mesin latihan dengan 15 variasi: pilihan ganda, cocokkan gambar, drag-and-drop, listening, speaking, melengkapi kalimat, susun kalimat, terjemahan, benar/salah, memory card, hiwar, pengenalan bunyi, cari kata, memasangkan kalimat, dan deskripsi gambar.
- Peta petualangan 10 dunia / 50 level. Setiap tantangan terdiri dari 10 soal.
- Mini-game bertema kosakata, bubble, puzzle, memory, speaking, dan treasure hunt.
- Toko aksesori, lemari karakter, XP, koin, hadiah harian, profil, badge, dan progres belajar.
- Penyimpanan progres menggunakan localStorage.
- PWA dasar dan service worker untuk membantu penggunaan offline setelah aplikasi dibuka dan aset termuat saat online.
- Layout responsif untuk desktop, tablet, dan ponsel.

## Menjalankan di komputer

Persyaratan: Node.js 20 atau lebih baru dan npm.

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite (biasanya `http://localhost:5173`).

Untuk menguji build produksi:

```bash
npm run build
npm run preview
```

Folder hasil build adalah `dist/`.

## Deploy ke GitHub dan Vercel

1. Ekstrak ZIP ini ke folder di komputer.
2. Buat repository baru di GitHub.
3. Upload seluruh isi folder proyek (pastikan `package.json`, `index.html`, `src/`, `public/`, dan `vercel.json` berada di root repository, bukan di dalam folder bersarang).
4. Push/commit ke branch utama.
5. Buka Vercel, pilih **Add New → Project**, lalu import repository GitHub tersebut.
6. Vercel biasanya mendeteksi Vite secara otomatis. Pastikan pengaturan berikut:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
7. Klik **Deploy**. Setelah selesai, buka URL deployment.

File `vercel.json` sudah disertakan untuk mengarahkan route aplikasi kembali ke `index.html`.

## Catatan penting

- Tidak ada integrasi akun/cloud database pada versi ini. Progres disimpan di browser/perangkat yang digunakan. Jika cache atau data situs dihapus, progres lokal dapat hilang.
- Fitur mikrofon memerlukan izin pengguna dan browser yang mendukung Web Speech API. Jika tidak tersedia, siswa tetap dapat mengetik jawaban.
- Audio pengucapan menggunakan suara Arab yang tersedia di browser/perangkat. Ketersediaan dan kualitas suara berbeda antarperangkat.
- Mode offline merupakan PWA dasar. Buka aplikasi saat online terlebih dahulu dan muat halaman-halaman yang diperlukan. Setelah service worker aktif dan aset tersimpan, aplikasi dapat dibuka kembali tanpa koneksi untuk fitur inti. Browser tertentu mungkin meminta satu kali reload setelah instalasi service worker.
- Karakter dan ilustrasi menggunakan SVG/CSS/emoji orisinal, sehingga tidak memerlukan aset gambar eksternal.
- Tidak ada jaminan deployment 100% bebas gangguan karena proses GitHub/Vercel juga bergantung pada koneksi internet, akun, dan konfigurasi layanan. Namun, konfigurasi proyek sudah disiapkan untuk alur deploy standar Vite.

## Struktur proyek

```text
arabic-pet-adventure/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
├── public/
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   └── sw.js
└── src/
    ├── App.tsx
    ├── main.tsx
    └── styles.css
```
