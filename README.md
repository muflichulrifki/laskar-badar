# Laskar Badar

Game edukasi Al-Qur'an untuk anak SD: hafalan, tajwid, dan arti, dengan peta Medan Badar, Uhud, dan Khandaq (Juz 30),
profil anak, dashboard orang tua, audio Metode Ummi, dan fitur **Setor Hafalan** (uji coba).

Semua bagian bisa dipasang **gratis**:

| Bagian | Layanan | Paket |
|---|---|---|
| Website | Cloudflare Pages | Free |
| Login orang tua + simpan progres | Supabase | Free |
| Pendengar bacaan (Setor Hafalan) | Tilawa, berjalan di HP/laptop anak | Gratis, sumber terbuka |

Yang perlu disiapkan: akun **GitHub**, **Supabase**, dan **Cloudflare** (ketiganya gratis).
Waktu pemasangan: sekitar 20–30 menit.

---

## Langkah 1 — Siapkan Supabase (database dan login)

1. Buka <https://supabase.com>, daftar, lalu **New project**.
   Isi nama (misalnya `laskar-badar`), buat kata sandi database, pilih region **Southeast Asia (Singapore)**.
2. Setelah proyek siap, buka **SQL Editor → New query**.
   Salin seluruh isi file `supabase/schema.sql`, tempel, lalu klik **Run**.
3. Buka **Project Settings → API** (atau **API Keys**). Catat dua hal:
   - **Project URL**, contoh `https://abcdxyz.supabase.co`
   - **Publishable key** (atau **anon public key** di proyek lama)

   Jangan pakai *secret key* / *service_role key* di website.

## Langkah 2 — Unggah kode ke GitHub

1. Buka <https://github.com/new>, buat repository baru (boleh *Private*), misalnya `laskar-badar`.
2. Klik **uploading an existing file**, lalu seret semua isi folder ini
   (`index.html`, `package.json`, `vite.config.js`, folder `src`, `public`, `supabase`, dan lainnya).
   Jangan unggah folder `node_modules` atau `dist` kalau ada.
3. Klik **Commit changes**.

## Langkah 3 — Pasang di Cloudflare Pages

1. Buka <https://dash.cloudflare.com>, daftar/masuk, lalu pilih **Workers & Pages → Create → Pages → Connect to Git**.
2. Hubungkan akun GitHub dan pilih repository `laskar-badar`.
3. Isi pengaturan build:
   - **Framework preset:** Vite (atau None)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Buka **Environment variables** dan tambahkan:
   - `VITE_SUPABASE_URL` = Project URL dari Langkah 1
   - `VITE_SUPABASE_ANON_KEY` = Publishable/anon key dari Langkah 1
5. Klik **Save and Deploy**. Setelah selesai, alamatnya seperti `https://laskar-badar.pages.dev`.

## Langkah 4 — Sambungkan alamat website ke Supabase

Di Supabase, buka **Authentication → URL Configuration**:

- **Site URL:** alamat dari Cloudflare, misalnya `https://laskar-badar.pages.dev`
- **Redirect URLs:** tambahkan alamat yang sama

Ini supaya tautan konfirmasi email dan atur ulang kata sandi kembali ke game.

Selesai. Buka alamat website, pilih **Daftar**, konfirmasi email, lalu masuk.

---

## Cara pakai singkat

- **Orang tua** membuat akun sekali. Semua profil anak tersimpan di akun itu dan bisa dibuka dari HP, tablet, atau laptop lain.
- **Area Orang Tua** dikunci PIN 4 angka (dibuat saat pertama dibuka).
- **Coba tanpa akun** menyimpan progres di browser itu saja. Begitu orang tua membuat akun di perangkat yang sama, progres itu ikut dipindahkan.
- **Setor Hafalan:** tombol di bawah pilihan mode di peta. Saat pertama dipakai, orang tua diminta memberi izin, lalu mesin pendengar diunduh sekali (sekitar 25–70 MB, sebaiknya pakai Wi-Fi).

## Isi permainan

| Medan | Surat |
|---|---|
| Badar | Al-Fatihah, An-Nas, Al-Falaq, Al-Ikhlas, Al-Lahab, An-Nasr |
| Uhud | Al-Kafirun, Al-Kautsar, Al-Ma'un, Quraisy, Al-Fil, Al-Humazah |
| Khandaq | Al-'Asr, At-Takatsur, Al-Qari'ah, Al-'Adiyat, Az-Zalzalah, Al-Bayyinah |

Surat berikutnya terbuka setelah surat sebelumnya mendapat 3 bintang; medan berikutnya terbuka setelah surat terakhir medan sebelumnya mendapat 3 bintang.
Medan berikutnya (Khaibar) ditandai "segera".

## Hal yang perlu diketahui

- **Supabase gratis berhenti sementara** kalau tidak ada aktivitas selama 1 minggu. Supabase mengirim email peringatan sebelumnya.
  Kalau terlanjur berhenti, buka dashboard Supabase dan klik **Restore/Resume**. Data tidak hilang.
- **Email konfirmasi** memakai layanan email bawaan Supabase yang kuotanya kecil per jam. Cukup untuk keluarga atau sekolah kecil.
  Untuk banyak pengguna, sambungkan SMTP sendiri di **Authentication → Emails**.
- **Setor Hafalan masih uji coba.** Mesin Tilawa mengecek kesalahan hafalan (kata salah, terlewat, tambahan),
  belum menilai tajwid, dan menurut pembuatnya belum mendukung suara anak secara resmi. Hasilnya bisa keliru; guru tetap yang menilai.
  Suara diproses di perangkat dan tidak dikirim ke server. File model dan mesinnya diunduh dari tilawa.dev.
- **Mikrofon** hanya bisa dipakai di alamat `https` (alamat Cloudflare Pages sudah https).

## Mencoba di komputer sendiri (opsional)

Butuh Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # isi URL dan key Supabase; boleh dikosongkan untuk mode perangkat
npm run dev
```

## Sumber dan lisensi

- Teks Arab Rasm Utsmani: The Noble Qur'an Encyclopedia (quranenc.com), lewat paket `quran-json`.
- Terjemahan: Kementerian Agama RI, lewat paket `quran-json`.
- Audio: rekaman Metode Ummi yang diberikan pemilik proyek. Pastikan izin penggunaannya sebelum website dibuka untuk umum.
- Font: Amiri Quran (SIL Open Font License).
- Setor Hafalan: [Tilawa](https://github.com/yazinsai/tilawa) — kode MIT, model CC BY 4.0, teks referensi dari Tanzil (tanzil.net).
