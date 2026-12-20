# Design Specification: MERINTIS Full Platform Roadmap (Fase 1–4)

**Tanggal:** 2026-11-27  
**Status:** Ready for Human Approval (Builder Check Passed)  
**Scope:** Melengkapi Blueprint Skema SQL (`backend/database.sql`) dan Kontrak API (`backend/routes_api.php`) untuk Fase 1–4. *(Catatan: Scaffolding aplikasi Laravel penuh di `backend/` berada di luar cakupan tahap ini kecuali diminta terpisah.)*

---

## 1. Intent & Why

Saat ini MERINTIS memiliki UI frontend yang cukup lengkap (`frontend/src/app/`), termasuk landing page, autentikasi, dashboard, direktori founder & matchmaking (`/network`), direktori bisnis (`/business`), kemitraan (`/kemitraan`), event (`/event`), dan panel admin (`/admin`, `/super-admin`). Namun seluruh data masih bersifat statis atau tersimpan di `localStorage`, sementara `backend/database.sql` baru berisi 2 tabel (`users`, `businesses`) dan `backend/routes_api.php` baru berisi 4 route dasar.

Desain ini menyatukan seluruh kebutuhan menjadi satu arsitektur data relasional dan kontrak API yang konsisten untuk **7 fitur prioritas** dalam **4 fase**, sehingga:
1. Seluruh data lintas pengguna persisten di database nyata.
2. Status verifikasi founder/bisnis memiliki jejak kurasi yang dapat diaudit.
3. Ekosistem tidak berhenti di katalog statis, melainkan menghasilkan interaksi berulang (B2B Need/Offer, Co-Founder Trial, Event Check-in, Mentoring, dan Forum Validasi).

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
* Menyediakan skema SQL relasional terpadu (MySQL 8+) di `backend/database.sql` untuk Fase 1–4.
* Menyediakan kontrak endpoint REST API di `backend/routes_api.php` dengan pemisahan akses `public`, `auth:sanctum`, dan `role:admin,super_admin`.
* Menghilangkan duplikasi `frontend/src/contexts/` vs `frontend/src/context/` (konsolidasi ke `frontend/src/context/` yang dipakai `layout.tsx`).
* Memungkinkan implementasi vertikal bertahap per fase tanpa merombak ulang relasi database.

### Non-Goals
* Chat real-time berbasis WebSocket di dalam platform (kolaborasi pasca-match menggunakan milestone terstruktur + handoff WhatsApp/email).
* Payment gateway (Midtrans/Xendit) untuk tiket event atau sesi mentoring pada versi awal (cukup status booking/RSVP; integrasi pembayaran dapat ditambahkan kemudian).
* Aplikasi mobile native (iOS/Android).

### Anti-Goals
* Membiarkan `localStorage` tetap menjadi sumber data utama setelah backend aktif.
* Memberikan badge `is_verified` atau `Official PT/CV` tanpa alur pengajuan dan persetujuan admin.
* Membuat form dengan terlalu banyak field wajib yang menghambat onboarding founder.

---

## 3. Constraints

* **Database:** MySQL 8+ (`BIGINT PRIMARY KEY AUTO_INCREMENT`, `TIMESTAMP`, `JSON`, `ENUM`/string status, `FOREIGN KEY` dengan `ON DELETE CASCADE` atau `SET NULL` sesuai kebutuhan).
* **Backend:** Laravel API (`routes/api.php` dengan `auth:sanctum` middleware).
* **Frontend:** Next.js 16 + React 19 + Tailwind CSS v4 (`frontend/`).
* **Bahasa UI & Domain:** Bahasa Indonesia, fokus pada ekosistem founder, UMKM, dan startup Indonesia.

---

## 4. Approaches Considered

1. **Approach A (Dipilih): Unified SQL Schema + Phased Vertical Implementation (Fase 1 → 4)**
   * **Cara kerja:** Menulis skema SQL lengkap dan kontrak API untuk Fase 1–4 terlebih dahulu agar seluruh relasi antar-entitas (seperti `events` ↔ `partnerships` venue, `businesses` ↔ `business_opportunities`) terkunci rapi, lalu membangun controller & integrasi UI secara berurutan per fase.
   * **Trade-off:** Membutuhkan perencanaan skema awal yang sedikit lebih besar, tetapi mencegah migrasi ulang yang merusak relasi di fase berikutnya.
2. **Approach B: Incremental Schema per Phase**
   * **Cara kerja:** Hanya membuat tabel Fase 1, lalu menambah tabel baru saat Fase 2–4 dikerjakan.
   * **Trade-off:** Risiko inkonsistensi penamaan kolom dan perubahan struktur tabel lama saat fitur baru butuh relasi lintas modul.
3. **Approach C: Frontend-First `localStorage` Prototypes**
   * **Cara kerja:** Menambah semua UI baru di `localStorage` terlebih dahulu.
   * **Trade-off:** Pekerjaan ganda saat migrasi ke API nyata.

---

## 5. Arsitektur Data & Fitur per Fase

### Fase 1 — Fondasi Data, Matchmaking & Kepercayaan (*Trust Layer*)
1. **`users`**: Autentikasi, role (`member`, `admin`, `super_admin`), status (`active`, `suspended`), kontak dasar.
2. **`founder_profiles`**: Relasi 1:1 ke `users` — `role_title`, `city`, `role_category`, `commitment_level`, `equity_expectation`, `skills` (JSON), `looking_for`, `bio_summary`, `phone_whatsapp`, `linkedin_url`, `is_verified`.
3. **`businesses`**: Relasi N:1 ke `users` — `name`, `entity_name`, `category`, `city`, `description`, `stage`, `website_url`, `is_circle_partner`, `is_official_pt_cv`.
4. **`verification_submissions`**: Pengajuan verifikasi founder atau legalitas PT/CV (`target_type`: `founder` | `business`, `target_id`, `document_type`, `document_url`, `notes`, `status`: `pending` | `approved` | `rejected`, `reviewed_by`, `reviewed_at`).
5. **`collab_requests`**: Ajakan kolaborasi antar-founder (`sender_id`, `recipient_id`, `idea_summary`, `role_offered`, `proposed_commitment`, `proposed_equity`, `deck_url`, `status`: `pending` | `accepted` | `declined`, `feedback_note`).

### Fase 2 — Retensi & Transaksi Komunitas
6. **`business_opportunities` (B2B Need & Offer Board)**: Postingan kebutuhan atau penawaran bisnis dari `businesses` (`business_id`, `user_id`, `type`: `need` | `offer`, `title`, `category`, `description`, `budget_range`, `city`, `status`: `open` | `closed`).
7. **`opportunity_responses`**: Tanggapan/penawaran masuk dari member lain ke `business_opportunities` (`opportunity_id`, `responder_user_id`, `responder_business_id`, `message`, `status`: `pending` | `shortlisted` | `declined`).
8. **`collab_trials` & `collab_milestones` (Co-Founder Trial Workspace)**: Ruang uji kecocokan 2–4 minggu setelah `collab_requests.status = 'accepted'` (`collab_request_id`, `title`, `duration_weeks`, `agreement_summary`, `status`: `active` | `completed` | `cancelled`; plus daftar `collab_milestones` dengan `title`, `owner_user_id`, `due_date`, `is_completed`).

### Fase 3 — Aktivasi Ekosistem & Monetisasi
9. **`partnerships`**: Pengajuan dari `/kemitraan` (`user_id` opsional jika publik, `type`: `sponsor` | `venue` | `media` | `mentor`, `brand_name`, `pic_name`, `email`, `whatsapp`, `city`, `social_url`, `details` JSON, `status`: `pending` | `approved` | `rejected`).
10. **`events`**: Acara komunitas (`title`, `description`, `event_type`, `city`, `venue_name`, `venue_partnership_id` nullable FK ke `partnerships`, `starts_at`, `ends_at`, `capacity`, `status`: `draft` | `published` | `completed`).
11. **`event_rsvps`**: Pendaftaran & check-in peserta (`event_id`, `user_id`, `status`: `registered` | `checked_in` | `cancelled`, `checkin_token`, `checked_in_at`).
12. **`mentor_slots` & `mentor_bookings`**: Jadwal *Office Hours* 1-on-1 untuk mentor yang disetujui (`mentor_user_id`, `topic`, `slot_start`, `slot_end`, `meeting_url`, `is_booked`) dan booking dari member (`slot_id`, `mentee_user_id`, `question_summary`, `status`: `confirmed` | `completed` | `cancelled`).

### Fase 4 — Pertumbuhan Harian
13. **`forum_threads`, `forum_replies`, `forum_upvotes`**: Ruang validasi ide & tanya-jawab founder (`user_id`, `category`, `title`, `body`, `is_pinned`, `status`: `open` | `resolved`).

---

## 6. Kontrak API (`backend/routes_api.php`)

* **Public:** `POST /register`, `POST /login`, `GET /founders` (tanpa PII `phone_whatsapp`/`linkedin_url`), `GET /businesses`, `GET /events`, `POST /partnerships` (pengajuan mitra publik).
* **Authenticated (`auth:sanctum` — Bearer Token):**
  * Profile & Bisnis: `GET/PUT /me/founder-profile`, `GET/POST/PATCH /me/businesses/{id?}`, `POST /verifications`.
  * Matchmaking & Trial: `GET/POST /collab-requests`, `PATCH /collab-requests/{id}/accept|decline` (kontak WhatsApp & LinkedIn terbuka hanya jika `accepted`), `GET/POST /collab-trials`, `PATCH /collab-trials/{id}`, `PATCH /collab-milestones/{id}/toggle`.
  * B2B Board: `GET/POST /opportunities` (syarat: memiliki minimal 1 `businesses`), `GET/PATCH /opportunities/{id}`, `GET/POST /opportunities/{id}/responses`, `PATCH /opportunity-responses/{id}`.
  * Events & Mentoring: `POST /events/{id}/rsvp`, `DELETE /events/{id}/rsvp`, `POST /events/{id}/checkin`, `GET /events/{id}/attendees` (hanya untuk peserta terdaftar/hadir & admin), `GET /mentor-slots`, `POST/PATCH/DELETE /mentor-slots` (untuk mentor terverifikasi & admin), `POST /mentor-slots/{id}/book`, `DELETE /mentor-bookings/{id}`.
  * Forum: `GET/POST /forum/threads`, `PATCH /forum/threads/{id}` (resolve/pin), `POST /forum/threads/{id}/replies`, `POST /forum/threads/{id}/upvote`.
* **Admin (`role:admin,super_admin`):**
  * `GET /admin/verifications`, `PATCH /admin/verifications/{id}`, `GET /admin/partnerships`, `PATCH /admin/partnerships/{id}`, `POST/PATCH /admin/events`.
* **Super Admin (`role:super_admin`):**
  * `GET /admin/users`, `PATCH /admin/users/{id}/role`, `PATCH /admin/users/{id}/status`.

---

## 7. Keputusan Teknis yang Dikunci (*Design Calls*)

1. **Autentikasi:** Menggunakan Laravel Sanctum **Bearer Token** agar kompatibel dengan frontend Next.js yang berjalan di origin/port terpisah.
2. **Privasi Kontak (`PII`):** `phone_whatsapp` dan `linkedin_url` tidak pernah dikirim di endpoint publik `GET /founders`; hanya terbuka setelah `collab_requests.status = 'accepted'`.
3. **Pemisahan Role:** `admin` mengelola kurasi verifikasi, kemitraan, dan event; `super_admin` memegang kendali eksklusif manajemen role & suspend akun pengguna.
4. **Otorisasi Mentor:** Saat pengajuan `partnerships` bertipe `mentor` disetujui (`approved`), `user_id` ditautkan agar mentor dapat mengelola `mentor_slots` miliknya sendiri.
5. **B2B Board & Trial:** Hanya pemilik `businesses` yang dapat memposting `business_opportunities`; `collab_trials` dibuat eksplisit setelah ajakan kolaborasi berstatus `accepted`, dan kedua pihak dapat menandai milestone.

---

## 8. Left to the Builder

* Penamaan class Controller, FormRequest validation rules, dan API Resource formatter di Laravel.
* Konfigurasi pagination default (disarankan 15–20 item per halaman) dan indeks tambahan sesuai pola query.
* Mekanisme upload file (local storage vs S3-compatible) untuk `document_url` verifikasi.
* Penyesuaian komponen UI baru agar mengikuti desain Tailwind CSS v4 (palet zinc/slate & `#0f3d64`) yang sudah ada di `frontend/`.
