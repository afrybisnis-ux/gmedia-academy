# Modul Matchmaking & Kolaborasi Nyata Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun modul matchmaking co-founder dan ajakan kolaborasi terstruktur berbasis keselarasan komitmen waktu & ekuitas pada platform MERINTIS.

**Architecture:** Mengisolasi logika dan state matchmaking ke dalam `MatchmakingContext` terdedikasi dengan persistensi browser aman (`localStorage`), terhubung ke UI direktori multi-filter di `/network`, komponen `CollabRequestModal` anti-spam, dan ruang kelola `CollabInboxView` yang membuka kontak privat setelah ajakan disetujui.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Lucide React icons.

**Spec:** [docs/superpowers/specs/2026-10-13-founder-matchmaking-design.md](file:///c:/Users/Administrator/Downloads/MERINTIS_SCRIPT/MERINTIS_SCRIPT/docs/superpowers/specs/2026-10-13-founder-matchmaking-design.md)

## Global Constraints

- Semua tipe data harus строго sesuai dengan spesifikasi di `docs/superpowers/specs/2026-10-13-founder-matchmaking-design.md`.
- Desain UI wajib selaras dengan token dan kelas desain yang ada di `src/app/globals.css` (`clean-card`, `btn-primary`, `btn-secondary`, `bg-subtle-grid`).
- Hindari ketergantungan paket eksternal baru; manfaatkan `lucide-react`, React hooks bawaan, dan `localStorage`.
- Parsing `localStorage` harus dibungkus dengan `try...catch` dan menyediakan fallback data awal yang kredibel.
- Seluruh teks antarmuka menggunakan Bahasa Indonesia formal dan profesional.

## Review Focus

1. **Self-Invitation Prevention:** Pengguna yang sedang login tidak boleh dapat mengirim ajakan ke dirinya sendiri; tombol harus menampilkan indikator *"Profil Anda"*.
2. **Duplicate Spam Prevention:** Mengirim ajakan berulang kali ke founder yang sama dalam status `pending` harus dicegah dengan tombol dinonaktifkan (*"Menunggu Respon"*).
3. **Contact Privacy Lock:** Nomor WhatsApp dan email privat target tidak boleh diekspos di kartu publik sebelum ajakan berstatus `accepted`.
4. **Validation Edge Cases:** Textarea ringkasan ide kurang dari 30 karakter atau URL deck tanpa `http://` / `https://` harus ditolak sebelum submit.
5. **Storage Resilience:** Jika `localStorage` kosong atau dibersihkan pengguna, sistem harus secara elegan memuat ulang *seed founders* tanpa menimbulkan runtime error di Next.js client component.

---

### Task 1: Create `MatchmakingContext` and Provider

**Files:**
- Create: `frontend/src/context/MatchmakingContext.tsx`
- Modify: `frontend/src/app/layout.tsx:1-40`

**Interfaces:**
- Produces:
  ```typescript
  export interface EnrichedFounder {
    id: string;
    name: string;
    role: string;
    company: string;
    entityName: string;
    city: string;
    roleCategory: RoleCategory;
    commitment: CommitmentLevel;
    equity: EquityExpectation;
    skills: string[];
    lookingFor: string;
    bioSummary: string;
    isVerified: boolean;
    avatarColor: string;
    initials: string;
    contact: FounderContact;
  }

  export interface CollabRequest {
    id: string;
    senderId: string;
    senderName: string;
    senderRole: string;
    senderAvatar: string;
    recipientId: string;
    recipientName: string;
    ideaSummary: string;
    roleOffered: string;
    proposedCommitment: CommitmentLevel;
    proposedEquity: EquityExpectation;
    deckUrl?: string;
    status: CollabRequestStatus;
    createdAt: string;
  }

  export interface MatchmakingContextType {
    founders: EnrichedFounder[];
    collabRequests: CollabRequest[];
    sendCollabRequest: (req: Omit<CollabRequest, "id" | "status" | "createdAt">) => boolean;
    acceptRequest: (requestId: string) => void;
    declineRequest: (requestId: string) => void;
    getRequestStatusForFounder: (founderId: string) => CollabRequestStatus | null;
    getAcceptedFounderContact: (founderId: string) => FounderContact | null;
    pendingIncomingCount: number;
  }
  ```

- [ ] **Step 1: Definisikan tipe dan seed data realistis untuk founder Indonesia di `src/context/MatchmakingContext.tsx`**
  - Sertakan 6 founder terkurasi dengan kombinasi kategori: Tech, Product, Business, dan Design.
  - Sertakan kontak valid simulasi (email, nomor WhatsApp, LinkedIn).
- [ ] **Step 2: Implementasikan `MatchmakingProvider` dan custom hook `useMatchmaking()`**
  - Buat state `founders` dan `collabRequests` dengan inisialisasi dari `localStorage` (`merintis_collab_requests`).
  - Tambahkan fungsi mutasi: `sendCollabRequest`, `acceptRequest`, `declineRequest`.
  - Tambahkan fungsi query: `getRequestStatusForFounder`, `getAcceptedFounderContact`, dan `pendingIncomingCount`.
- [ ] **Step 3: Pasang `MatchmakingProvider` ke `src/app/layout.tsx`**
  - Letakkan `MatchmakingProvider` membungkus anak komponen di dalam `AuthProvider`.
- [ ] **Step 4: Verifikasi kompilasi TypeScript dan ketiadaan error saat server berjalan**
  - Pastikan halaman Next.js merender tanpa error konteks.

---

### Task 2: Create `CollabRequestModal` Component

**Files:**
- Create: `frontend/src/components/CollabRequestModal.tsx`

**Interfaces:**
- Consumes:
  - `useMatchmaking` dari `src/context/MatchmakingContext.tsx`
  - `useAuth` dari `src/context/AuthContext.tsx`
- Produces:
  ```typescript
  interface CollabRequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    recipient: EnrichedFounder | null;
    onSuccess?: () => void;
  }
  export default function CollabRequestModal(props: CollabRequestModalProps): React.JSX.Element | null;
  ```

- [ ] **Step 1: Rancang struktur form modal dan state lokal**
  - State: `ideaSummary`, `roleOffered`, `proposedCommitment`, `proposedEquity`, `deckUrl`, `errorMsg`, `isSubmitting`.
- [ ] **Step 2: Terapkan aturan validasi form**
  - Validasi panjang `ideaSummary >= 30` karakter.
  - Validasi format URL `deckUrl` jika diisi (`/^https?:\/\/.+/i`).
  - Cek identitas: cegah pengiriman jika sender sama dengan recipient.
- [ ] **Step 3: Hubungkan tombol submit ke `sendCollabRequest`**
  - Panggil `sendCollabRequest` dengan payload lengkap.
  - Reset form, picu callback `onSuccess`, dan tutup modal.
- [ ] **Step 4: Verifikasi visual modal dan interaksi keyboard (Esc / Close button)**

---

### Task 3: Create `CollabInboxView` Component

**Files:**
- Create: `frontend/src/components/CollabInboxView.tsx`

**Interfaces:**
- Consumes:
  - `useMatchmaking` dari `src/context/MatchmakingContext.tsx`
  - `useAuth` dari `src/context/AuthContext.tsx`
- Produces:
  ```typescript
  interface CollabInboxViewProps {
    onNavigateDirectory: () => void;
  }
  export default function CollabInboxView(props: CollabInboxViewProps): React.JSX.Element;
  ```

- [ ] **Step 1: Buat sub-tab selector: "Ajakan Masuk (Received)" vs "Ajakan Terkirim (Sent)"**
  - Tampilkan hitungan badge pada sub-tab "Ajakan Masuk".
- [ ] **Step 2: Render daftar kartu ajakan masuk**
  - Tampilkan profil pengirim, badge peran yang ditawarkan, skema komitmen & ekuitas, dan ringkasan ide.
  - Tampilkan tombol aksi: *"Terima Kemitraan"* (warna hijau emerald) dan *"Tolak"* (warna zinc lembut).
  - Jika sudah berstatus `accepted`, tampilkan kontak langsung WhatsApp (dengan tautan `https://wa.me/...`) dan email.
- [ ] **Step 3: Render daftar kartu ajakan terkirim**
  - Tampilkan penerima ajakan beserta status badge (*Menunggu Respon* kuning, *Diterima* hijau, *Ditolak* zinc).
- [ ] **Step 4: Buat tampilan Empty State yang elegan jika belum ada ajakan**
  - Tampilkan ikon, teks informatif, dan tombol *"Jelajahi Direktori"* yang memanggil `onNavigateDirectory`.

---

### Task 4: Upgrade `/network/page.tsx` with Multi-Filters & Smart Founder Cards

**Files:**
- Modify: `frontend/src/app/network/page.tsx:1-350`

**Interfaces:**
- Consumes:
  - `useMatchmaking` dari `src/context/MatchmakingContext.tsx`
  - `useAuth` dari `src/context/AuthContext.tsx`
  - `CollabRequestModal` dari `src/components/CollabRequestModal.tsx`
  - `CollabInboxView` dari `src/components/CollabInboxView.tsx`

- [ ] **Step 1: Integrasikan Tab Switcher Utama**
  - Tab 1: **"Direktori Co-Founder"** (dengan hitungan founder tersedia).
  - Tab 2: **"Kotak Ajakan Kolaborasi"** (dengan badge merah/biru jumlah ajakan masuk yang belum ditanggapi).
- [ ] **Step 2: Terapkan Filter Multi-Dimensi di Direktori**
  - Search query (nama, kota, keahlian).
  - Filter Kategori: `Semua`, `Tech / Engineering`, `Product & Ops`, `Business & Sales`, `Design / Creative`.
  - Filter Komitmen: `Semua`, `Full-time Ready`, `Part-time (Transisi)`, `Advisor / Weekend`.
  - Filter Ekuitas: `Semua`, `50/50 Equal Split`, `20% - 40% Co-Founder`, dll.
  - Tombol *"Reset Filter"* saat filter sedang aktif.
- [ ] **Step 3: Perbarui tampilan Kartu Founder (`FounderCard`)**
  - Indikator pulse hijau untuk *Full-time Ready*.
  - Kotak *"Mencari:"* dengan kontras lembut.
  - Badge verifikasi akun resmi.
  - Smart CTA logic:
    - Jika profil pengguna sendiri: label *"Profil Anda"*.
    - Jika status ajakan `pending`: label disabled *"Menunggu Respon"*.
    - Jika status ajakan `accepted`: tombol *"Buka Kontak & WhatsApp"*.
    - Jika belum diajak: tombol *"Ajak Kolaborasi"* membuka `CollabRequestModal`.
- [ ] **Step 4: Tambahkan Toast Alert feedback saat ajakan berhasil dikirim atau diterima**
  - Menampilkan notifikasi visual non-intrusif di pojok layar.

---

### Task 5: End-to-End Verification & Polish

**Files:**
- Test across: `frontend/src/app/network/page.tsx`, `frontend/src/context/MatchmakingContext.tsx`

- [ ] **Step 1: Uji filter kombinasi**
  - Pilih filter "Full-time Ready" dan "Tech / Engineering", pastikan hanya founder yang memenuhi kedua kriteria yang tampil.
- [ ] **Step 2: Uji alur kirim ajakan (Happy Path)**
  - Buka modal ajakan untuk salah satu founder (misal "Zain Al Multazam").
  - Isi form dengan pitch valid >= 30 karakter. Submit.
  - Verifikasi tombol kartu berubah menjadi *"Menunggu Respon"*.
  - Pindah ke tab *"Kotak Ajakan Kolaborasi"*, periksa ajakan tercatat di sub-tab *"Ajakan Terkirim"*.
- [ ] **Step 3: Uji simulasi penerimaan ajakan (Contact Unlock)**
  - Buka sub-tab *"Ajakan Masuk"*, tekan *"Terima Kemitraan"*.
  - Verifikasi kontak nomor WhatsApp dan email langsung terbuka dan dapat diklik.
- [ ] **Step 4: Uji persistensi browser**
  - Muat ulang (F5/reload) browser pada `http://localhost:3000/network`.
  - Pastikan semua perubahan status dan permintaan tetap tersimpan.
- [ ] **Step 5: Verifikasi tampilan responsif di mobile & tablet**
