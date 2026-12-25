export type BusinessSector =
  | "F&B & Kuliner"
  | "Manufaktur & Produksi"
  | "Jasa & Agensi"
  | "Ritel & Distribusi"
  | "Teknologi & Digital"
  | "Agribisnis & Logistik";

export type BusinessScale =
  | "UMKM / Rintisan"
  | "Berkembang (CV/PT)"
  | "Mapan / Nasional";

export type CollabGoal =
  | "Cari Supplier / Vendor"
  | "Cari Distributor / Reseller"
  | "Cari Klien B2B"
  | "Partner Proyek / JV";

export type CollabScheme =
  | "Pengadaan / Beli Putus"
  | "Reseller / Distribusi"
  | "Bagi Hasil / Joint Venture"
  | "Jasa / Retainer B2B";

export type CollabRequestStatus = "pending" | "accepted" | "declined";

export interface BusinessMemberContact {
  email: string;
  phoneWhatsapp?: string;
  websiteUrl?: string;
}

export interface BusinessMember {
  id: string;
  name: string;
  role: string;
  company: string;
  entityName: string;
  city: string;
  sector: BusinessSector;
  businessScale: BusinessScale;
  collabGoal: CollabGoal;
  offers: string;
  needs: string;
  tags: string[];
  trainingBatch: string;
  isVerified: boolean;
  isCirclePartner: boolean;
  isOfficialPTCV: boolean;
  websiteUrl: string;
  avatarColor: string;
  initials: string;
  contact: BusinessMemberContact;
}

export interface B2BCollabRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  recipientId: string;
  recipientName: string;
  collabGoal: CollabGoal;
  proposedScheme: CollabScheme;
  proposalSummary: string;
  catalogUrl?: string;
  status: CollabRequestStatus;
  createdAt: string;
  feedbackNote?: string;
}

export const B2B_STORAGE_KEY = "merintis_b2b_collab_v2";

export const BUSINESS_SECTORS: BusinessSector[] = [
  "F&B & Kuliner",
  "Manufaktur & Produksi",
  "Jasa & Agensi",
  "Ritel & Distribusi",
  "Teknologi & Digital",
  "Agribisnis & Logistik",
];

export const BUSINESS_SCALES: BusinessScale[] = [
  "UMKM / Rintisan",
  "Berkembang (CV/PT)",
  "Mapan / Nasional",
];

export const COLLAB_GOALS: CollabGoal[] = [
  "Cari Supplier / Vendor",
  "Cari Distributor / Reseller",
  "Cari Klien B2B",
  "Partner Proyek / JV",
];

export const COLLAB_SCHEMES: CollabScheme[] = [
  "Pengadaan / Beli Putus",
  "Reseller / Distribusi",
  "Bagi Hasil / Joint Venture",
  "Jasa / Retainer B2B",
];

export const SEED_BUSINESS_MEMBERS: BusinessMember[] = [
  {
    id: "m-1",
    name: "Arif Pratama",
    role: "Pemilik Usaha & Direktur",
    company: "KargoCepat Nusantara",
    entityName: "PT Solusi Rantai Distribusi",
    city: "Surabaya",
    sector: "Agribisnis & Logistik",
    businessScale: "Berkembang (CV/PT)",
    collabGoal: "Cari Klien B2B",
    offers: "Pengiriman kargo darat antarkota Jawa–Bali dengan armada harian dan tarif kontrak B2B.",
    needs: "Mencari pabrik FMCG, produsen makanan, dan distributor yang membutuhkan pengiriman rutin mingguan.",
    tags: ["Logistik B2B", "Armada Truk", "Distribusi Jawa-Bali"],
    trainingBatch: "Batch Pelatihan Q4 2026",
    isVerified: true,
    isCirclePartner: true,
    isOfficialPTCV: true,
    websiteUrl: "https://kargokita.id",
    avatarColor: "bg-zinc-900",
    initials: "AP",
    contact: {
      email: "arif.pratama@kargocepat.id",
      phoneWhatsapp: "6281234567890",
      websiteUrl: "https://kargokita.id",
    },
  },
  {
    id: "m-2",
    name: "Hendra Saputra",
    role: "Owner",
    company: "KemasNusa Packaging",
    entityName: "CV KemasNusa Mandiri",
    city: "Bandung",
    sector: "Manufaktur & Produksi",
    businessScale: "Berkembang (CV/PT)",
    collabGoal: "Cari Klien B2B",
    offers: "Produksi kemasan makanan food-grade, standing pouch, dan boks karton custom mulai MOQ UMKM.",
    needs: "Mencari brand F&B, katering, serta supplier bahan baku kertas kraft lokal.",
    tags: ["Kemasan Custom", "Food Grade", "MOQ Fleksibel"],
    trainingBatch: "Batch Pelatihan Q4 2026",
    isVerified: true,
    isCirclePartner: true,
    isOfficialPTCV: true,
    websiteUrl: "https://kemasnusa.id",
    avatarColor: "bg-amber-600",
    initials: "HS",
    contact: {
      email: "hendra@kemasnusa.id",
      phoneWhatsapp: "6281322114455",
      websiteUrl: "https://kemasnusa.id",
    },
  },
  {
    id: "m-3",
    name: "Nadia Salsabila",
    role: "Direktur Operasional",
    company: "Medika Mandiri Klinik",
    entityName: "PT Medika Mandiri Nusantara",
    city: "Jakarta Selatan",
    sector: "Jasa & Agensi",
    businessScale: "Mapan / Nasional",
    collabGoal: "Cari Supplier / Vendor",
    offers: "Layanan medical check-up karyawan perusahaan dan kemitraan layanan kesehatan korporasi.",
    needs: "Mencari supplier alat kesehatan resmi serta vendor pengadaan seragam dan perlengkapan klinik.",
    tags: ["Layanan Kesehatan", "MCU Korporasi", "B2B"],
    trainingBatch: "Batch Pelatihan Q3 2026",
    isVerified: true,
    isCirclePartner: true,
    isOfficialPTCV: true,
    websiteUrl: "https://medikamandiri.id",
    avatarColor: "bg-blue-600",
    initials: "NS",
    contact: {
      email: "nadia@medikamandiri.id",
      phoneWhatsapp: "6281398765432",
      websiteUrl: "https://medikamandiri.id",
    },
  },
  {
    id: "m-4",
    name: "Rina Kartika",
    role: "Pemilik Brand",
    company: "Dapur Rempah Nusantara",
    entityName: "CV Rasa Rempah Sejahtera",
    city: "Yogyakarta",
    sector: "F&B & Kuliner",
    businessScale: "UMKM / Rintisan",
    collabGoal: "Cari Distributor / Reseller",
    offers: "Bumbu masak siap saji dan sambal kemasan bersertifikat halal & PIRT untuk jaringan ritel.",
    needs: "Mencari distributor regional, toko oleh-oleh, dan reseller aktif di kota besar Jawa–Sumatra.",
    tags: ["F&B Kemasan", "Halal & PIRT", "Reseller"],
    trainingBatch: "Batch Pelatihan Q4 2026",
    isVerified: true,
    isCirclePartner: false,
    isOfficialPTCV: true,
    websiteUrl: "https://dapurrempah.id",
    avatarColor: "bg-rose-600",
    initials: "RK",
    contact: {
      email: "rina@dapurrempah.id",
      phoneWhatsapp: "6282112348899",
      websiteUrl: "https://dapurrempah.id",
    },
  },
  {
    id: "m-5",
    name: "Kahfi Muhammad",
    role: "Managing Director",
    company: "Eventime Creative Media",
    entityName: "CV Eventime Creative Media",
    city: "Yogyakarta",
    sector: "Jasa & Agensi",
    businessScale: "Berkembang (CV/PT)",
    collabGoal: "Partner Proyek / JV",
    offers: "Produksi pameran dagang, aktivasi brand B2B, dan dokumentasi video profil perusahaan.",
    needs: "Mencari vendor booth, percetakan skala besar, dan partner penyelenggara pelatihan korporasi.",
    tags: ["Event Organizer", "Aktivasi Brand", "Produksi Video"],
    trainingBatch: "Batch Pelatihan Q3 2026",
    isVerified: true,
    isCirclePartner: true,
    isOfficialPTCV: true,
    websiteUrl: "https://eventime.id",
    avatarColor: "bg-purple-600",
    initials: "KM",
    contact: {
      email: "kahfi@eventime.id",
      phoneWhatsapp: "6285611223344",
      websiteUrl: "https://eventime.id",
    },
  },
  {
    id: "m-6",
    name: "Dimas Wijaya",
    role: "Direktur Utama",
    company: "Fusionify Solusi Bisnis",
    entityName: "PT Fusionify Digital Group",
    city: "Bandung",
    sector: "Teknologi & Digital",
    businessScale: "Berkembang (CV/PT)",
    collabGoal: "Cari Klien B2B",
    offers: "Pembuatan sistem kasir, manajemen stok gudang, dan website katalog B2B untuk pemilik usaha.",
    needs: "Mencari usaha distribusi, grosir, dan manufaktur yang ingin merapikan pencatatan operasional.",
    tags: ["Sistem Gudang", "ERP UMKM", "Website B2B"],
    trainingBatch: "Batch Pelatihan Q4 2026",
    isVerified: true,
    isCirclePartner: false,
    isOfficialPTCV: true,
    websiteUrl: "https://fusionify.tech",
    avatarColor: "bg-emerald-600",
    initials: "DW",
    contact: {
      email: "dimas@fusionify.tech",
      phoneWhatsapp: "6281788990011",
      websiteUrl: "https://fusionify.tech",
    },
  },
];

export interface MemberFilterParams {
  search: string;
  sector: string;
  scale: string;
  goal: string;
}

export function filterBusinessMembers(
  members: BusinessMember[],
  filters: MemberFilterParams
): BusinessMember[] {
  const q = filters.search.trim().toLowerCase();

  return members.filter((m) => {
    const matchesSearch =
      q === "" ||
      m.name.toLowerCase().includes(q) ||
      m.company.toLowerCase().includes(q) ||
      m.entityName.toLowerCase().includes(q) ||
      m.city.toLowerCase().includes(q) ||
      m.offers.toLowerCase().includes(q) ||
      m.needs.toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q));

    const matchesSector = filters.sector === "all" || m.sector === filters.sector;
    const matchesScale = filters.scale === "all" || m.businessScale === filters.scale;
    const matchesGoal = filters.goal === "all" || m.collabGoal === filters.goal;

    return matchesSearch && matchesSector && matchesScale && matchesGoal;
  });
}

export function parseStoredCollabRequests(raw: string | null): B2BCollabRequest[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as B2BCollabRequest[]) : [];
  } catch {
    return [];
  }
}

export function validateCollabProposal(input: {
  senderId: string;
  recipientId: string;
  proposalSummary: string;
  catalogUrl?: string;
  existingRequests: B2BCollabRequest[];
}): { ok: true } | { ok: false; error: string } {
  if (input.senderId === input.recipientId) {
    return {
      ok: false,
      error: "Anda tidak dapat mengirim ajakan kerja sama ke profil usaha Anda sendiri.",
    };
  }

  if (input.proposalSummary.trim().length < 30) {
    return {
      ok: false,
      error:
        "Ringkasan penawaran atau kebutuhan minimal 30 karakter agar calon mitra memahami konteks kerja sama.",
    };
  }

  if (input.catalogUrl && input.catalogUrl.trim() !== "") {
    if (!/^https?:\/\/.+/i.test(input.catalogUrl.trim())) {
      return {
        ok: false,
        error: "Tautan katalog atau profil usaha harus diawali dengan http:// atau https://",
      };
    }
  }

  const hasPending = input.existingRequests.some(
    (r) =>
      r.senderId === input.senderId &&
      r.recipientId === input.recipientId &&
      r.status === "pending"
  );
  if (hasPending) {
    return {
      ok: false,
      error: "Anda sudah memiliki ajakan kerja sama aktif yang menunggu respon dari pengusaha ini.",
    };
  }

  return { ok: true };
}

export function getAuthorizedContact(
  member: BusinessMember | undefined,
  requests: B2BCollabRequest[],
  currentUserId: string
): BusinessMemberContact | null {
  if (!member) return null;
  const accepted = requests.some(
    (r) =>
      r.status === "accepted" &&
      ((r.senderId === currentUserId && r.recipientId === member.id) ||
        (r.recipientId === currentUserId && r.senderId === member.id))
  );
  return accepted ? member.contact : null;
}
