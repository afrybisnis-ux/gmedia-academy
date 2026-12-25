export interface PublicMemberBusiness {
  id: string;
  name: string;
  legalName: string;
  category: string;
  city: string;
  tagline: string;
  logoUrl: string;
  websiteUrl: string;
  founderName: string;
  initials: string;
  colorClass: string;
  isVerified: boolean;
}

const AVATAR_COLORS = [
  "bg-blue-600",
  "bg-rose-600",
  "bg-purple-600",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-zinc-800",
];

export const FALLBACK_MEMBER_BUSINESSES: PublicMemberBusiness[] = [
  {
    id: "biz-1",
    name: "Folk Youth Education",
    legalName: "PT Folk Youth Education",
    category: "Pendidikan & Pelatihan",
    city: "Malang",
    tagline:
      "Inkubator soft-skill dan kepemimpinan pemuda dengan kurikulum praktis berbasis proyek industri.",
    logoUrl: "",
    websiteUrl: "https://folkyouth.id",
    founderName: "Tim Folk Youth",
    initials: "FY",
    colorClass: "bg-blue-600",
    isVerified: true,
  },
  {
    id: "biz-2",
    name: "Peduly",
    legalName: "PT. Peduly Gotong Royong",
    category: "Teknologi, Software & AI",
    city: "Surabaya",
    tagline:
      "Platform donasi dan crowdfunding sosial berbasis teknologi transparansi.",
    logoUrl: "",
    websiteUrl: "https://peduly.com",
    founderName: "Tim Peduly",
    initials: "PE",
    colorClass: "bg-rose-600",
    isVerified: true,
  },
  {
    id: "biz-3",
    name: "Reebit",
    legalName: "PT REEBIT UNTUK WANITA",
    category: "Ritel & E-Commerce",
    city: "Jakarta Selatan",
    tagline:
      "Brand fashion dan wellness terkurasi untuk perempuan aktif di kota-kota besar.",
    logoUrl: "",
    websiteUrl: "https://reebit.co.id",
    founderName: "Tim Reebit",
    initials: "RE",
    colorClass: "bg-purple-600",
    isVerified: true,
  },
  {
    id: "biz-4",
    name: "FUSIONIFY",
    legalName: "PT FUSIONIFY DIGITAL GROUP",
    category: "Teknologi, Software & AI",
    city: "Bandung",
    tagline:
      "Agensi rekayasa perangkat lunak dan arsitektur cloud enterprise untuk klien multinasional.",
    logoUrl: "",
    websiteUrl: "https://fusionify.tech",
    founderName: "Tim FUSIONIFY",
    initials: "FU",
    colorClass: "bg-emerald-600",
    isVerified: true,
  },
  {
    id: "biz-5",
    name: "KargoKita",
    legalName: "PT KargoKita Logistik Nusantara",
    category: "Logistik & Rantai Pasok",
    city: "Jakarta Barat",
    tagline:
      "Optimalisasi rute truk antarkota Jawa-Bali dengan sistem marketplace B2B.",
    logoUrl: "",
    websiteUrl: "https://kargokita.id",
    founderName: "Tim KargoKita",
    initials: "KA",
    colorClass: "bg-amber-600",
    isVerified: true,
  },
  {
    id: "biz-6",
    name: "Lingkar Satwa Indonesia",
    legalName: "PT. LINGKAR SATWA INDONESIA",
    category: "Agribisnis & Peternakan",
    city: "Surabaya",
    tagline:
      "Penyedia pakan nutrisi dan manajemen kesehatan satwa ternak mandiri berstandar nasional.",
    logoUrl: "",
    websiteUrl: "",
    founderName: "Tim Lingkar Satwa",
    initials: "LS",
    colorClass: "bg-zinc-800",
    isVerified: true,
  },
];

function buildInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || "MB";
}

function pickColorClass(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function normalizeWebsiteUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return "";
  }

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString().replace(/\/$/, "");
    }
    return "";
  } catch {
    return "";
  }
}

function cleanString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

/**
 * Normalizes public submission records into safe member business items,
 * filtering out unapproved entries and never copying private contact fields.
 */
export function normalizeApprovedBusinesses(
  rawSubmissions: unknown
): PublicMemberBusiness[] {
  if (!Array.isArray(rawSubmissions)) return [];

  const items: PublicMemberBusiness[] = [];

  for (let idx = 0; idx < rawSubmissions.length; idx += 1) {
    const entry = rawSubmissions[idx];
    if (!entry || typeof entry !== "object") continue;

    const record = entry as Record<string, unknown>;
    if (record.status !== "approved") continue;

    const name =
      cleanString(record.startupName) || cleanString(record.companyName);
    if (!name) continue;

    const legalName = cleanString(record.legalName);
    const category =
      cleanString(record.category) ||
      cleanString(record.businessModel) ||
      "Bisnis Member";
    const city = cleanString(record.city) || cleanString(record.stage) || "Indonesia";
    const tagline =
      cleanString(record.tagline) ||
      cleanString(record.description) ||
      "Usaha member aktif dalam ekosistem komunitas.";
    const logoUrl = cleanString(record.logoUrl);
    const websiteUrl = normalizeWebsiteUrl(record.website);
    const founderName = cleanString(record.founderName, "Member Founder");

    items.push({
      id: cleanString(record.id, `biz-${idx}`),
      name,
      legalName,
      category,
      city,
      tagline,
      logoUrl,
      websiteUrl,
      founderName,
      initials: buildInitials(name),
      colorClass: pickColorClass(name),
      isVerified: Boolean(legalName) || record.status === "approved",
    });
  }

  return items;
}

function padTrack(
  source: PublicMemberBusiness[],
  minPerTrack: number
): PublicMemberBusiness[] {
  if (source.length === 0) return [];
  const padded: PublicMemberBusiness[] = [];
  while (padded.length < minPerTrack) {
    padded.push(...source);
  }
  return padded;
}

/**
 * Splits businesses into two marquee tracks and pads each track
 * so the -50% CSS translate loop never shows empty gaps on wide screens.
 */
export function splitIntoMarqueeRows(
  items: PublicMemberBusiness[],
  minPerTrack = 6
): { topRow: PublicMemberBusiness[]; bottomRow: PublicMemberBusiness[] } {
  if (items.length === 0) {
    return { topRow: [], bottomRow: [] };
  }

  if (items.length === 1) {
    const padded = padTrack(items, minPerTrack);
    return { topRow: padded, bottomRow: padded };
  }

  const topSeed: PublicMemberBusiness[] = [];
  const bottomSeed: PublicMemberBusiness[] = [];

  items.forEach((item, index) => {
    if (index % 2 === 0) {
      topSeed.push(item);
    } else {
      bottomSeed.push(item);
    }
  });

  return {
    topRow: padTrack(topSeed, minPerTrack),
    bottomRow: padTrack(bottomSeed.length > 0 ? bottomSeed : topSeed, minPerTrack),
  };
}
