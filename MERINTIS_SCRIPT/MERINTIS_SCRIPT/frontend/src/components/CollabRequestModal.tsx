"use client";

import React, { useState } from "react";
import {
  EnrichedFounder,
  CommitmentLevel,
  EquityExpectation,
  useMatchmaking,
} from "@/context/MatchmakingContext";
import { useAuth } from "@/context/AuthContext";
import {
  X,
  Send,
  Sparkles,
  Lock,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  Layers,
  Link as LinkIcon,
  HelpCircle,
} from "lucide-react";

interface CollabRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: EnrichedFounder | null;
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

  const [ideaSummary, setIdeaSummary] = useState("");
  const [roleOffered, setRoleOffered] = useState("CTO / Tech Co-Founder");
  const [proposedCommitment, setProposedCommitment] =
    useState<CommitmentLevel>("Full-time Ready");
  const [proposedEquity, setProposedEquity] =
    useState<EquityExpectation>("50/50 Equal Split");
  const [deckUrl, setDeckUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !recipient) return null;

  const currentUserId = user?.id || "usr-member";
  const currentUserName = user?.name || "Budi Santoso";
  const currentUserRole = user?.category || "Founder — KargoKita";
  const isSelf = currentUserId === recipient.id;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isSelf) {
      setErrorMsg("Anda tidak dapat mengirimkan ajakan kemitraan ke profil Anda sendiri.");
      return;
    }

    if (ideaSummary.trim().length < 30) {
      setErrorMsg("Ringkasan ide/masalah minimal 30 karakter agar calon partner memahami konteks bisnis Anda.");
      return;
    }

    if (deckUrl.trim() && !/^https?:\/\/.+/i.test(deckUrl.trim())) {
      setErrorMsg("Format tautan deck/portfolio harus diawali dengan http:// atau https://");
      return;
    }

    setIsSubmitting(true);

    try {
      const ok = sendCollabRequest({
        senderId: currentUserId,
        senderName: currentUserName,
        senderRole: currentUserRole,
        senderAvatar: user?.avatarInitials || "BS",
        recipientId: recipient.id,
        recipientName: recipient.name,
        ideaSummary: ideaSummary.trim(),
        roleOffered,
        proposedCommitment,
        proposedEquity,
        deckUrl: deckUrl.trim() || undefined,
      });

      if (!ok) {
        setErrorMsg("Anda sudah memiliki permintaan kerja sama aktif yang menunggu respon dari founder ini.");
        setIsSubmitting(false);
        return;
      }

      // Reset and close
      setIdeaSummary("");
      setDeckUrl("");
      setIsSubmitting(false);
      if (onSuccess) onSuccess();
      onClose();
    } catch {
      setErrorMsg("Gagal mengirim ajakan. Silakan coba kembali.");
      setIsSubmitting(false);
    }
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
                  Ajak Kolaborasi: {recipient.name}
                </h3>
                {recipient.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <p className="text-xs text-zinc-500">
                {recipient.role} • {recipient.city}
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
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-blue-950">Fokus Partner yang Dicari:</span>
              <p className="mt-0.5 text-blue-800 leading-relaxed">
                {recipient.lookingFor}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Idea & Problem Pitch */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              Pitch Masalah Pasar & Visi Bisnis <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={ideaSummary}
              onChange={(e) => setIdeaSummary(e.target.value)}
              placeholder="Jelaskan masalah riil yang ingin Anda pecahkan, target pengguna, dan validasi/traction awal yang sudah Anda capai..."
              className="w-full text-xs sm:text-sm p-3 rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:border-transparent transition-all placeholder:text-zinc-400 leading-relaxed"
              required
            />
            <div className="flex justify-between items-center mt-1">
              <span className="text-[11px] text-zinc-400">
                Minimal 30 karakter agar ajakan bermakna.
              </span>
              <span
                className={`text-[11px] font-mono ${
                  ideaSummary.trim().length >= 30 ? "text-emerald-600 font-semibold" : "text-zinc-400"
                }`}
              >
                {ideaSummary.trim().length}/30+
              </span>
            </div>
          </div>

          {/* Role Offered */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-zinc-500" />
                <span>Peran yang Ditawarkan</span>
              </label>
              <select
                value={roleOffered}
                onChange={(e) => setRoleOffered(e.target.value)}
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 font-medium"
              >
                <option value="CTO / Tech Co-Founder">CTO / Tech Co-Founder</option>
                <option value="Head of Product / Ops">Head of Product / Ops</option>
                <option value="Business & Sales Co-Founder">Business & Sales Co-Founder</option>
                <option value="Design & Growth Lead">Design & Growth Lead</option>
                <option value="Advisory Partner / Mentor">Advisory Partner / Mentor</option>
              </select>
            </div>

            {/* Proposed Commitment */}
            <div>
              <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-zinc-500" />
                <span>Ekspektasi Komitmen Waktu</span>
              </label>
              <select
                value={proposedCommitment}
                onChange={(e) => setProposedCommitment(e.target.value as CommitmentLevel)}
                className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 font-medium"
              >
                <option value="Full-time Ready">Full-time Ready (Penuh Waktu)</option>
                <option value="Part-time (Transisi)">Part-time (Hingga Pendanaan)</option>
                <option value="Advisor / Weekend">Advisor / Weekend Eksplorasi</option>
              </select>
            </div>
          </div>

          {/* Equity & Compensation */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              Skema Ekuitas yang Ditawarkan
            </label>
            <select
              value={proposedEquity}
              onChange={(e) => setProposedEquity(e.target.value as EquityExpectation)}
              className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 font-medium"
            >
              <option value="50/50 Equal Split">50/50 Equal Split (Mitra Setara)</option>
              <option value="20% - 40% Co-Founder">20% - 40% Co-Founder Saham</option>
              <option value="10% - 20% Early Hire">10% - 20% Early Key Hire + Gaji</option>
              <option value="Fleksibel / Sesuai Valuasi">Fleksibel / Sesuai Valuasi & Kontribusi</option>
            </select>
          </div>

          {/* Deck or Prototype Link */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-zinc-500" />
              <span>Tautan Pitch Deck / Prototype (Opsional)</span>
            </label>
            <input
              type="url"
              value={deckUrl}
              onChange={(e) => setDeckUrl(e.target.value)}
              placeholder="https://figma.com/... atau https://drive.google.com/..."
              className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 font-normal placeholder:text-zinc-400"
            />
          </div>

          {/* Privacy Note */}
          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-start gap-2.5 text-[11px] text-zinc-600 leading-relaxed">
            <Lock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
            <span>
              <strong>Perlindungan Privasi:</strong> Nomor WhatsApp dan kontak langsung Anda dan {recipient.name} hanya akan saling terbuka setelah ajakan ini disetujui secara mutual.
            </span>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isSelf}
              className="btn-primary !py-2.5 !px-5 !text-xs disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Mengirim..." : "Kirim Ajakan Kolaborasi"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
