"use client";

import React, { useState } from "react";
import { useMatchmaking, CollabRequest } from "@/context/MatchmakingContext";
import { useAuth } from "@/context/AuthContext";
import {
  Inbox,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  Layers,
  Sparkles,
  Phone,
  Mail,
} from "lucide-react";

interface CollabInboxViewProps {
  onNavigateDirectory: () => void;
}

export default function CollabInboxView({ onNavigateDirectory }: CollabInboxViewProps) {
  const { user } = useAuth();
  const {
    collabRequests,
    acceptRequest,
    declineRequest,
    founders,
  } = useMatchmaking();

  const [subTab, setSubTab] = useState<"received" | "sent">("received");

  const currentUserId = user?.id || "usr-member";

  // Filter requests
  const receivedRequests = collabRequests.filter(
    (r) => r.recipientId === currentUserId
  );
  const sentRequests = collabRequests.filter(
    (r) => r.senderId === currentUserId
  );

  const pendingReceivedCount = receivedRequests.filter(
    (r) => r.status === "pending"
  ).length;

  // Helper to find founder contact
  const getFounderById = (id: string) => {
    return founders.find((f) => f.id === id);
  };

  return (
    <div className="space-y-6">
      {/* Sub Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab("received")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              subTab === "received"
                ? "bg-zinc-950 text-white shadow-xs"
                : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Ajakan Masuk</span>
            {pendingReceivedCount > 0 && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  subTab === "received"
                    ? "bg-emerald-500 text-white"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {pendingReceivedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setSubTab("sent")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              subTab === "sent"
                ? "bg-zinc-950 text-white shadow-xs"
                : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Ajakan Terkirim</span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                subTab === "sent"
                  ? "bg-zinc-800 text-zinc-200"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {sentRequests.length}
            </span>
          </button>
        </div>

        <div className="text-xs text-zinc-500">
          Status kemitraan diperbarui secara otomatis secara real-time.
        </div>
      </div>

      {/* Received Tab Content */}
      {subTab === "received" && (
        <div className="space-y-4">
          {receivedRequests.length === 0 ? (
            <div className="p-12 text-center bg-white border border-zinc-200/80 rounded-2xl shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 mx-auto flex items-center justify-center mb-3">
                <Inbox className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-zinc-950 text-sm mb-1">
                Belum Ada Ajakan Kemitraan Masuk
              </h4>
              <p className="text-xs text-zinc-500 max-w-md mx-auto mb-5 leading-relaxed">
                Profil Anda saat ini aktif di direktori. Lengkapi bio dan keahlian Anda di halaman Akun agar menarik minat calon co-founder potensial.
              </p>
              <button
                onClick={onNavigateDirectory}
                className="btn-primary !py-2.5 !px-4 !text-xs inline-flex"
              >
                <span>Jelajahi Direktori Founder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            receivedRequests.map((req) => {
              const senderFounder = getFounderById(req.senderId);
              return (
                <div
                  key={req.id}
                  className="bg-white border border-zinc-200/90 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-zinc-300 transition-all space-y-4"
                >
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center text-xs">
                        {req.senderAvatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-zinc-950">
                            {req.senderName}
                          </h4>
                          {senderFounder?.isVerified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </div>
                        <p className="text-xs text-zinc-500">{req.senderRole}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-zinc-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" /> {req.createdAt}
                      </span>
                      {req.status === "pending" && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Menunggu Tanggapan
                        </span>
                      )}
                      {req.status === "accepted" && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Disetujui
                        </span>
                      )}
                      {req.status === "declined" && (
                        <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200 text-[11px] font-semibold flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          Ditolak
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Proposal Summary */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-800 font-medium border border-zinc-200 flex items-center gap-1.5">
                        <Briefcase className="w-3 h-3 text-zinc-500" />
                        Peran: <strong>{req.roleOffered}</strong>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-800 font-medium border border-zinc-200 flex items-center gap-1.5">
                        <Layers className="w-3 h-3 text-zinc-500" />
                        Komitmen: <strong>{req.proposedCommitment}</strong>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-medium border border-blue-100">
                        Ekuitas: <strong>{req.proposedEquity}</strong>
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/70 text-xs sm:text-sm text-zinc-700 leading-relaxed">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                        Pesan & Ringkasan Validasi Ide:
                      </div>
                      {req.ideaSummary}
                    </div>

                    {req.deckUrl && /^https?:\/\//i.test(req.deckUrl) && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-zinc-500">Tautan Pitch Deck / Prototype:</span>
                        <a
                          href={req.deckUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-blue-600 hover:text-blue-800 underline inline-flex items-center gap-1"
                        >
                          {req.deckUrl}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Unlocked Contact Box when Accepted */}
                  {req.status === "accepted" && (
                    <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 space-y-2.5 animate-in fade-in duration-200">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Kemitraan Diterima — Kontak Langsung Terbuka:</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {senderFounder?.contact.phoneWhatsapp && (
                          <a
                            href={`https://wa.me/${senderFounder.contact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(req.senderName)},%20saya%20telah%20menyetujui%20ajakan%20kolaborasi%20di%20platform%20MERINTIS.`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Hubungi WhatsApp (+{senderFounder.contact.phoneWhatsapp})</span>
                          </a>
                        )}
                        <a
                          href={`mailto:${senderFounder?.contact.email || "founder@merintis.id"}`}
                          className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-xs font-medium hover:bg-emerald-100/50 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Kirim Email Resmi</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons if Pending */}
                  {req.status === "pending" && (
                    <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-zinc-100">
                      <button
                        onClick={() => declineRequest(req.id)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:text-red-700 hover:bg-red-50 border border-zinc-200 transition-colors"
                      >
                        Tolak dengan Sopan
                      </button>
                      <button
                        onClick={() => acceptRequest(req.id)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terima Kemitraan & Buka Kontak</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Sent Tab Content */}
      {subTab === "sent" && (
        <div className="space-y-4">
          {sentRequests.length === 0 ? (
            <div className="p-12 text-center bg-white border border-zinc-200/80 rounded-2xl shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 mx-auto flex items-center justify-center mb-3">
                <Send className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-zinc-950 text-sm mb-1">
                Belum Ada Ajakan yang Dikirim
              </h4>
              <p className="text-xs text-zinc-500 max-w-md mx-auto mb-5 leading-relaxed">
                Temukan kandidat co-founder yang selaras dengan visi produk dan komitmen Anda di direktori anggota.
              </p>
              <button
                onClick={onNavigateDirectory}
                className="btn-primary !py-2.5 !px-4 !text-xs inline-flex"
              >
                <span>Jelajahi Direktori Co-Founder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            sentRequests.map((req) => {
              const recipientFounder = getFounderById(req.recipientId);
              return (
                <div
                  key={req.id}
                  className="bg-white border border-zinc-200/90 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-zinc-300 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500 font-medium">Ajakan untuk:</span>
                        <h4 className="font-bold text-sm text-zinc-950">
                          {req.recipientName}
                        </h4>
                        {recipientFounder?.isVerified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-500">
                        {recipientFounder?.role || "Co-Founder"} • {recipientFounder?.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-zinc-400 font-mono">
                        {req.createdAt}
                      </span>
                      {req.status === "pending" && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-600" />
                          Menunggu Respon
                        </span>
                      )}
                      {req.status === "accepted" && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Ajakan Diterima!
                        </span>
                      )}
                      {req.status === "declined" && (
                        <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200 text-[11px] font-semibold">
                          Belum Berjodoh / Ditolak
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-zinc-50/70 border border-zinc-200/60 text-xs text-zinc-700 leading-relaxed">
                    <p className="font-medium text-zinc-800 mb-1">
                      Peran: <span className="font-semibold text-zinc-950">{req.roleOffered}</span> ({req.proposedCommitment} • {req.proposedEquity})
                    </p>
                    <p className="text-zinc-600 italic">
                      &quot;{req.ideaSummary}&quot;
                    </p>
                  </div>

                  {/* Recipient Contact Unlocked for Sender */}
                  {req.status === "accepted" && recipientFounder?.contact && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-emerald-950">
                        <span className="font-bold">Kontak {recipientFounder.name} Terbuka:</span>
                        <div className="text-[11px] text-emerald-800 mt-0.5">
                          WA: +{recipientFounder.contact.phoneWhatsapp} • Email: {recipientFounder.contact.email}
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${recipientFounder.contact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(recipientFounder.name)},%20terima%20kasih%20telah%20menerima%20ajakan%20kolaborasi%20saya%20di%20MERINTIS.`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Mulai Chat WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
