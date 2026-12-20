# Design Spec: Smart B2B Matchmaking — GMEDIA Academy (Opsi A)

**Date:** 2026-11-29  
**Status:** Draft — Menunggu Persetujuan  
**Target Platform:** `academy.gmedia.id` (`/business/`, `/network/`, `/akun/`, `api/index.php`)

---

## 1. Intent & Why
Saat ini, direktori **381 member** GMEDIA Academy (Batch 1–8) masih pasif dan kurang akurat untuk kolaborasi bisnis nyata:
- Seluruh member di `/business/` hanya dikelompokkan ke 2 sektor (`Teknologi, Software & AI` atau `Ritel & E-Commerce`), padahal data nyata mencakup F&B/Kuliner, Properti & Konstruksi, Travel/Umroh, Konveksi/Fashion, Digital Agency, Pendidikan, Kesehatan, dan Agribisnis.
- Alur kolaborasi hanya mendukung skema **Co-Founder / Equity**, padahal mayoritas UMKM membutuhkan kerja sama **Supplier/Vendor, Reseller/Distributor, Joint Project, atau Jasa B2B**.
- Modal `Detail Bisnis` di `/business/` belum terhubung langsung ke pengajuan kolaborasi.

**Tujuan:** Mengubah direktori 381 member menjadi ekosistem **Smart B2B Matchmaking** yang mempertemukan pengusaha secara akurat berdasarkan **sektor nyata**, **kebutuhan (`needs`)**, dan **penawaran (`offers`)**.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
1. **Klasifikasi Sektor Nyata:** Memetakan seluruh 381 member ke 8 sektor industri yang akurat di `database_real.json` dan filter `/business/`.
2. **Profil "Butuh & Tawarkan" (`needs` & `offers`):** Setiap member memiliki daftar hal yang sedang dicari dan layanan/produk yang bisa ditawarkan (diisi otomatis secara cerdas dari data SQL awal dan dapat diedit member di `/akun/`).
3. **Kolaborasi B2B Langsung dari `/business/`:** Modal `Detail Bisnis` menyediakan tombol **"Ajukan Kolaborasi B2B"** dengan pilihan tipe kerja sama fleksibel (*Supplier / Vendor*, *Reseller / Distributor*, *Joint Project*, *Jasa / Agency*, *Co-Founder / Equity*).
4. **Rekomendasi Smart Match:** Menampilkan indikator kecocokan (sektor komplementer atau kesamaan kota) agar pengusaha cepat menemukan partner relevan.

### Non-Goals
- Sistem pembayaran/escrow transaksi B2B.
- Real-time WebSocket chat (kontak WhatsApp/Email tetap dibuka setelah kolaborasi berstatus `accepted`).
- Papan tender/iklan terbuka (Opsi B — dapat ditambahkan di fase berikutnya).

### Anti-Goals
- **Tidak membocorkan PII** (`phoneWhatsapp`, `email` pribadi) kepada `guest` atau `member` sebelum permintaan kolaborasi diterima (`accepted`).
- **Tidak memaksa skema pembagian saham (equity)** pada pengajuan kolaborasi B2B reguler.

---

## 3. Approaches Considered
- **Opsi A — Smart B2B Matchmaking ("Cari Partner & Tawarkan Layanan") [Dipilih]:** Memperbaiki akurasi sektor 381 member, menambah `needs`/`offers`, dan menyambungkan `/business/` langsung ke pengajuan kolaborasi B2B fleksibel. Nilai guna langsung terasa tanpa mengubah arsitektur besar.
- **Opsi B — Papan Proyek & Tender Komunitas:** Memerlukan moderasi Admin aktif agar tidak menjadi papan spam/iklan.
- **Opsi C — Klaster Ekosistem & Agenda Temu Bisnis:** Bagus untuk komunitas jangka panjang, tetapi tidak langsung memfasilitasi deal 1-on-1.

---

## 4. Technical Design & Components

### A. Data & Importer (`import_members.py` & `database_real.json`)
- Menambahkan field pada `users` dan `founders`:
  - `sector`: Salah satu dari 8 sektor nyata (`F&B & Kuliner`, `IT, Software & Digital`, `Properti & Konstruksi`, `Fashion & Konveksi`, `Travel, Jasa & Event`, `Pendidikan & Kesehatan`, `Agribisnis & Peternakan`, `Ritel & Perdagangan`).
  - `needs`: Array/string kebutuhan bisnis (mis. `["Digital Marketing", "Packaging & Percetakan"]`).
  - `offers`: Array/string layanan/produk yang ditawarkan (mis. `["Produksi Katering Harian", "Supply Bahan Baku"]`).
- Regenerasi `database_real.json` dengan tetap mempertahankan `passwordHash` (`gmedia123`), `sys-superadmin`, `sys-admin`, dan seluruh data yang sudah ada.

### B. Backend API (`public_html/api/index.php` & `backend/api/index.php`)
- **`update_profile`:** Mengizinkan member memperbarui `needs`, `offers`, dan `sector` milik sendiri (tervalidasi oleh session).
- **`create_collab`:** Menerima field baru `collabType` (`Supplier / Vendor`, `Reseller / Distributor`, `Joint Project`, `Jasa / Agency`, `Co-Founder / Equity`) selain `roleOffered`, `ideaSummary`, dan `proposedCommitment`/`proposedEquity` (opsional untuk non-equity).
- **Scoping:** Tetap menjaga `phoneWhatsapp` dan `email` tertutup sampai `status === 'accepted'`.

### C. Frontend (`/business/`, `/akun/`, `/network/`)
- **`/business/` (`211p8a2xs822j.js`):**
  - Filter kategori menggunakan 8 sektor nyata (bukan hanya 2 sektor).
  - Kartu menampilkan `Nama Founder` → `Bisnis` → `Kuliah` & `Alamat` + ringkasan singkat `Butuh` / `Tawarkan`.
  - Modal `Detail Bisnis` dilengkapi tombol **"Ajukan Kolaborasi B2B"** yang membuka form pengajuan B2B langsung ke `POST /api/index.php` (`action: "create_collab"`).
- **`/akun/` & `/network/`:**
  - Member dapat memperbarui `needs` & `offers` di profil, dan melihat `collabType` pada daftar permintaan kolaborasi.
- **Service Worker (`sw.js`):** Bump `CACHE_NAME` agar seluruh browser langsung menerima pembaruan.

---

## 5. Verification Plan
1. Uji lokal dengan PHP 8.4: `update_profile` (ubah `needs`/`offers`/`sector`), `create_collab` dengan `collabType: "Supplier / Vendor"`, dan verifikasi kontak tetap tertutup sebelum `accepted`.
2. Deploy ke cPanel `academy.gmedia.id` dan verifikasi live pada `/api/index.php` serta `/business/`.
