"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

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
  feedbackNote?: string;
}

export interface MatchmakingContextType {
  founders: EnrichedFounder[];
  collabRequests: CollabRequest[];
  sendCollabRequest: (req: Omit<CollabRequest, "id" | "status" | "createdAt">) => boolean;
  acceptRequest: (requestId: string) => void;
  declineRequest: (requestId: string, note?: string) => void;
  getRequestStatusForFounder: (founderId: string) => CollabRequestStatus | null;
  getAcceptedFounderContact: (founderId: string) => FounderContact | null;
  pendingIncomingCount: number;
}

const STORAGE_KEY = "merintis_collab_requests_v1";

export const SEED_FOUNDERS: EnrichedFounder[] = [
  {
    id: "f-1",
    name: "Arif Pratama",
    role: "Ex-Tech Lead & Architect",
    company: "KargoCepat",
    entityName: "PT Solusi Rantai Distribusi",
    city: "Surabaya",
    roleCategory: "Tech / Engineering",
    commitment: "Full-time Ready",
    equity: "50/50 Equal Split",
    skills: ["Next.js", "Go", "PostgreSQL", "Cloud Arch", "Supply Chain"],
    lookingFor: "Mencari Co-Founder Business Development / Ops untuk penetrasi logistik B2B.",
    bioSummary: "7+ tahun memimpin tim engineering skala regional. Memiliki arsitektur prototype rute logistik siap uji pasar.",
    isVerified: true,
    avatarColor: "bg-zinc-950",
    initials: "AP",
    contact: {
      email: "arif.pratama@kargocepat.id",
      phoneWhatsapp: "6281234567890",
      linkedinUrl: "https://linkedin.com/in/arif-pratama-tech",
    },
  },
  {
    id: "f-2",
    name: "Nadia Salsabila",
    role: "Product & Growth Lead",
    company: "KlinikConnect",
    entityName: "PT Medika Digital Mandiri",
    city: "Jakarta Selatan",
    roleCategory: "Product & Ops",
    commitment: "Full-time Ready",
    equity: "50/50 Equal Split",
    skills: ["Product Strategy", "B2B Sales", "HealthTech", "UI/UX", "Regulatory"],
    lookingFor: "Mencari CTO / Fullstack Engineer untuk integrasi rekam medis elektronik & telemedisin.",
    bioSummary: "Memiliki pipeline 25+ klinik rekanan di Jabodetabek. Validasi masalah regulasi dan kepatuhan Kemenkes selesai.",
    isVerified: true,
    avatarColor: "bg-blue-600",
    initials: "NS",
    contact: {
      email: "nadia@klinikconnect.com",
      phoneWhatsapp: "6281398765432",
      linkedinUrl: "https://linkedin.com/in/nadia-salsabila-pm",
    },
  },
  {
    id: "f-3",
    name: "Zain Al Multazam",
    role: "CEO & Social Enterprise Builder",
    company: "Peduly",
    entityName: "PT Peduly Gotong Royong",
    city: "Surabaya",
    roleCategory: "Business & Sales",
    commitment: "Full-time Ready",
    equity: "20% - 40% Co-Founder",
    skills: ["Crowdfunding", "Partnership", "Community Building", "Financial Model"],
    lookingFor: "Mencari Head of Growth & AI Engineer untuk transparansi donasi terverifikasi.",
    bioSummary: "Membangun ekosistem crowdfunding sosial dengan 100k+ donatur aktif dan traksi kemitraan filantropi nasional.",
    isVerified: true,
    avatarColor: "bg-rose-600",
    initials: "ZM",
    contact: {
      email: "zain@peduly.com",
      phoneWhatsapp: "6282112348899",
      linkedinUrl: "https://linkedin.com/in/zain-multazam",
    },
  },
  {
    id: "f-4",
    name: "Kahfi Muhammad",
    role: "Creative Director & Hustler",
    company: "Eventime Indonesia",
    entityName: "CV Eventime Creative Media",
    city: "Yogyakarta",
    roleCategory: "Design / Creative",
    commitment: "Part-time (Transisi)",
    equity: "20% - 40% Co-Founder",
    skills: ["Brand Narrative", "Event Production", "Community", "Design Systems"],
    lookingFor: "Mencari Co-Founder Tech untuk automasi ticketing & matchmaking sponsor event.",
    bioSummary: "Berpengalaman mengelola expo kreatif dan aktivasi komunitas lebih dari 15.000 peserta offline.",
    isVerified: false,
    avatarColor: "bg-amber-600",
    initials: "KM",
    contact: {
      email: "kahfi@eventime.id",
      phoneWhatsapp: "6285722334455",
      linkedinUrl: "https://linkedin.com/in/kahfimuhammad",
    },
  },
  {
    id: "f-5",
    name: "Bintang Miftaqul Huda",
    role: "AI & Embedded Engineer",
    company: "AIRA Technologies",
    entityName: "PT Aira Teknologi Indonesia",
    city: "Malang",
    roleCategory: "Tech / Engineering",
    commitment: "Full-time Ready",
    equity: "50/50 Equal Split",
    skills: ["Python", "Computer Vision", "IoT Hardware", "FastAPI", "Edge AI"],
    lookingFor: "Mencari Co-Founder Komersial / Business Development untuk pasar agritech IoT.",
    bioSummary: "Peneliti dan praktisi vision AI untuk deteksi kesegaran hasil panen otomatis. Prototipe teruji di 3 greenhouse.",
    isVerified: true,
    avatarColor: "bg-emerald-600",
    initials: "BH",
    contact: {
      email: "bintang@aira.tech",
      phoneWhatsapp: "6281876543210",
      linkedinUrl: "https://linkedin.com/in/bintang-miftaqul",
    },
  },
  {
    id: "f-6",
    name: "Sancaka Chasyer",
    role: "Founder & Operations",
    company: "Lingkar Satwa",
    entityName: "PT Lingkar Satwa Indonesia",
    city: "Surabaya",
    roleCategory: "Business & Sales",
    commitment: "Advisor / Weekend",
    equity: "10% - 20% Early Hire",
    skills: ["PetCare Industry", "Supply Chain", "Offline Retail", "Omnichannel"],
    lookingFor: "Mencari Technical Lead untuk pembangunan marketplace telemedicine klinik hewan.",
    bioSummary: "Memimpin rantai pasok nutrisi dan klinik satwa dengan pertumbuhan omzet 300% YoY di Jawa Timur.",
    isVerified: true,
    avatarColor: "bg-purple-600",
    initials: "SC",
    contact: {
      email: "sancaka@lingkarsatwa.id",
      phoneWhatsapp: "6281987654321",
      linkedinUrl: "https://linkedin.com/in/sancaka-ramandinianto",
    },
  },
];

const INITIAL_REQUESTS: CollabRequest[] = [
  {
    id: "req-seed-1",
    senderId: "f-2",
    senderName: "Nadia Salsabila",
    senderRole: "Product & Growth Lead (KlinikConnect)",
    senderAvatar: "NS",
    recipientId: "usr-member", // Ditujukan kepada akun demo login saat ini
    recipientName: "Budi Santoso",
    ideaSummary: "Kami memiliki kemitraan 25+ klinik rekanan yang membutuhkan sistem ERP rekam medis digital. Ingin mengajak berkolaborasi untuk arsitektur backend & security data medis.",
    roleOffered: "Co-Founder & Technical Lead (CTO)",
    proposedCommitment: "Full-time Ready",
    proposedEquity: "50/50 Equal Split",
    deckUrl: "https://figma.com/demo-klinikconnect",
    status: "pending",
    createdAt: "2 jam yang lalu",
  },
];

const MatchmakingContext = createContext<MatchmakingContextType | undefined>(undefined);

export function MatchmakingProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [collabRequests, setCollabRequests] = useState<CollabRequest[]>(INITIAL_REQUESTS);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCollabRequests(parsed);
        }
      }
    } catch {
      // Fallback silently to initial requests
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(collabRequests));
      } catch {
        // Storage quota or private browsing safeguard
      }
    }
  }, [collabRequests, isInitialized]);

  const sendCollabRequest = (req: Omit<CollabRequest, "id" | "status" | "createdAt">): boolean => {
    // Check if duplicate pending or accepted exists
    const existing = collabRequests.find(
      (r) =>
        r.senderId === req.senderId &&
        r.recipientId === req.recipientId &&
        r.status !== "declined"
    );

    if (existing) {
      return false;
    }

    const newRequest: CollabRequest = {
      ...req,
      id: `req-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: "pending",
      createdAt: "Baru saja",
    };

    setCollabRequests((prev) => [newRequest, ...prev]);
    return true;
  };

  const acceptRequest = (requestId: string) => {
    setCollabRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: "accepted" } : r))
    );
  };

  const declineRequest = (requestId: string, note?: string) => {
    setCollabRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: "declined", feedbackNote: note } : r
      )
    );
  };

  const getRequestStatusForFounder = (founderId: string): CollabRequestStatus | null => {
    const currentUserId = user?.id || "usr-member";
    const found = collabRequests.find(
      (r) =>
        (r.senderId === currentUserId && r.recipientId === founderId) ||
        (r.recipientId === currentUserId && r.senderId === founderId)
    );
    return found ? found.status : null;
  };

  const getAcceptedFounderContact = (founderId: string): FounderContact | null => {
    const status = getRequestStatusForFounder(founderId);
    if (status !== "accepted") return null;

    const founder = SEED_FOUNDERS.find((f) => f.id === founderId);
    return founder ? founder.contact : null;
  };

  const currentUserId = user?.id || "usr-member";
  const pendingIncomingCount = collabRequests.filter(
    (r) => r.recipientId === currentUserId && r.status === "pending"
  ).length;

  return (
    <MatchmakingContext.Provider
      value={{
        founders: SEED_FOUNDERS,
        collabRequests,
        sendCollabRequest,
        acceptRequest,
        declineRequest,
        getRequestStatusForFounder,
        getAcceptedFounderContact,
        pendingIncomingCount,
      }}
    >
      {children}
    </MatchmakingContext.Provider>
  );
}

export function useMatchmaking() {
  const context = useContext(MatchmakingContext);
  if (!context) {
    throw new Error("useMatchmaking must be used within a MatchmakingProvider");
  }
  return context;
}
