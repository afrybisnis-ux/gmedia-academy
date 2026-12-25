# Repositioning MERINTIS Menjadi Komunitas Pengusaha & Pelatihan B2B — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah MERINTIS secara bertahap (Tahap 1 → 3) dari platform startup/co-founder menjadi web Komunitas Pengusaha & Pelatihan B2B di seluruh copywriting, fitur matchmaking/direktori/event frontend, hingga blueprint skema SQL & kontrak API backend.

**Architecture:** Repositioning dikerjakan dalam 5 task berurutan yang menjaga `npm run build` hijau di setiap akhir task: (1) Landing page & metadata copywriting, (2) Portal member/auth/admin copywriting, (3) Ekstraksi model B2B Matchmaking murni (`src/lib/b2b-matchmaking.ts`) dengan unit test `node:test` + update `MatchmakingContext`, `/network`, modal, dan inbox, (4) Integrasi `/business` ke `MatchmakingContext` (Menawarkan/Mencari + tombol Ajak Kerja Sama langsung) dan pembaruan `/event` ke Pelatihan & Business Matching, (5) Penyelarasan blueprint `backend/database.sql` dan `backend/routes_api.php`.

**Tech Stack:** Next.js 16 (`output: "export"`), React 19, TypeScript 5, Tailwind CSS v4, Lucide React, Node.js built-in test runner (`node --test`), MySQL 8+ SQL blueprint, Laravel Sanctum API routes blueprint.

**Spec:** `MERINTIS_SCRIPT/MERINTIS_SCRIPT/docs/superpowers/specs/2026-12-25-komunitas-pengusaha-repositioning-design.md`

## Global Constraints

- Brand tetap **MERINTIS** (Komunitas Pengusaha & Jaringan Kolaborasi B2B Indonesia).
- Seluruh UI publik dan portal member memakai **Bahasa Indonesia** yang konsisten, lugas, dan bebas jargon startup VC (`co-founder`, `equity split`, `vesting`, `angel investor`, `pre-seed`, `Hacker/Hustler/Hipster`, `Manifesto Ide`).
- Dilarang menampilkan klaim angka placeholder fiktif (`2.840+ Founder`, `Rp 48 M+`, `1.200+ bisnis`, `500+ Kuota`).
- Dilarang mengubah atau menimpa folder `public_html/` dan `backend/api/index.php`.
- Privasi kontak: `phoneWhatsapp` tidak ditampilkan di daftar sebelum `collab_requests.status === "accepted"`.
- Build Next.js (`cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && npm run build`) dan test (`node --test src/lib/*.test.mjs`) wajib lulus setelah setiap task frontend.

## Review Focus

1. **Corrupt atau legacy `localStorage` data** (`merintis_collab_requests_v1` atau JSON rusak pada `merintis_b2b_collab_v2`): `MatchmakingContext` harus fallback aman ke array kosong tanpa crash.
2. **Self-collaboration & duplikat ajakan aktif**: Pengguna tidak boleh bisa mengirim ajakan ke dirinya sendiri atau mengirim ajakan pending ganda ke pengusaha yang sama (baik dari `/network` maupun dari `/business`).
3. **Privasi nomor WhatsApp**: Helper kontak hanya mengembalikan `phoneWhatsapp` ketika status ajakan antara pengguna aktif dan target adalah `accepted`, dan mengembalikan `null` untuk `pending`/`declined`/belum ada ajakan.
4. **Filter kombinasi kosong di `/network` dan `/event`**: Kombinasi pencarian + filter sektor/skala/tujuan atau kategori pelatihan yang menghasilkan 0 hasil harus menampilkan empty state yang jelas dengan tombol reset.
5. **Anchor `#fitur` dan link lintas halaman**: Link `#fitur` di navbar landing page harus benar-benar menuju elemen `id="fitur"` yang terender di DOM, dan seluruh link internal (`/dashboard`, `/network`, `/business`, `/event`, `/kemitraan`, `/akun`) tetap valid saat static export.

---

### Task 1: Tahap 1A — Copywriting & Struktur Landing Page, Metadata, dan Marquee

**Files:**
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/layout.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/components/MemberBusinessMarquee.tsx`
- Test: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/lib/member-businesses.test.mjs`

**Interfaces:**
- Consumes: `MemberBusinessMarquee` component, `next` `Metadata` export.
- Produces: Landing page publik (`/`), metadata SEO Bahasa Indonesia Komunitas Pengusaha, dan section `id="fitur"` yang aktif terender di `Home()`.

- [ ] **Step 1: Perbarui metadata SEO di `layout.tsx`**
  Ubah `metadata.title`, `metadata.description`, `metadata.keywords`, dan `metadata.openGraph` di `frontend/src/app/layout.tsx` menjadi *"MERINTIS — Komunitas Pengusaha & Jaringan Kolaborasi B2B Indonesia"* yang menyoroti pemilik usaha, pelatihan bisnis, dan temu bisnis antar usaha (tanpa kata `startup`, `co-founder`, `investor`).

- [ ] **Step 2: Perbarui copywriting & aktifkan `#fitur` di `page.tsx`**
  Di `frontend/src/app/page.tsx`:
  - Navbar: ganti label `Direktori Founder` → `Direktori Bisnis`, tombol `Daftar Founder` → `Daftar Anggota`.
  - Hero: hapus badge `500+ Kuota Terverifikasi`, ganti eyebrow menjadi `Komunitas Pengusaha & Pelatihan B2B`; tulis headline dan subheadline yang lugas tentang pemilik usaha bertemu di pelatihan, bertukar peluang supplier–klien, dan membangun kerja sama B2B.
  - Preview Kartu Direktori di Hero: ganti 3 kartu (Arif CTO / Nadia HealthTech / Dimas Angel Investor) menjadi 3 contoh profil pemilik usaha B2B (misal: usaha distribusi logistik, usaha layanan kesehatan/klinik, usaha manufaktur kemasan) yang menampilkan ringkasan **Menawarkan** dan **Sedang Mencari**.
  - Render `<Features />` di dalam `Home()` tepat sebelum `<MemberBusinessMarquee />` (dan hapus fungsi `MetricsBar` yang tidak terpakai dan berisi angka placeholder `2.840+` / `Rp 48 M+`). Isi `Features` dengan 4 pilar: *Matchmaking Pengusaha B2B*, *Direktori Bisnis & Peluang Kerja Sama*, *Pelatihan Praktis & Business Matching*, dan *Kemitraan & Jejaring Lintas Kota*.
  - Tulis ulang `HowItWorks` (3 langkah: Lengkapi Profil Usaha & Kebutuhan B2B → Ikuti Pelatihan & Temukan Mitra → Mulai Kerja Sama Langsung), `Testimonials` (kisah kolaborasi B2B antar pemilik usaha), `FAQ` (hapus pertanyaan soal saham/equity/ide startup, ganti dengan pertanyaan biaya keanggotaan, verifikasi usaha, cara kerja B2B matching, dan jadwal pelatihan), `CTA`, dan `Footer`.

- [ ] **Step 3: Selaraskan teks header di `MemberBusinessMarquee.tsx`**
  Ganti teks *"Usaha & Startup yang Dibangun Bersama Komunitas"* menjadi *"Usaha Anggota yang Aktif Berkolaborasi"* dan ubah label `Oleh ...` tetap rapi tanpa jargon startup.

- [ ] **Step 4: Verifikasi build, unit test, dan kebersihan jargon**
  Run:
  ```bash
  cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && node --test src/lib/member-businesses.test.mjs && npm run build
  ```
  Run check jargon di `page.tsx` & `layout.tsx`:
  ```bash
  grep -Ein "co-founder|angel investor|pre-seed|ekuitas|equity|2\.840|Rp 48" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/page.tsx" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/layout.tsx" || true
  ```
  Expected: `member-businesses.test.mjs` PASS, `npm run build` exit 0, grep tidak menghasilkan kecocokan, dan `id="fitur"` terender di `Home()`.

---

### Task 2: Tahap 1B — Pembersihan Copywriting Portal Member, Auth, Layout, dan Admin

**Files:**
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/context/AuthContext.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/components/CommunityLayout.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/login/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/register/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/dashboard/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/kemitraan/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/akun/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/admin/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/super-admin/page.tsx`

**Interfaces:**
- Consumes: `useAuth` dari `frontend/src/context/AuthContext.tsx`.
- Produces: Copywriting konsisten Komunitas Pengusaha di seluruh portal member, halaman auth, layout sidebar, dan panel admin tanpa mengubah signature API `AuthContext`.

- [ ] **Step 1: Bersihkan label peran & copy di `AuthContext.tsx`, `CommunityLayout.tsx`, `login/page.tsx`, `register/page.tsx`**
  - `AuthContext.tsx`: perbarui label/kategori akun demo dari `Founder` / `Startup` ke `Pemilik Usaha` / `Anggota Pengusaha` (pertahankan struktur objek & ID agar auth tetap kompatibel).
  - `CommunityLayout.tsx`: ubah label navigasi & widget sidebar kanan dari `Founder` / `Network` ke Bahasa Indonesia yang konsisten (`Beranda`, `Pelatihan & Event`, `Direktori Bisnis`, `Jejaring B2B`, `Kemitraan`, `Akun`).
  - `login/page.tsx` & `register/page.tsx`: ganti placeholder `nama@startup.id` → `nama@usahaanda.id`, judul `Daftar Sebagai Founder` → `Daftar Anggota Pengusaha`, hapus angka `2.800+ founder`, dan ubah dropdown peran ke: `Pemilik Usaha / UMKM`, `Direktur / Owner PT atau CV`, `Supplier / Manufaktur`, `Distributor / Reseller`, `Penyedia Jasa B2B`.

- [ ] **Step 2: Perbarui copywriting di `dashboard/page.tsx`, `kemitraan/page.tsx`, dan `akun/page.tsx`**
  - `dashboard/page.tsx`: ganti hero Bahasa Inggris (*"Meet People Who Are Building Something"*, *"Founder • Business Owner • Professional"*) dan angka statis `2.000+ Members / 100+ Events` menjadi Bahasa Indonesia Komunitas Pengusaha (*"Temui Pengusaha yang Tumbuh Bersama."*), hapus kalimat klise *"Bukan sekadar grup diskusi"*, dan ganti 3 kartu fitur ke *Jejaring Pengusaha B2B*, *Pelatihan & Temu Bisnis*, serta *Direktori Bisnis Anggota*.
  - `kemitraan/page.tsx`: perbarui hero, tutorial menu member, dan tab intro ke istilah *pengusaha / pemilik usaha* dan hapus badge angka placeholder `2.000+ Founder • 20+ Kota • 100+ Meetup`.
  - `akun/page.tsx`: ganti teks sisa `founder`/`startup` ke `pengusaha`/`usaha`.

- [ ] **Step 3: Perbarui copywriting panel moderasi di `admin/page.tsx` dan `super-admin/page.tsx`**
  Ganti label tampilan UI seperti `Founder`, `Startup`, `AgriTech`, `MVP Meluncur` menjadi istilah moderasi usaha komunitas pengusaha (*Nama Pemilik Usaha*, *Nama Usaha*, *Tahap Usaha*, *Verifikasi Anggota/Usaha*) tanpa merusak struktur state internal yang sudah berjalan.

- [ ] **Step 4: Verifikasi build & grep audit**
  Run:
  ```bash
  cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && npm run build
  ```
  Run grep check:
  ```bash
  grep -Ein "co-founder|angel investor|pre-seed|Meet People Who|MVP Meluncur" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/dashboard/page.tsx" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/admin/page.tsx" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/register/page.tsx" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/kemitraan/page.tsx" || true
  ```
  Expected: `npm run build` exit 0, grep bersih.

---

### Task 3: Tahap 2A — Model B2B Matchmaking (`b2b-matchmaking.ts`) + Upgrade `/network`, Modal, dan Kotak Ajakan

**Files:**
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/lib/b2b-matchmaking.ts`
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/lib/b2b-matchmaking.test.mjs`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/context/MatchmakingContext.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/network/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/components/CollabRequestModal.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/components/CollabInboxView.tsx`
- Delete (if unreferenced): `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/contexts/`

**Interfaces:**
- Produces (`src/lib/b2b-matchmaking.ts`):
  - Types: `BusinessSector`, `BusinessScale`, `CollabGoal`, `CollabScheme`, `CollabRequestStatus`, `BusinessMemberContact`, `BusinessMember`, `B2BCollabRequest`
  - Constants: `B2B_STORAGE_KEY = "merintis_b2b_collab_v2"`, `BUSINESS_SECTORS`, `BUSINESS_SCALES`, `COLLAB_GOALS`, `COLLAB_SCHEMES`, `SEED_BUSINESS_MEMBERS: BusinessMember[]`
  - Functions:
    - `filterBusinessMembers(members: BusinessMember[], filters: { search: string; sector: string; scale: string; goal: string }): BusinessMember[]`
    - `parseStoredCollabRequests(raw: string | null): B2BCollabRequest[]`
    - `validateCollabProposal(input: { senderId: string; recipientId: string; proposalSummary: string; catalogUrl?: string; existingRequests: B2BCollabRequest[] }): { ok: true } | { ok: false; error: string }`
    - `getAuthorizedContact(member: BusinessMember | undefined, requests: B2BCollabRequest[], currentUserId: string): BusinessMemberContact | null`
- Produces (`MatchmakingContext.tsx`): `useMatchmaking()` exposes `members` (dan alias `founders` jika diperlukan sementara), `collabRequests`, `sendCollabRequest`, `acceptRequest`, `declineRequest`, `getRequestStatusForMember`, `getAcceptedMemberContact`, `pendingIncomingCount`.

- [ ] **Step 1: Tulis unit test gagal di `frontend/src/lib/b2b-matchmaking.test.mjs`**
  Test mencakup 5 skenario dari Review Focus & spec:
  1. `filterBusinessMembers` memfilter berdasarkan `sector`, `scale`, `goal`, dan kata kunci `search` (mencocokkan nama, usaha, kota, `offers`, `needs`), serta mengembalikan array kosong saat tidak ada yang cocok.
  2. `parseStoredCollabRequests` mengembalikan `[]` untuk `null`, JSON rusak, atau format non-array.
  3. `validateCollabProposal` menolak self-request (`senderId === recipientId`), ringkasan < 30 karakter, URL katalog non-http(s), dan duplikat request `pending` ke target yang sama; menerima proposal valid.
  4. `getAuthorizedContact` mengembalikan `null` bila status `pending` / `declined` / belum ada ajakan, dan mengembalikan kontak (`phoneWhatsapp`) hanya bila status `accepted`.

- [ ] **Step 2: Jalankan test untuk memastikan gagal sebelum implementasi**
  Run:
  ```bash
  cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && node --test src/lib/b2b-matchmaking.test.mjs
  ```
  Expected: FAIL (`Cannot find module './b2b-matchmaking.ts'`).

- [ ] **Step 3: Implementasikan `frontend/src/lib/b2b-matchmaking.ts`**
  Tulis tipe B2B, 6 profil pengusaha terkurasi (`SEED_BUSINESS_MEMBERS`) yang sekaligus mewakili bisnis-bisnis inti komunitas (dengan `offers`, `needs`, `sector`, `businessScale`, `collabGoal`, `trainingBatch`, `isCirclePartner`, `isOfficialPTCV`, `websiteUrl`), dan 4 helper murni yang lulus semua test.

- [ ] **Step 4: Jalankan test untuk memastikan lulus**
  Run:
  ```bash
  cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && node --test src/lib/b2b-matchmaking.test.mjs
  ```
  Expected: PASS (semua test lulus).

- [ ] **Step 5: Perbarui `MatchmakingContext.tsx`, `network/page.tsx`, `CollabRequestModal.tsx`, dan `CollabInboxView.tsx`**
  - `MatchmakingContext.tsx`: gunakan `b2b-matchmaking.ts`, `B2B_STORAGE_KEY`, `parseStoredCollabRequests`, `validateCollabProposal`, dan `getAuthorizedContact`.
  - `network/page.tsx`: ubah judul ke **Jejaring Pengusaha & Matchmaking B2B**, ganti 3 dropdown filter ke **Sektor Usaha**, **Skala Usaha**, dan **Tujuan Kolaborasi**, tampilkan blok **Menawarkan** & **Sedang Mencari** serta badge batch pelatihan di setiap kartu, dan sediakan tombol reset pada empty state.
  - `CollabRequestModal.tsx`: ubah form ke **Jenis Kolaborasi (`collabGoal`)**, **Skema Kerja Sama (`proposedScheme`)**, **Ringkasan Penawaran / Kebutuhan Bisnis**, dan **Tautan Katalog / Profil Usaha**.
  - `CollabInboxView.tsx`: tampilkan detail `collabGoal`, `proposedScheme`, `proposalSummary`, dan tombol WhatsApp saat `accepted` dengan bahasa B2B Pengusaha.
  - Cek apakah `frontend/src/contexts/` masih di-import di mana pun (`grep -rn "contexts/" src/`); jika tidak ada import, hapus folder duplikat tersebut.

- [ ] **Step 6: Verifikasi build & seluruh unit test**
  Run:
  ```bash
  cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && node --test src/lib/*.test.mjs && npm run build
  ```
  Expected: semua unit test PASS, `npm run build` exit 0.

---

### Task 4: Tahap 2B — Upgrade `/business` (Sync B2B) dan `/event` (Pelatihan & Business Matching)

**Files:**
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/business/page.tsx`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend/src/app/event/page.tsx`

**Interfaces:**
- Consumes: `useMatchmaking()`, `BusinessMember`, `CollabRequestModal` dari Task 3.
- Produces: Direktori `/business` yang terhubung langsung dengan modal kolaborasi B2B dan agenda `/event` khusus Pelatihan, Workshop & Business Matching.

- [ ] **Step 1: Upgrade `frontend/src/app/business/page.tsx`**
  - Gunakan `members` dari `useMatchmaking()` sebagai sumber data bisnis utama (bisa ditambah bisnis baru lewat modal *Daftarkan Bisnis* ke state lokal).
  - Ganti 4 kartu statistik statis (`1.200+`, `37+`, `300+`, `300+`) menjadi hitungan aktual dinamis dari daftar bisnis (`total`, `Circle Partner`, `PT/CV Resmi`, `Website Aktif`).
  - Tampilkan blok **Menawarkan** dan **Sedang Mencari** di setiap kartu bisnis.
  - Tambahkan tombol **Ajak Kerja Sama** (atau status `Menunggu Respon` / `Buka WhatsApp` sesuai `getRequestStatusForMember`) yang langsung membuka `CollabRequestModal` untuk pemilik bisnis tersebut.

- [ ] **Step 2: Upgrade `frontend/src/app/event/page.tsx`**
  - Ubah judul menjadi **Pelatihan & Agenda Temu Bisnis**.
  - Tambahkan filter kategori kegiatan: `Semua`, `Pelatihan & Workshop`, `Business Matching`, `Kopdar Pengusaha`, di samping filter format (`Semua`, `Offline`, `Online`) dan dropdown kota.
  - Perbarui daftar agenda menjadi jadwal pelatihan bisnis dan sesi temu bisnis B2B (misal: *Pelatihan Skala Operasional & Manajemen Kas UMKM*, *Sesi Business Matching B2B: Supplier, Vendor & Distributor*, *Workshop Legalitas PT/CV & Kontrak Kerja Sama B2B*, *Kopdar Pengusaha & Bedah Studi Kasus Penjualan B2B*).
  - Tambahkan empty state dengan tombol reset filter bila kombinasi filter menghasilkan 0 agenda.

- [ ] **Step 3: Verifikasi build**
  Run:
  ```bash
  cd "MERINTIS_SCRIPT/MERINTIS_SCRIPT/frontend" && node --test src/lib/*.test.mjs && npm run build
  ```
  Expected: semua test PASS, `npm run build` exit 0.

---

### Task 5: Tahap 3 — Penyelarasan Blueprint `backend/database.sql` & `backend/routes_api.php`

**Files:**
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/database.sql`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/routes_api.php`

**Interfaces:**
- Produces: Skema relasional MySQL 8+ lengkap (8 tabel) dan kontrak REST API Laravel Sanctum untuk domain Komunitas Pengusaha & Pelatihan B2B.

- [ ] **Step 1: Perbarui `backend/database.sql`**
  Tulis 8 tabel MySQL 8+ dengan foreign key, enum/status, dan indeks sesuai Section 5 Tahap 3 pada spec:
  1. `users`
  2. `member_profiles` (relasi 1:1 `UNIQUE(user_id)`, kolom `title`, `city`, `sector`, `business_scale`, `collab_goal`, `offers_summary`, `needs_summary`, `training_batch`, `phone_whatsapp`, `is_verified`)
  3. `businesses` (`user_id`, `name`, `entity_name`, `sector`, `business_scale`, `city`, `description`, `offers_summary`, `needs_summary`, `website_url`, `is_circle_partner`, `is_official_pt_cv`)
  4. `b2b_opportunities` (`business_id`, `user_id`, `type` ENUM `'need','offer'`, `title`, `sector`, `description`, `budget_range`, `city`, `status` ENUM `'open','closed'`)
  5. `collab_requests` (`sender_id`, `recipient_id`, `collab_goal`, `proposed_scheme`, `proposal_summary`, `catalog_url`, `status` ENUM `'pending','accepted','declined'`, `feedback_note`)
  6. `training_events` (`title`, `description`, `event_category` ENUM `'pelatihan','business_matching','kopdar'`, `format` ENUM `'offline','online'`, `batch_name`, `city`, `location`, `starts_at`, `ends_at`, `capacity`, `is_member_only`, `status` ENUM `'draft','published','completed'`)
  7. `event_rsvps` (`event_id`, `user_id`, `UNIQUE(event_id, user_id)`, `status` ENUM `'registered','checked_in','cancelled'`, `checked_in_at`)
  8. `partnerships` (`user_id` nullable `ON DELETE SET NULL`, `type` ENUM `'sponsor','venue','media','mentor'`, `brand_name`, `pic_name`, `email`, `whatsapp`, `city`, `social_url`, `notes`, `status` ENUM `'pending','approved','rejected'`)

- [ ] **Step 2: Perbarui `backend/routes_api.php`**
  Susun route Laravel Sanctum terkelompok (`public`, `auth:sanctum`, `role:admin,super_admin`, `role:super_admin`) untuk autentikasi, profil pengusaha (`/me/profile`), bisnis (`/me/businesses`), peluang B2B (`/opportunities`), matchmaking B2B (`/collab-requests`, accept/decline), pelatihan & RSVP (`/events`, `/events/{id}/rsvp`, `/events/{id}/checkin`), kemitraan (`/partnerships`), serta moderasi admin & super-admin.

- [ ] **Step 3: Verifikasi sintaks PHP & kelengkapan SQL**
  Run:
  ```bash
  php -l "MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/routes_api.php"
  grep -c "^CREATE TABLE " "MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/database.sql"
  ```
  Expected: `No syntax errors detected`, dan `CREATE TABLE` berjumlah `8`.
