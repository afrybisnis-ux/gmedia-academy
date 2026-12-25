# Design Specification: Repositioning MERINTIS Menjadi Komunitas Pengusaha & Pelatihan B2B

**Tanggal:** 2026-12-25  
**Status:** Ready for Human Approval (Builder Check Passed)  
**Scope:** Repositioning bertahap dalam 3 fase berurutan — (1) Copywriting & Pembersihan Jargon, (2) Upgrade Fitur Frontend Komunitas Pengusaha & Matchmaking B2B, (3) Penyelarasan Blueprint Skema SQL & Kontrak API di `backend/`.

---

## 1. Intent & Why

Web MERINTIS saat ini dibangun dengan bahasa dan struktur **startup tahap awal** (*co-founder matchmaking*, *equity split 50/50*, *angel investor*, *pre-seed*, *Hacker/Hustler/Hipster*). Padahal tujuan sebenarnya adalah menjadi **web komunitas pengusaha tempat pemilik bisnis saling bertemu, belajar lewat pelatihan, dan menjalin kerja sama B2B antar bisnis** (supplier, vendor, distributor, reseller, klien B2B, maupun partner proyek).

Ketidakselarasan ini membuat:
1. Pengunjung dari kalangan pemilik usaha/UMKM/PT/CV merasa salah tempat saat melihat istilah *equity split* dan *angel investor*.
2. Halaman `/network` dan `/business` belum memfasilitasi pertanyaan terpenting dalam pertemuan B2B: **"Bisnis ini menawarkan apa, dan sedang mencari apa?"**
3. Halaman `/event` belum menonjolkan program **pelatihan bisnis dan sesi business matching**.
4. Landing page (`page.tsx`) memiliki link navigasi `#fitur` yang tidak aktif (komponen `Features` tidak dirender), bahasa campuran Inggris–Indonesia di dashboard, serta klaim angka placeholder yang tidak terverifikasi.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- Mengubah seluruh copywriting dan positioning di halaman publik maupun portal member menjadi **Komunitas Pengusaha & Pelatihan B2B** dalam Bahasa Indonesia yang lugas, konkret, dan bebas jargon startup VC.
- Memperbaiki link `#fitur` yang mati di landing page dan menghilangkan klaim angka placeholder yang tidak memiliki sumber data.
- Mengubah alur matchmaking di `/network` (beserta modal ajakan dan kotak ajakan) dari *Co-Founder Equity* menjadi **Matchmaking Pengusaha B2B** berbasis Sektor Usaha, Skala Usaha, dan Tujuan Kolaborasi.
- Menambahkan informasi **Menawarkan & Mencari (B2B)** di direktori `/business` dan menata `/event` sebagai **Agenda Pelatihan, Workshop & Business Matching**.
- Menyelaraskan blueprint `backend/database.sql` dan `backend/routes_api.php` dengan model data Komunitas Pengusaha, Pelatihan, dan B2B Matchmaking.

### Non-Goals
- Membangun aplikasi backend Laravel penuh (controller/migration/deployment) — tahap 3 fokus pada blueprint skema SQL (`backend/database.sql`) dan kontrak route (`backend/routes_api.php`).
- Mengubah atau menimpa folder `public_html/` dan `backend/api/index.php` *(keputusan desain: tetap dibiarkan utuh agar file custom non-Next.js seperti `tutorial.php` dan `business/portfolio/` tidak tertimpa; verifikasi build dilakukan di `frontend/`)* — bisa ditambahkan terpisah jika user meminta sinkronisasi export statis.
- Membangun sistem pembayaran/tiket berbayar (Midtrans/Xendit) atau chat real-time WebSocket di dalam platform (tetap menggunakan handoff WhatsApp setelah ajakan kolaborasi diterima).
- Mengubah sistem autentikasi demo atau desain visual dasar (tetap memakai Tailwind CSS v4 dengan palet zinc & `#0f3d64`).

### Anti-Goals
- Menyisakan istilah *co-founder*, *equity split*, *vesting*, *angel investor*, atau *pre-seed* pada copywriting dan filter utama.
- Menampilkan angka klaim fiktif/placeholder seperti "2.840+ Founder" atau "Rp 48 M+ Pendanaan" pada halaman utama.
- Merusak alur navigasi, build Next.js (`npm run build`), atau test unit yang sudah ada.

---

## 3. Constraints

- **Frontend:** Next.js 16 + React 19 + Tailwind CSS v4 di `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/`.
- **Backend Blueprint:** MySQL 8+ (`backend/database.sql`) dan Laravel Sanctum REST API (`backend/routes_api.php`).
- **Bahasa:** Bahasa Indonesia konsisten di seluruh UI publik dan portal member.
- **Brand:** Tetap menggunakan nama **MERINTIS** (keputusan default; dapat diubah jika user meminta nama brand lain sebelum/saat implementasi).

---

## 4. Approaches Considered & Urutan Eksekusi

Tiga pendekatan dipertimbangkan:
1. **Pendekatan A (Frontend Repositioning Lengkap):** Ubah copywriting + struktur fitur `/network`, `/business`, dan `/event` ke B2B Komunitas Pengusaha tanpa menyentuh backend. Trade-off: cepat terasa di UI, tapi blueprint backend tertinggal.
2. **Pendekatan B (Copywriting Saja):** Hanya mengganti teks dan mengaktifkan `#fitur`. Trade-off: paling cepat, tapi filter ekuitas di `/network` tetap tidak cocok untuk pengusaha.
3. **Pendekatan C (Full-Stack Blueprint):** Pendekatan A + pembaruan `database.sql` dan `routes_api.php`. Trade-off: ruang lingkup terbesar.

**Pilihan User (`abc urutkan`):** Mengeksekusi seluruh perbaikan secara berurutan dalam **3 tahap vertikal** yang saling membangun:
- **Tahap 1:** Copywriting, Metadata, & Pembersihan Jargon di seluruh halaman utama + perbaikan `#fitur`.
- **Tahap 2:** Upgrade Fitur Frontend (`/network` B2B Matchmaking, `/business` Menawarkan/Mencari, `/event` Pelatihan & Business Matching).
- **Tahap 3:** Penyelarasan `backend/database.sql` dan `backend/routes_api.php`.

---

## 5. Rancangan Detail per Tahap

### Tahap 1 — Copywriting & Repositioning Komunitas Pengusaha
Target file:
- `frontend/src/app/layout.tsx`
- `frontend/src/app/page.tsx`
- `frontend/src/app/dashboard/page.tsx`
- `frontend/src/app/login/page.tsx`
- `frontend/src/app/register/page.tsx`
- `frontend/src/app/kemitraan/page.tsx`
- `frontend/src/app/akun/page.tsx`
- `frontend/src/app/admin/page.tsx`
- `frontend/src/app/super-admin/page.tsx`
- `frontend/src/components/CommunityLayout.tsx`
- `frontend/src/components/MemberBusinessMarquee.tsx`
- `frontend/src/context/AuthContext.tsx`

*(Keputusan desain: seluruh layar portal termasuk `akun`, `admin`, `super-admin`, `CommunityLayout`, dan `AuthContext` ikut dibersihkan label/copywriting-nya agar tidak ada sisa jargon startup seperti "Founder", "Startup", "MVP Meluncur", atau "AgriTech" di navigasi maupun panel moderasi.)*

Keputusan konten & copywriting:
1. **Metadata (`layout.tsx`):** Ubah title & description ke *"MERINTIS — Komunitas Pengusaha & Jaringan Kolaborasi B2B Indonesia"*, fokus pada pemilik bisnis, pelatihan praktis, dan temu bisnis antar usaha.
2. **Landing Page (`page.tsx`):**
   - **Navbar:** Link tetap rapi (`Fitur`, `Direktori Bisnis`, `Cara Kerja`, `Testimoni`, `FAQ`), tombol utama `Daftar Anggota`.
   - **Hero:** Eyebrow singkat (*"Komunitas Pengusaha & Pelatihan B2B"*), headline langsung ke manfaat (*"Temukan Mitra Bisnis yang Tepat, Tumbuh Bersama Pengusaha Lain."*), subhead spesifik tentang pemilik usaha yang saling bertemu di pelatihan, bertukar peluang supplier–klien, dan membuka kerja sama B2B.
   - **Preview Direktori di Hero:** 3 contoh kartu anggota pengusaha nyata-gaya (misalnya pemilik usaha distribusi logistik, pemilik klinik/jasa kesehatan, dan pemilik usaha manufaktur/kemasan) yang menampilkan **Menawarkan** dan **Sedang Mencari**, bukan CTO atau Angel Investor.
   - **Aktifkan `#fitur` (`Features`):** Render komponen `Features` di `Home()` dengan 4 pilar komunitas pengusaha:
     1. *Matchmaking Pengusaha B2B* (cari supplier, vendor, distributor, atau partner proyek sesuai sektor & skala usaha)
     2. *Direktori Bisnis & Peluang Kerja Sama* (profil usaha lengkap dengan kebutuhan dan penawaran B2B)
     3. *Pelatihan Praktis & Business Matching* (kelas operasional, workshop bisnis, dan sesi temu bisnis antar peserta)
     4. *Kemitraan & Jejaring Lintas Kota* (kolaborasi sponsor, venue, media, dan praktisi bisnis)
   - **Hapus Klaim Angka Placeholder:** Jangan menampilkan angka fiktif (*2.840+ Founder*, *Rp 48 M+*, *500+ Kuota*). Gunakan pernyataan jujur berbasis kapabilitas platform atau label contoh portofolio.
   - **How It Works, Testimonials, FAQ, CTA, Footer:** Seluruhnya ditulis ulang tanpa jargon startup/equity dan tanpa pola kalimat klise AI (*"bukan sekadar X, melainkan Y"*, daftar negasi berulang).
3. **Dashboard (`dashboard/page.tsx`), Auth (`login`, `register`), Kemitraan (`kemitraan/page.tsx`):**
   - Ganti hero Bahasa Inggris (*"Meet People Who Are Building Something"*) menjadi Bahasa Indonesia untuk komunitas pengusaha.
   - Ganti opsi peran di `/register` ke peran pemilik usaha (Pemilik Usaha / UMKM, Direktur / Owner PT/CV, Supplier / Manufaktur, Distributor / Reseller, Penyedia Jasa B2B).
   - Rapikan deskripsi tutorial menu & hero di `/kemitraan` agar konsisten memakai istilah *pengusaha / pemilik bisnis* dan tidak menampilkan angka placeholder fiktif.

---

### Tahap 2 — Upgrade Fitur Frontend B2B & Pelatihan
Target file:
- `frontend/src/context/MatchmakingContext.tsx`
- `frontend/src/app/network/page.tsx`
- `frontend/src/components/CollabRequestModal.tsx`
- `frontend/src/components/CollabInboxView.tsx`
- `frontend/src/app/business/page.tsx`
- `frontend/src/app/event/page.tsx`

Keputusan desain fitur:
1. **`MatchmakingContext.tsx` & `/network`:**
   - Ganti dimensi filter dari `roleCategory / commitment / equity` menjadi:
     - **Sektor Usaha (`sector`):** `"F&B & Kuliner"` | `"Manufaktur & Produksi"` | `"Jasa & Agensi"` | `"Ritel & Distribusi"` | `"Teknologi & Digital"` | `"Agribisnis & Logistik"`
     - **Skala Usaha (`businessScale`):** `"UMKM / Rintisan"` | `"Berkembang (CV/PT)"` | `"Mapan / Nasional"`
     - **Tujuan Kolaborasi (`collabGoal`):** `"Cari Supplier / Vendor"` | `"Cari Distributor / Reseller"` | `"Cari Klien B2B"` | `"Partner Proyek / JV"`
   - Tambah field `offers` (Apa yang ditawarkan bisnis ini) dan `needs` (Apa yang sedang dicari) di setiap profil pengusaha, serta `trainingBatch` (opsional, misal `"Batch Pelatihan Q4 2026"`).
   - Gunakan `STORAGE_KEY = "merintis_b2b_collab_v2"` agar tidak konflik dengan data `localStorage` versi co-founder lama.
   - Pertahankan mekanisme privasi: nomor WhatsApp baru terbuka setelah ajakan kolaborasi berstatus `accepted`.
2. **`CollabRequestModal.tsx` & `CollabInboxView.tsx`:**
   - Ganti input *Peran Ditawarkan / Komitmen / Ekuitas* menjadi:
     - **Jenis Kolaborasi (`collabGoal`)**
     - **Skema / Skala Kerja Sama (`proposedScheme`)** — misal: `"Pengadaan / Beli Putus"`, `"Reseller / Distribusi"`, `"Bagi Hasil / Joint Venture"`, `"Jasa / Retainer B2B"`
     - **Ringkasan Penawaran atau Kebutuhan Bisnis** (min. 30 karakter)
     - **Tautan Katalog / Profil Usaha** (opsional)
   - Perbarui label & status di `CollabInboxView.tsx` agar berbicara tentang *Ajakan Kerja Sama B2B* dan *Mitra Bisnis*.
3. **`/business` (`business/page.tsx`):**
   - Menyatukan data bisnis dengan daftar anggota di `MatchmakingContext` (setiap kartu bisnis terhubung ke profil pemilik usaha yang sama melalui `ownerId` / `id`), lengkap dengan ringkasan **Menawarkan (`offers`)** dan **Sedang Mencari (`needs`)**.
   - Tampilkan hitungan statistik aktual dari data bisnis yang tersedia (bukan angka statis `1.200+` / `300+`).
   - Tombol **Ajak Kerja Sama** di kartu bisnis langsung membuka `CollabRequestModal` yang sama dengan `/network`, dan otomatis menyinkronkan status (`Menunggu Respon` / `Buka WhatsApp`) melalui `MatchmakingContext` *(keputusan desain: menghindari link pencarian kosong karena dataset yang terpisah)*.
4. **`/event` (`event/page.tsx`):**
   - Ubah menjadi **Pelatihan & Agenda Temu Bisnis** dengan filter kategori: `Semua`, `Pelatihan & Workshop`, `Business Matching`, dan `Kopdar Pengusaha` (selain filter format `Offline` / `Online` dan `Kota`).
   - Perbarui daftar acara agar mencerminkan pelatihan bisnis nyata (misal: *Pelatihan Skala Operasional & Manajemen Kas*, *Sesi Business Matching B2B: Supplier & Distributor*, *Workshop Legalitas PT/CV & Kontrak Kerja Sama B2B*).

---

### Tahap 3 — Penyelarasan Backend Blueprint
Target file:
- `backend/database.sql`
- `backend/routes_api.php`

Keputusan desain data & API:
1. **`backend/database.sql` (MySQL 8+):**
   - `users`: autentikasi, `role` (`member`, `admin`, `super_admin`), `status` (`active`, `suspended`).
   - `member_profiles`: relasi 1:1 ke `users` — `title`, `city`, `sector`, `business_scale`, `collab_goal`, `offers_summary`, `needs_summary`, `training_batch`, `phone_whatsapp`, `is_verified`.
   - `businesses`: relasi N:1 ke `users` — `name`, `entity_name`, `sector`, `business_scale`, `city`, `description`, `offers_summary`, `needs_summary`, `website_url`, `is_circle_partner`, `is_official_pt_cv`.
   - `b2b_opportunities`: papan kebutuhan & penawaran B2B (`business_id`, `user_id`, `type`: `need` | `offer`, `title`, `sector`, `description`, `budget_range`, `city`, `status`: `open` | `closed`).
   - `collab_requests`: ajakan kolaborasi B2B (`sender_id`, `recipient_id`, `collab_goal`, `proposed_scheme`, `proposal_summary`, `catalog_url`, `status`: `pending` | `accepted` | `declined`, `feedback_note`).
   - `training_events`: jadwal pelatihan, workshop, dan business matching (`title`, `description`, `event_category`: `pelatihan` | `business_matching` | `kopdar`, `format`: `offline` | `online`, `batch_name`, `city`, `location`, `starts_at`, `ends_at`, `capacity`, `is_member_only`, `status`: `draft` | `published` | `completed`).
   - `event_rsvps`: pendaftaran & kehadiran peserta (`event_id`, `user_id`, `status`: `registered` | `checked_in` | `cancelled`, `checked_in_at`).
   - `partnerships`: pengajuan kemitraan (`user_id` nullable, `type`: `sponsor` | `venue` | `media` | `mentor`, `brand_name`, `pic_name`, `email`, `whatsapp`, `city`, `social_url`, `notes`, `status`: `pending` | `approved` | `rejected`).
2. **`backend/routes_api.php`:**
   - **Public:** `POST /register`, `POST /login`, `GET /members` (tanpa PII `phone_whatsapp`), `GET /businesses`, `GET /events`, `POST /partnerships`.
   - **Authenticated (`auth:sanctum`):** profil pengusaha (`/me/profile`), kelola bisnis (`/me/businesses`), papan peluang B2B (`/opportunities`), matchmaking B2B (`/collab-requests`, accept/decline), RSVP pelatihan (`/events/{id}/rsvp`, `/events/{id}/checkin`).
   - **Admin (`role:admin,super_admin`):** kurasi verifikasi anggota/bisnis, persetujuan kemitraan, pengelolaan jadwal pelatihan & event.
   - **Super Admin (`role:super_admin`):** manajemen role & status akun pengguna.

---

## 6. Left to the Builder

- Penamaan exact tipe TypeScript internal tambahan atau helper formatting di `frontend/`.
- Gaya micro-styling Tailwind pada badge `Menawarkan / Mencari` selama tetap konsisten dengan desain clean zinc + `#0f3d64` yang sudah ada.
- Pembersihan duplikasi folder `frontend/src/contexts/` (jika tidak dipakai oleh import mana pun) dapat dilakukan sekalian saat Tahap 2 agar tidak membingungkan.
- Penamaan Controller di `backend/routes_api.php` (mengikuti konvensi Laravel standar seperti `MemberController`, `BusinessController`, `CollabRequestController`, `OpportunityController`, `TrainingEventController`, `PartnershipController`, `AdminController`).
