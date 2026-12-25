"use client";

import React, { useState } from "react";
import { useMatchmaking } from "@/context/MatchmakingContext";
import { useAuth } from "@/context/AuthContext";
import {
  Inbox,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ArrowRight,
  Briefcase,
  Layers,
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
    members,
  } = useMatchmaking();

  const [subTab, setSubTab] = useState<"received" | "sent">("received");
  const currentUserId = user?.id || "usr-member";

  const receivedRequests = collabRequests.filter(
    (r) => r.recipientId === currentUserId
  );
  const sentRequests = collabRequests.filter(
    (r) => r.senderId === currentUserId
  );

  const pendingReceivedCount = receivedRequests.filter(
    (r) => r.status === "pending"
  ).length;

  const getMemberById = (id: string) => members.find((m) => m.id === id);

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
          Status kerja sama B2B diperbarui otomatis.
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
                Belum Ada Ajakan Kerja Sama Masuk
              </h4>
              <p className="text-xs text-zinc-500 max-w-md mx-auto mb-5 leading-relaxed">
                Lengkapi informasi penawaran dan kebutuhan bisnis Anda agar pemilik usaha lain lebih mudah mengajak kerja sama.
              </p>
              <button
                onClick={onNavigateDirectory}
                className="btn-primary !py-2.5 !px-4 !text-xs inline-flex"
              >
                <span>Jelajahi Direktori Pengusaha</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            receivedRequests.map((req) => {
              const senderMember = getMemberById(req.senderId);
              return (
                <div
                  key={req.id}
                  className="bg-white border border-zinc-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
                >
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
                          {senderMember?.isVerified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </div>
                        <p className="text-xs text-zinc-500">{req.senderRole}</p>
                      </div>
                    </div>

                    <div>
                      {req.status === "pending" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3" /> Menunggu Keputusan Anda
                        </span>
                      )}
                      {req.status === "accepted" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Kerja Sama Disetujui
                        </span>
                      )}
                      {req.status === "declined" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
                          <XCircle className="w-3 h-3" /> Ditolak
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-100">
                      <Briefcase className="w-3 h-3" /> {req.collabGoal}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700 border border-zinc-200">
                      <Layers className="w-3 h-3" /> {req.proposedScheme}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed bg-zinc-50 p-3.5 rounded-xl border border-zinc-200/70">
                    {req.proposalSummary}
                  </p>

                  {req.catalogUrl && (
                    <a
                      href={req.catalogUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Lihat Katalog / Profil Usaha</span>
                    </a>
                  )}

                  {req.status === "pending" && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        onClick={() => acceptRequest(req.id)}
                        className="btn-primary !py-2 !px-4 !text-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terima &amp; Buka Kontak</span>
                      </button>
                      <button
                        onClick={() => declineRequest(req.id, "Belum sesuai kebutuhan saat ini.")}
                        className="btn-secondary !py-2 !px-4 !text-xs text-zinc-600"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  )}

                  {req.status === "accepted" && senderMember && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-emerald-900 space-y-0.5">
                        <div className="font-bold">Kontak Mitra Terbuka</div>
                        <div className="flex items-center gap-1.5 text-emerald-800">
                          <Mail className="w-3.5 h-3.5" /> {senderMember.contact.email}
                        </div>
                      </div>
                      {senderMember.contact.phoneWhatsapp && (
                        <a
                          href={`https://wa.me/${senderMember.contact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(req.senderName)},%20mari%20lanjutkan%20diskusi%20kerja%20sama%20B2B%20dari%20MERINTIS.`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Hubungi via WhatsApp</span>
                        </a>
                      )}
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
                Belum Ada Ajakan Terkirim
              </h4>
              <p className="text-xs text-zinc-500 max-w-md mx-auto mb-5 leading-relaxed">
                Cari pemilik usaha yang sesuai kebutuhan bisnis Anda di Direktori Pengusaha, lalu kirim ajakan kerja sama.
              </p>
              <button
                onClick={onNavigateDirectory}
                className="btn-primary !py-2.5 !px-4 !text-xs inline-flex"
              >
                <span>Cari Mitra Bisnis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            sentRequests.map((req) => {
              const targetMember = getMemberById(req.recipientId);
              return (
                <div
                  key={req.id}
                  className="bg-white border border-zinc-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-100">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-950">
                        Kepada: {req.recipientName}
                      </h4>
                      <p className="text-xs text-zinc-500">
                        {targetMember ? `${targetMember.company} • ${targetMember.city}` : "Anggota MERINTIS"}
                      </p>
                    </div>
                    <div>
                      {req.status === "pending" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3" /> Menunggu Respon
                        </span>
                      )}
                      {req.status === "accepted" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Disetujui
                        </span>
                      )}
                      {req.status === "declined" && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
                          <XCircle className="w-3 h-3" /> Ditolak
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-100">
                      <Briefcase className="w-3 h-3" /> {req.collabGoal}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700 border border-zinc-200">
                      <Layers className="w-3 h-3" /> {req.proposedScheme}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed bg-zinc-50 p-3.5 rounded-xl border border-zinc-200/70">
                    {req.proposalSummary}
                  </p>

                  {req.status === "accepted" && targetMember?.contact.phoneWhatsapp && (
                    <a
                      href={`https://wa.me/${targetMember.contact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(req.recipientName)},%20terima%20kasih%20telah%20menerima%20ajakan%20kerja%20sama%20di%20MERINTIS.`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Buka Chat WhatsApp</span>
                    </a>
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
