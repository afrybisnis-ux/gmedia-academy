# Design Specification: Modul Matchmaking & Kolaborasi Nyata (MERINTIS)

**Tanggal:** 2026-10-13  
**Status:** Approved by Human Partner (Pending Written Review)  
**Author:** Antigravity & Founder  

---

## 1. Latar Belakang & Masalah

### 1.1 Masalah Saat Ini
Pada ekosistem startup tahap awal di Indonesia, kendala terbesar pencarian co-founder bukan semata-mata menemukan orang, melainkan menemukan partner dengan **keselarasan komitmen waktu** (*commitment alignment*) dan **ekspektasi ekuitas** (*equity expectation*) yang realistis.
Saat ini, halaman Direktori Founder (`/network`) pada platform MERINTIS hanya menampilkan daftar kartu statis tanpa filter kesiapan kerja dan tanpa mekanisme ajakan kerja sama terstruktur, sehingga nilai fungsional platform belum maksimal.

### 1.2 Tujuan & Kriteria Keberhasilan
1. Memberikan filter multi-kriteria untuk menyaring kandidat co-founder berdasarkan:
   - Komitmen waktu (*Full-time Ready*, *Part-time*, *Advisor*).
   - Ekspektasi pembagian ekuitas (*50/50 Equal*, *20–40%*, *Fleksibel*).
   - Kategori keahlian (*Tech / Engineering*, *Product & Ops*, *Business & Sales*, *Design*).
2. Menyediakan formulir ajakan kolaborasi terstruktur (*Structured Collab Invitation*) untuk meminimalisasi pesan spam dan memastikan pertukaran nilai awal yang jelas.
3. Menyediakan ruang kelola ajakan (*Collaboration Inbox*) di mana founder dapat meninjau ajakan masuk, menerima (membuka kontak privat WhatsApp & email), atau menolak secara profesional.
4. Menyimpan state secara reaktif dan persisten di browser (`localStorage`), terisolasi rapi dalam context tersendiri sehingga siap disambungkan ke backend API.

---

## 2. Arsitektur Data & Model Status

Modul ini dikelola secara terisolasi melalui React Context baru: `src/context/MatchmakingContext.tsx`.

### 2.1 Definisi Tipe & Entitas

```typescript
export type RoleCategory = 
  | "Tech / Engineering" 
  | "Product & Ops" 
  | "Business & Sales" 
  | "Design / Creative";

export type CommitmentLevel = 
  | "Full-time Ready" 
  | "Part-time (Transisi)" 
  | "Advisor / Weekend";

export type EquityExpectation = 
  | "50/50 Equal Split" 
  | "20% - 40% Co-Founder" 
  | "10% - 20% Early Hire" 
  | "Fleksibel / Sesuai Valuasi";

export type CollabRequestStatus = "pending" | "accepted" | "declined";

export interface FounderContact {
  email: string;
  phoneWhatsapp?: string;
  linkedinUrl?: string;
}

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
```

### 2.2 Antarmuka MatchmakingContext

```typescript
export interface MatchmakingContextType {
  founders: EnrichedFounder[];
  collabRequests: CollabRequest[];
  sendCollabRequest: (request: Omit<CollabRequest, "id" | "status" | "createdAt">) => boolean;
  acceptRequest: (requestId: string) => void;
  declineRequest: (requestId: string) => void;
  getRequestStatusForFounder: (founderId: string) => CollabRequestStatus | null;
  getAcceptedFounderContact: (founderId: string) => FounderContact | null;
  pendingIncomingCount: number;
}
```

---

## 3. Komponen & Alur Antarmuka Pengguna (UI/UX)

### 3.1 Halaman Direktori & Inbox (`src/app/network/page.tsx`)
1. **Header & Tab Navigasi:**
   - Tab 1: **"Direktori Co-Founder"** (Dilengkapi hitungan founder aktif).
   - Tab 2: **"Kotak Ajakan Kolaborasi"** (Dilengkapi badge counter ajakan masuk yang belum ditanggapi).
2. **Filter Multi-Kriteria:**
   - *Search Input:* Nama founder, keahlian, industri, atau kota.
   - *Pill / Dropdown Filters:* Komitmen Waktu, Kategori Peran, Ekspektasi Ekuitas.
   - *Quick Reset Button:* Mengembalikan filter ke kondisi awal.
3. **Kartu Founder (`FounderCard`):**
   - Foto inisial + indikator online/kesiapan (*green pulse* untuk *Full-time Ready*).
   - Headline pengalaman & status verifikasi badge.
   - Badge komitmen & pembagian ekuitas.
   - Kotak *"Mencari:"* dengan styling kontras lembut (*slate-subtle*).
   - Daftar tag keahlian teknis/industri.
   - **Smart CTA Button:**
     - Status default: `"Ajak Kolaborasi"` (Membuka modal ajakan).
     - Status pending: `"Menunggu Respon"` (Disabled dengan ikon jam pasir/clock).
     - Status accepted: `"Buka Kontak & WhatsApp"` (Tombol emerald dengan tautan langsung).

### 3.2 Modal Ajakan Kolaborasi (`src/components/CollabRequestModal.tsx`)
- **Header:** Profil ringkas penerima ajakan.
- **Form Controls:**
  - `ideaSummary`: Textarea minimal 30 karakter. Dilengkapi placeholder panduan validasi ide.
  - `roleOffered`: Select (CTO / Tech Co-Founder, Head of Product, Business & Growth Lead, Operations Partner).
  - `proposedCommitment`: Select (Full-time Ready, Part-time, Advisor).
  - `proposedEquity`: Select (50/50 Equal, 20-40%, 10-20%, Fleksibel).
  - `deckUrl`: Input URL opsional untuk Pitch Deck, Figma, atau MVP.
- **Proteksi Pengiriman:**
  - Tombol Submit menampilkan indikator loading singkat.
  - Toast notifikasi sukses muncul otomatis setelah berhasil.

### 3.3 Tampilan Kotak Ajakan (`CollabInboxView`)
- Dikelompokkan menjadi:
  - **Ajakan Masuk (`Received`):**
    - Menampilkan detail ide, peran yang ditawarkan, dan link deck.
    - Tombol aksi: **"Terima Kemitraan"** (membuka kontak) dan **"Tolak Sopan"**.
  - **Ajakan Terkirim (`Sent`):**
    - Menampilkan riwayat ajakan yang diajukan beserta status live (`Menunggu`, `Diterima`, `Ditolak`).
  - **Empty State:** Desain informatif dengan ilustrasi ikon dan tombol pintas ke direktori jika belum ada ajakan.

---

## 4. Validasi, Keamanan & Ketahanan Data

1. **Pencegahan Self-Invitation:** Sistem memeriksa apakah ID target sama dengan ID pengguna aktif. Jika sama, tombol ajakan dinonaktifkan atau diganti dengan label *"Profil Anda"*.
2. **Pencegahan Spam Duplikasi:** Sebelum membuka form, sistem memeriksa apakah sudah ada permintaan berstatus `pending` atau `accepted` ke founder tersebut.
3. **Validasi URL:** Input `deckUrl` harus diawali dengan protokol valid (`http://` atau `https://`).
4. **Isolasi Penyimpanan (Local Persistence):**
   - Data inisial (*seed data*) berisi 6 profil founder Indonesia yang realistis dengan data komitmen dan kontak valid.
   - Seluruh perubahan disimpan ke `localStorage` dengan penanganan `try...catch` aman untuk menghindari gangguan sesi.

---

## 5. Rencana Pengujian & Kriteria Selesai (Acceptance Criteria)

1. [ ] **Verifikasi Filter:** Filter berdasarkan Komitmen, Kategori, dan Ekuitas secara akurat menyaring daftar founder.
2. [ ] **Verifikasi Form Modal:** Validasi karakter minimum berfungsi; link deck divalidasi.
3. [ ] **Verifikasi Pengiriman:** Ajakan yang dikirim langsung masuk ke tab *Inbox (Terkirim)* dan tombol kartu founder berubah menjadi *"Menunggu Respon"*.
4. [ ] **Verifikasi Penerimaan:** Ajakan masuk dapat diterima, status berubah menjadi *Diterima*, dan kontak WhatsApp/LinkedIn terbuka untuk kedua belah pihak.
5. [ ] **Verifikasi Persistensi:** Refresh halaman browser tidak menghapus data ajakan maupun perubahan status.
