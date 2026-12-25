# Desain: Showcase Bisnis Member (Dual-Row Infinite Marquee)

**Tanggal:** 2026-12-25
**Ukuran Perubahan:** Perubahan kecil (Small change)

## Tujuan & Latar Belakang
Menampilkan bisnis dan usaha milik member secara dinamis di halaman utama (`frontend/src/app/page.tsx`) lengkap dengan logo usaha, kategori, kota, tagline, dan nama founder dalam format animasi bergerak ke samping (*dual-row infinite marquee*). Tujuannya agar halaman utama terlihat hidup, kredibel, dan profesional, serta langsung memperlihatkan ekosistem usaha member yang aktif.

## Goals, Non-Goals, & Anti-Goals
- **Goals:**
  - Mengambil data bisnis member berstatus `approved` dari API publik backend (`GET /api/index.php` -> `submissions`), dengan fallback ke data contoh jika API tidak mengembalikan data atau sedang offline.
  - Menampilkan logo usaha (`logoUrl`) dengan fallback badge inisial berwarna jika member belum mengunggah logo.
  - Menganimasikan kartu bisnis dalam 2 baris berlawanan arah (baris 1 ke kiri, baris 2 ke kanan) menggunakan CSS `transform: translate3d` yang ringan (60fps), berhenti saat di-hover (*pause-on-hover*), memiliki *edge fade* di kiri-kanan, dan menghormati `prefers-reduced-motion`.
- **Non-Goals:**
  - Mengubah skema database `backend/database.sql` atau membuat endpoint backend baru.
  - Menambahkan filter pencarian kompleks di dalam marquee (filter tetap berada di halaman `/business`).
- **Anti-Goals:**
  - Menampilkan kontak sensitif member (WhatsApp/email pribadi) di halaman publik.
  - Menggunakan library animasi eksternal yang berat atau animasi yang mematahkan layout di mobile.

## Batasan (Constraints)
- Frontend menggunakan Next.js 16, React 19, Tailwind CSS v4, dan `lucide-react` tanpa library animasi tambahan.
- Data publik dari `backend/api/index.php` menyensor `whatsappBusiness`, `emailBusiness`, dan `ownerEmail` untuk tamu; komponen marquee hanya boleh merender field publik.

## Pendekatan yang Dipertimbangkan (Approaches)
1. **Dual-Row Infinite Marquee Cards (Dipilih):** Dua baris kartu bisnis bergerak berlawanan arah secara kontinu dengan *pause-on-hover* dan *edge fade*. Dipilih karena paling kuat secara visual untuk showcase komunitas/ekosistem dan langsung menonjolkan logo serta identitas usaha dalam satu pandangan.
2. **Logo Strip Marquee + Grid Kartu Statis:** Strip logo ringkas berjalan di atas grid statis. Ditolak karena memakan ruang vertikal lebih panjang dan kartu detailnya tidak bergerak menyamping.
3. **Interactive Horizontal Carousel:** Satu baris kartu dengan tombol panah dan auto-slide. Ditolak karena terasa kurang mengalir dan tidak menampilkan banyak usaha sekaligus.

## Rancangan Teknis Singkat
- **Komponen Baru:** `frontend/src/components/MemberBusinessMarquee.tsx` (`"use client"`) yang menerima/mem-fetch data `submissions` (`approved`), memetakan field (`startupName`, `legalName`, `category`, `city`, `tagline`, `logoUrl`, `website`, `founderName`), menduplikasi list seperlunya agar loop mulus, dan merender 2 track marquee.
- **Styling Animasi:** Keyframe `marquee-left` dan `marquee-right` di `frontend/src/app/globals.css` menggunakan `translate3d`, `pause` pada `:hover`, serta `@media (prefers-reduced-motion: reduce)`.
- **Integrasi Landing Page:** Menyisipkan `<MemberBusinessMarquee />` pada `frontend/src/app/page.tsx` di area showcase/direktori halaman utama dengan tautan menuju `/business` untuk melihat direktori lengkap.

## Diserahkan ke Implementer
- Detail responsivitas ukuran kartu di mobile vs desktop, durasi animasi yang nyaman dibaca, dan penanganan error gambar logo (`onError` fallback ke inisial).
