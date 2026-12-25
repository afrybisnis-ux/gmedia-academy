"use client";

import React, { useState } from "react";
import {
  useMatchmaking,
  type BusinessMember,
  type CollabGoal,
  type CollabScheme,
} from "@/context/MatchmakingContext";
import { COLLAB_GOALS, COLLAB_SCHEMES } from "@/lib/b2b-matchmaking";
import { useAuth } from "@/context/AuthContext";
import {
  X,
  Send,
  Handshake,
  Lock,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  Layers,
  Link as LinkIcon,
} from "lucide-react";

interface CollabRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: BusinessMember | null;
  onSuccess?: () => void;
}

export default function CollabRequestModal({
  isOpen,
  onClose,
  recipient,
  onSuccess,
}: CollabRequestModalProps) {
  const { user } = useAuth();
  const { sendCollabRequest } = useMatchmaking();

  const [proposalSummary, setProposalSummary] = useState("");
  const [collabGoal, setCollabGoal] = useState<CollabGoal>("Cari Supplier / Vendor");
  const [proposedScheme, setProposedScheme] = useState<CollabScheme>("Pengadaan / Beli Putus");
  const [catalogUrl, setCatalogUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !recipient) return null;

  const currentUserId = user?.id || "usr-member";
  const currentUserName = user?.name || "Budi Santoso";
  const currentUserRole = user?.category || "Pemilik Usaha — KargoKita";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    const result = sendCollabRequest({
      senderId: currentUserId,
      senderName: currentUserName,
      senderRole: currentUserRole,
      senderAvatar: user?.avatarInitials || "BS",
      recipientId: recipient.id,
      recipientName: recipient.name,
      collabGoal,
      proposedScheme,
      proposalSummary: proposalSummary.trim(),
      catalogUrl: catalogUrl.trim() || undefined,
    });

    if (!result.ok) {
      setErrorMsg(result.error);
      setIsSubmitting(false);
      return;
    }

    setProposalSummary("");
    setCatalogUrl("");
    setIsSubmitting(false);
    if (onSuccess) onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-100 flex items-start justify-between bg-zinc-50/50">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-full ${recipient.avatarColor} text-white font-bold flex items-center justify-center text-sm shadow-xs`}
            >
              {recipient.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-zinc-950 text-base">
                  Ajak Kerja Sama: {recipient.name}
                </h3>
                {recipient.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <p className="text-xs text-zinc-500">
                {recipient.company} • {recipient.city}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Recipient Focus Callout */}
          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100/80 text-xs text-blue-900 flex items-start gap-2.5">
            <Handshake className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-blue-950">
                <span className="font-semibold">Menawarkan:</span> {recipient.offers}
              </p>
              <p className="text-blue-800">
                <span className="font-semibold">Sedang Mencari:</span> {recipient.needs}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Jenis Kolaborasi & Skema */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-zinc-500" />
                Tujuan Kerja Sama *
              </label>
              <select
                value={collabGoal}
                onChange={(e) => setCollabGoal(e.target.value as CollabGoal)}
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:bg-white"
              >
                {COLLAB_GOALS.map((goal) => (
                  <option key={goal} value={goal}>
                    {goal}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-zinc-500" />
                Skema Kerja Sama *
              </label>
              <select
                value={proposedScheme}
                onChange={(e) => setProposedScheme(e.target.value as CollabScheme)}
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:bg-white"
              >
                {COLLAB_SCHEMES.map((scheme) => (
                  <option key={scheme} value={scheme}>
                    {scheme}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Ringkasan Penawaran / Kebutuhan */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-zinc-800">
                Ringkasan Penawaran atau Kebutuhan Bisnis *
              </label>
              <span className="text-[11px] text-zinc-400">
                {proposalSummary.trim().length} / min. 30 karakter
              </span>
            </div>
            <textarea
              rows={4}
              value={proposalSummary}
              onChange={(e) => setProposalSummary(e.target.value)}
              placeholder="Jelaskan profil singkat usaha Anda, produk/jasa yang ditawarkan atau dicari, serta estimasi volume atau rencana tindak lanjut..."
              className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:bg-white resize-none"
              required
            />
          </div>

          {/* Tautan Katalog */}
          <div>
            <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-zinc-500" />
              Tautan Katalog / Company Profile (Opsional)
            </label>
            <input
              type="url"
              value={catalogUrl}
              onChange={(e) => setCatalogUrl(e.target.value)}
              placeholder="https://usahaanda.id/katalog"
              className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:bg-white"
            />
          </div>

          {/* Privacy Notice */}
          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 text-[11px] text-zinc-600 flex items-center gap-2">
            <Lock className="w-4 h-4 text-zinc-500 shrink-0" />
            <span>
              Nomor WhatsApp kedua pihak baru terbuka setelah ajakan kerja sama ini disetujui di Kotak Ajakan.
            </span>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary !py-2.5 !px-4 !text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary !py-2.5 !px-5 !text-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Mengirim..." : "Kirim Ajakan Kerja Sama"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
