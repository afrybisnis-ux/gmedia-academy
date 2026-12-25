"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import {
  B2B_STORAGE_KEY,
  SEED_BUSINESS_MEMBERS,
  parseStoredCollabRequests,
  validateCollabProposal,
  getAuthorizedContact,
  type BusinessMember,
  type BusinessMemberContact,
  type B2BCollabRequest,
  type CollabRequestStatus,
} from "@/lib/b2b-matchmaking";

export type {
  BusinessSector,
  BusinessScale,
  CollabGoal,
  CollabScheme,
  CollabRequestStatus,
  BusinessMemberContact,
  BusinessMember,
  B2BCollabRequest,
} from "@/lib/b2b-matchmaking";

export interface MatchmakingContextType {
  members: BusinessMember[];
  collabRequests: B2BCollabRequest[];
  sendCollabRequest: (
    req: Omit<B2BCollabRequest, "id" | "status" | "createdAt">
  ) => { ok: true } | { ok: false; error: string };
  acceptRequest: (requestId: string) => void;
  declineRequest: (requestId: string, note?: string) => void;
  getRequestStatusForMember: (memberId: string) => CollabRequestStatus | null;
  getAcceptedMemberContact: (memberId: string) => BusinessMemberContact | null;
  pendingIncomingCount: number;
}

const INITIAL_SEED_REQUESTS: B2BCollabRequest[] = [
  {
    id: "req-seed-1",
    senderId: "m-2",
    senderName: "Hendra Saputra",
    senderRole: "Owner — KemasNusa Packaging",
    senderAvatar: "HS",
    recipientId: "usr-member",
    recipientName: "Budi Santoso",
    collabGoal: "Cari Klien B2B",
    proposedScheme: "Pengadaan / Beli Putus",
    proposalSummary:
      "Halo Pak Budi, kami memproduksi karton pengiriman dan kemasan produk tahan banting. Kami tertarik menawarkan kerja sama pengadaan kemasan untuk klien logistik KargoKita.",
    catalogUrl: "https://kemasnusa.id/katalog",
    status: "pending",
    createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
];

const MatchmakingContext = createContext<MatchmakingContextType | undefined>(
  undefined
);

export function MatchmakingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const [members] = useState<BusinessMember[]>(SEED_BUSINESS_MEMBERS);
  const [collabRequests, setCollabRequests] = useState<B2BCollabRequest[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(B2B_STORAGE_KEY);
    if (saved) {
      const parsed = parseStoredCollabRequests(saved);
      setCollabRequests(parsed);
    } else {
      setCollabRequests(INITIAL_SEED_REQUESTS);
      localStorage.setItem(B2B_STORAGE_KEY, JSON.stringify(INITIAL_SEED_REQUESTS));
    }
  }, []);

  const persistRequests = (updated: B2BCollabRequest[]) => {
    setCollabRequests(updated);
    localStorage.setItem(B2B_STORAGE_KEY, JSON.stringify(updated));
  };

  const currentUserId = user?.id || "usr-member";

  const sendCollabRequest = (
    req: Omit<B2BCollabRequest, "id" | "status" | "createdAt">
  ): { ok: true } | { ok: false; error: string } => {
    const validation = validateCollabProposal({
      senderId: req.senderId,
      recipientId: req.recipientId,
      proposalSummary: req.proposalSummary,
      catalogUrl: req.catalogUrl,
      existingRequests: collabRequests,
    });

    if (!validation.ok) {
      return validation;
    }

    const newReq: B2BCollabRequest = {
      ...req,
      id: `req-${Date.now()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    persistRequests([newReq, ...collabRequests]);
    return { ok: true };
  };

  const acceptRequest = (requestId: string) => {
    const updated = collabRequests.map((r) =>
      r.id === requestId ? { ...r, status: "accepted" as CollabRequestStatus } : r
    );
    persistRequests(updated);
  };

  const declineRequest = (requestId: string, note?: string) => {
    const updated = collabRequests.map((r) =>
      r.id === requestId
        ? { ...r, status: "declined" as CollabRequestStatus, feedbackNote: note }
        : r
    );
    persistRequests(updated);
  };

  const getRequestStatusForMember = (
    memberId: string
  ): CollabRequestStatus | null => {
    const rel = collabRequests.filter(
      (r) =>
        (r.senderId === currentUserId && r.recipientId === memberId) ||
        (r.recipientId === currentUserId && r.senderId === memberId)
    );
    if (rel.length === 0) return null;
    if (rel.some((r) => r.status === "accepted")) return "accepted";
    if (rel.some((r) => r.status === "pending")) return "pending";
    return "declined";
  };

  const getAcceptedMemberContact = (
    memberId: string
  ): BusinessMemberContact | null => {
    const target = members.find((m) => m.id === memberId);
    return getAuthorizedContact(target, collabRequests, currentUserId);
  };

  const pendingIncomingCount = collabRequests.filter(
    (r) => r.recipientId === currentUserId && r.status === "pending"
  ).length;

  return (
    <MatchmakingContext.Provider
      value={{
        members,
        collabRequests: mounted ? collabRequests : [],
        sendCollabRequest,
        acceptRequest,
        declineRequest,
        getRequestStatusForMember,
        getAcceptedMemberContact,
        pendingIncomingCount: mounted ? pendingIncomingCount : 0,
      }}
    >
      {children}
    </MatchmakingContext.Provider>
  );
}

export function useMatchmaking() {
  const ctx = useContext(MatchmakingContext);
  if (!ctx) {
    throw new Error("useMatchmaking must be used within a MatchmakingProvider");
  }
  return ctx;
}
