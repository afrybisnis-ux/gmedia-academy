# Design Specification: Halaman Portofolio Usaha Lengkap (Business Showcase)

**Tanggal:** 2026-12-23  
**Status:** Approved  
**Target Platform:** MERINTIS / GMEDIA Academy — langsung di `public_html/` (`public_html/business/portfolio/`, patch ringan pada `/business/` & `/akun/`, serta `public_html/api/index.php` disinkronkan ke `backend/api/index.php`)

---

## 1. Intent & Why

Saat ini direktori bisnis komunitas (`/business/`) baru menampilkan kartu ringkas dan modal detail singkat (nama brand, badan hukum, kategori, kota, deskripsi singkat, link website, dan tombol kolaborasi). Di sisi backend (`public_html/api/index.php`), endpoint `submit_business` sebenarnya sudah mendukung data media sosial bisnis, logo, dan hingga 6 item `catalogItems`, namun belum dimanfaatkan menjadi halaman **portofolio usaha yang utuh dan meyakinkan**.

**Tujuan:** Menghadirkan **Halaman Portofolio Usaha Lengkap per Member** agar setiap anggota komunitas memiliki etalase bisnis profesional yang menampilkan katalog produk/layanan, galeri proyek/studi kasus, ringkasan traksi usaha, dan endorsement dari sesama member komunitas — sekaligus tetap menjaga privasi kontak bisnis dengan aturan **member login dulu** sebelum kontak bisnis dan fitur interaksi terbuka.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
1. **Halaman Portofolio Usaha Khusus (`/business/portfolio/?id=<businessId>`):** Menampilkan profil usaha lengkap: logo, nama brand, badan hukum, badge terverifikasi, tagline, tahun berdiri, skala tim/klien, katalog produk/layanan (`catalogItems`), galeri proyek/studi kasus (`portfolioItems`), dan endorsement dari sesama member (`endorsements`).
2. **Privasi & Akses "Member Login Dulu":**
   - Pengunjung belum login (`guest`) yang membuka link portofolio usaha hanya melihat ringkasan profil publik (nama brand, sektor, kota, tagline, deskripsi, katalog & galeri proyek), **tanpa** kontak langsung (`whatsappBusiness`, `emailBusiness`, `ownerEmail`).
   - Tombol **"Hubungi WA Bisnis"**, **"Ajukan Kolaborasi B2B"**, dan **"Beri Endorsement"** hanya aktif setelah login sebagai member aktif; bagi `guest`, tombol diarahkan ke `/login/` dengan pesan jelas agar masuk sebagai member terlebih dahulu.
   - Penegakan dilakukan di **server (`scope_state_for_user`)** agar `whatsappBusiness`, `emailBusiness`, dan `ownerEmail` tidak pernah terkirim di payload JSON untuk `guest`.
3. **Pengelolaan Portofolio Mandiri oleh Pemilik Usaha:** Member pemilik usaha dapat menambah/mengedit tagline, tahun berdiri, skala tim/klien, katalog produk/layanan (maks. 6 item), dan galeri proyek/studi kasus (maks. 6 proyek + upload gambar) dari halaman `/business/` atau `/akun/`.
4. **Endorsement Sesama Member:** Member aktif yang sudah login dapat memberikan 1 endorsement/testimoni singkat (plus opsi hapus milik sendiri) pada bisnis member lain (tidak boleh meng-endorse bisnis milik sendiri).
5. **Tombol Bagikan Link Portofolio:** Memudahkan member menyalin tautan `/business/portfolio/?id=<id>` untuk dibagikan ke sesama member maupun calon relasi.

### Non-Goals
- Sistem pembayaran, keranjang belanja, atau checkout langsung dari katalog produk/jasa.
- Papan peluang / bursa tender proyek B2B (Opsi 2 — dapat dibangun di fase terpisah).
- Chat real-time di dalam aplikasi (komunikasi lanjutan tetap melalui WhatsApp Bisnis / Email Bisnis atau alur `create_collab`).
- Migrasi backend dari PHP JSON (`database_real.json`) ke MySQL/Laravel pada tahap ini.

### Anti-Goals
- **Tidak membocorkan kontak bisnis (`whatsappBusiness`, `emailBusiness`) ke `guest`** di API maupun di HTML/JS publik.
- **Tidak memakai dynamic route Next.js `[slug]`** yang gagal pada `output: "export"` di cPanel tanpa rewrite server tambahan; gunakan query parameter (`/business/portfolio/?id=<id>`).
- **Tidak memaksa semua field portofolio wajib diisi** saat mendaftar bisnis baru (cukup nama usaha & info dasar; katalog dan galeri proyek bersifat opsional dan dapat dilengkapi kapan saja).

---

## 3. Constraints

* **Strategi Frontend & Deployment (Diputuskan User — Opsi 1):** Folder `frontend/src/` masih berupa versi lama (Oktober–November), sedangkan seluruh update produksi Desember dikerjakan langsung di `public_html/`. Oleh karena itu, **jangan** menjalankan `npm run build` dari `frontend/` ke `public_html/`. Halaman `/business/portfolio/` dibangun sebagai halaman statis mandiri di `public_html/business/portfolio/index.html` (+ aset JS/CSS khusus portofolio) yang membaca `?id=...` dan memanggil `/api/index.php` secara langsung, disertai patch bedah-ringan pada halaman `/business/` dan `/akun/` di `public_html/` untuk menautkan ke halaman portofolio.
* **Backend:** PHP 8+ pada `public_html/api/index.php` (disinkronkan dengan `backend/api/index.php`) dengan penyimpanan JSON `database_real.json` + mirror file.
* **Upload Gambar:** Mengikuti pola `upload_business_logo` yang sudah ada (validasi tipe MIME JPEG/PNG/WebP, batas ukuran maks. 2 MB, simpan ke folder upload yang aman di `public_html/api/uploads/...`).
* **Bahasa UI & Desain:** Bahasa Indonesia, mengikuti gaya visual yang sudah dipakai di `public_html/` (palet zinc/slate & aksen biru `#0f3d64`).
* **Service Worker:** Naikkan versi `CACHE_NAME` di `public_html/sw.js` agar browser langsung memuat pembaruan.

---

## 4. Approaches Considered

1. **Opsi 1 (Dipilih): Halaman Portofolio Usaha Lengkap per Member (*Business Showcase*)**
   * **Cara kerja:** Memperkaya entitas bisnis (`submissions`) dengan profil traksi, galeri proyek (`portfolioItems`), dan endorsement member (`endorsements`), lalu menampilkannya di halaman khusus `/business/portfolio/?id=...` dengan proteksi akses kontak khusus member login.
   * **Trade-off:** Fokus memperkuat kredibilitas dan kedalaman profil tiap bisnis; belum otomatis menambah arus permintaan proyek harian seperti bursa tender.
   * **Alasan dipilih:** Langsung menjawab kebutuhan utama user untuk menampilkan portofolio bisnis usaha di atas fondasi `catalogItems` dan direktori `/business` yang sudah ada.
2. **Opsi 2: Papan Peluang & Bursa Proyek B2B (*Need & Offer Board*)**
   * **Cara kerja:** Menambah papan posting kebutuhan & penawaran proyek antar-member dengan fitur kirim proposal.
   * **Trade-off:** Memerlukan moderasi admin rutin agar tidak menjadi papan spam, dan kurang efektif bila profil portofolio tiap usaha masih terlalu tipis.
3. **Opsi 3: Gabungan Bertahap (Portofolio Dulu → Bursa Peluang B2B)**
   * **Cara kerja:** Mengerjakan Opsi 1 lalu melanjutkan ke Opsi 2.
   * **Trade-off:** Cakupan pengerjaan lebih besar; dapat dilanjutkan ke Opsi 2 nanti setelah Opsi 1 berjalan stabil.

---

## 5. Arsitektur Data & Kontrak API

### A. Struktur Data Tambahan pada `submissions` (`database_real.json`)
Field baru yang ditambahkan ke setiap item bisnis di `state['submissions']` (backward-compatible: jika kosong pada data lama, fallback ke default kosong):

```json
{
  "tagline": "Solusi logistik B2B antarkota Jawa-Bali",
  "foundedYear": "2022",
  "teamSize": "11-50 orang",
  "highlights": ["120+ klien aktif", "Pengiriman 15 kota"],
  "portfolioItems": [
    {
      "id": "pf-17349...",
      "title": "Digitalisasi Rute Distribusi FMCG",
      "clientName": "PT Nusantara Pangan",
      "year": "2025",
      "resultSummary": "Menurunkan biaya kosong armada sebesar 28% dalam 3 bulan.",
      "imageUrl": "/api/uploads/portfolio/...",
      "projectUrl": "https://..."
    }
  ],
  "endorsements": [
    {
      "id": "end-17349...",
      "authorUserId": "usr-123",
      "authorName": "Budi Santoso",
      "authorCompany": "PT Maju Jaya",
      "message": "Kerja sama tepat waktu dan sangat transparan.",
      "createdAt": "23 Dec 2026"
    }
  ]
}
```

### B. Perubahan & Endpoint Baru di `public_html/api/index.php` (dan `backend/api/index.php`)
1. **`scope_state_for_user` (Server-Side Privacy Gate — Wajib):**
   - Jika user adalah `guest` (`$currentUser === null`): pada setiap item di `$clean['submissions']`, kosongkan `whatsappBusiness`, `emailBusiness`, dan `ownerEmail`.
   - Jika user sudah login (`member`, `admin`, `super_admin`): `whatsappBusiness` dan `emailBusiness` dikirim agar tombol kontak bisnis di halaman portofolio dapat digunakan.
2. **`submit_business` / `create_submission` (Diperluas):**
   - Menerima dan mensanitasi field baru: `tagline` (maks. 140 karakter), `foundedYear` (4 digit tahun opsional), `teamSize` (maks. 40 karakter), `highlights` (array maks. 4 item @ 80 karakter), dan `portfolioItems` (array maks. 6 proyek; masing-masing `id`, `title`, `clientName`, `year`, `resultSummary`, `imageUrl`, `projectUrl`).
   - Mempertahankan `endorsements` yang sudah ada saat pemilik mengedit bisnis (tidak tertimpa kosong).
   - Memperbaiki pengecekan admin agar mengenali `['admin', 'super_admin']`.
3. **`upload_portfolio_image` (Baru — `require_auth`):**
   - Menerima `imageBase64` (data URL JPEG/PNG/WebP, maks. 2 MB), menyimpan file secara aman di direktori upload proyek, dan mengembalikan `{ status: "ok", imageUrl: "..." }`.
4. **`add_endorsement` (Baru — `require_auth`):**
   - Input: `businessId`, `message` (10–300 karakter).
   - Validasi: bisnis harus ditemukan & `approved`; user tidak boleh meng-endorse bisnis miliknya sendiri; maksimal 1 endorsement per user per bisnis (jika sudah pernah, memperbarui pesan endorsement-nya).
5. **`delete_endorsement` (Baru — `require_auth`):**
   - Input: `businessId`, `endorsementId`.
   - Otorisasi: hanya pembuat endorsement (`authorUserId`), pemilik bisnis, atau `admin`/`super_admin` yang dapat menghapus.

---

## 6. Rancangan Antarmuka (Frontend)

### A. Halaman Portofolio Usaha (`/business/portfolio/?id=<id>`)
- **Header Hero Usaha:** Logo usaha, nama brand, badge legalitas (`PT/CV` / `Circle Partner`), nama founder & batch, sektor, kota, tahun berdiri, skala tim, tagline, dan tombol **"Bagikan Link"** (salin URL + toast konfirmasi).
- **Bar Aksi Utama (Dipengaruhi Status Login):**
  - **Jika sudah login (`member`+):** Tombol **"Ajukan Kolaborasi B2B"** (membuka modal kolaborasi ke founder pemilik bisnis), tombol **"Hubungi WA Bisnis"** (jika `whatsappBusiness` terisi), serta link Website / Instagram / TikTok bisnis.
  - **Jika belum login (`guest`):** Panel ajakan sopan **"Masuk sebagai Member untuk Melihat Kontak Bisnis & Mengajukan Kolaborasi"** dengan tombol langsung ke `/login/`.
- **Bagian 1 — Tentang Usaha & Pencapaian:** Deskripsi lengkap + chip `highlights` (traksi/pencapaian).
- **Bagian 2 — Katalog Produk & Layanan:** Grid kartu dari `catalogItems` (nama paket/produk, kisaran harga, deskripsi). Disembunyikan rapi jika belum diisi.
- **Bagian 3 — Portofolio Proyek & Studi Kasus:** Grid kartu dari `portfolioItems` (thumbnail gambar, judul proyek, nama klien, tahun, ringkasan hasil/dampak, link proyek jika ada).
- **Bagian 4 — Endorsement Sesama Member:** Daftar testimoni terverifikasi (nama & perusahaan pemberi endorsement). Jika login dan bukan pemilik bisnis, tampil form singkat **"Beri Endorsement"**.
- **Tombol Edit untuk Pemilik:** Jika user login adalah pemilik bisnis (atau admin), tampil tombol **"Edit Portofolio Usaha"** di header.

### B. Integrasi di Halaman yang Sudah Ada (`public_html/`)
- **`public_html/business/`:** Patch ringan untuk menambahkan tombol **"Lihat Portofolio"** pada setiap kartu bisnis dan di dalam modal detail yang menavigasi ke `/business/portfolio/?id=<id>`. Form editor portofolio lengkap (input `tagline`, `foundedYear`, `teamSize`, `highlights`, `catalogItems`, dan `portfolioItems` + upload foto proyek) dapat diakses langsung dari halaman `/business/portfolio/?id=<id>` oleh pemilik bisnis (serta tautan pintasan dari modal *Kelola Bisnis* di `/business/`).
- **`public_html/akun/`:** Patch ringan untuk menambahkan pintasan **"Kelola Portofolio Bisnis Saya"** yang mengarahkan pemilik ke halaman portofolio usahanya.

---

## 7. Keputusan Desain yang Saya Ambil (*Design Calls*)

Hal-hal berikut saya tetapkan sebagai default yang masuk akal agar implementasi rapi (silakan koreksi jika ingin berbeda):
1. **Batas Item:** Maksimal **6 item katalog produk/jasa** (mengikuti batas yang sudah ada di API) dan **6 proyek portofolio** per bisnis, dengan ukuran gambar upload maks. **2 MB** (JPEG/PNG/WebP).
2. **Aturan Endorsement:** 1 member dapat memberi 1 endorsement per bisnis (dan bisa mengedit/menghapusnya), tidak boleh meng-endorse bisnis sendiri, dan pemilik bisnis atau admin dapat menghapus endorsement yang tidak pantas.
3. **URL & Arsitektur Portofolio:** Memakai halaman statis mandiri `public_html/business/portfolio/index.html` dengan query parameter `/business/portfolio/?id=<id>` (bukan rebuild `frontend/src/`) agar aman untuk hosting cPanel dan tidak menimpa update live di `public_html/`.
4. **Akses Guest:** Pengunjung tanpa login tetap dapat melihat ringkasan etalase (profil, katalog, proyek), namun seluruh kontak bisnis (`whatsappBusiness`, `emailBusiness`), tombol kolaborasi, dan form endorsement dikunci sampai login. *(Jika kamu ingin seluruh halaman portofolio sama sekali tidak bisa dibuka tanpa login dan langsung redirect ke `/login/`, beri tahu saja agar kita ubah.)*

---

## 8. Left to the Builder

* Struktur modul JS/CSS di `public_html/business/portfolio/` (misal `portfolio.js`, `portfolio.css`) dan cara paling bersih menyisipkan tombol tautan *"Lihat Portofolio"* di `public_html/business/` & `public_html/akun/` tanpa merusak bundle yang ada.
* Penamaan detail direktori upload gambar proyek (misal `public_html/api/uploads/portfolio/`) dan mekanisme fallback jika folder belum ada.
* Penanganan state loading, empty state, dan notifikasi toast agar konsisten dengan gaya visual `public_html/` yang sudah ada.
* Pengujian lokal (PHP built-in server untuk `public_html/` termasuk uji privasi `guest` vs `member`, upload gambar, endorsement) dan sinkronisasi `public_html/api/index.php` ke `backend/api/index.php`.
