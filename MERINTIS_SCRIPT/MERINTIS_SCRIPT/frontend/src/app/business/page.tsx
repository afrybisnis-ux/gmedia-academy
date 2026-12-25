"use client";

import { useState } from "react";
import CommunityLayout from "@/components/CommunityLayout";
import CollabRequestModal from "@/components/CollabRequestModal";
import { useMatchmaking, type BusinessMember } from "@/context/MatchmakingContext";
import { BUSINESS_SECTORS } from "@/lib/b2b-matchmaking";
import { useAuth } from "@/context/AuthContext";
import {
  Building2,
  Search,
  Plus,
  CheckCircle2,
  Globe,
  Award,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Send,
  Clock,
  Phone,
  X,
} from "lucide-react";

export default function BusinessDirectoryPage() {
  const { user } = useAuth();
  const {
    members,
    getRequestStatusForMember,
    getAcceptedMemberContact,
  } = useMatchmaking();

  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | "circle" | "ptcv" | "web">("all");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<BusinessMember | null>(null);
  const [isCollabModalOpen, setIsCollabModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currentUserId = user?.id || "usr-member";

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const filtered = members.filter((b) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q === "" ||
      b.company.toLowerCase().includes(q) ||
      b.entityName.toLowerCase().includes(q) ||
      b.sector.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.offers.toLowerCase().includes(q) ||
      b.needs.toLowerCase().includes(q);

    let matchesTier = true;
    if (tierFilter === "circle") matchesTier = b.isCirclePartner;
    else if (tierFilter === "ptcv") matchesTier = b.isOfficialPTCV;
    else if (tierFilter === "web") matchesTier = Boolean(b.websiteUrl);

    const matchesSector = sectorFilter === "all" || b.sector === sectorFilter;

    return matchesSearch && matchesTier && matchesSector;
  });

  const circleCount = members.filter((m) => m.isCirclePartner).length;
  const ptcvCount = members.filter((m) => m.isOfficialPTCV).length;
  const webCount = members.filter((m) => Boolean(m.websiteUrl)).length;

  const handleRegisterBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSubmitModal(false);
    showToast("Pengajuan profil usaha berhasil dikirim untuk verifikasi tim admin.");
  };

  const resetFilters = () => {
    setSearchQuery("");
    setTierFilter("all");
    setSectorFilter("all");
  };

  return (
    <CommunityLayout>
      <div className="space-y-6">
        {/* Toast Notification */}
        {toastMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center justify-between animate-slide-up">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {toastMsg}
            </span>
            <button onClick={() => setToastMsg(null)} className="text-emerald-600 hover:underline">
              Tutup
            </button>
          </div>
        )}

        {/* ───────── Header Section ───────── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[#0f3d64] text-[10px] font-bold uppercase tracking-wider mb-1.5">
              <Building2 className="w-3 h-3" /> ETALASE USAHA ANGGOTA
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
              Direktori Bisnis MERINTIS
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-2xl leading-relaxed">
              Jelajahi profil usaha anggota komunitas lengkap dengan penawaran produk/jasa dan kebutuhan kerja sama B2B yang sedang dicari.
            </p>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="btn-primary !py-2.5 !px-4 !text-xs shrink-0 flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Daftarkan Usaha
          </button>
        </div>

        {/* ───────── 4 Live Stats Badges ───────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-zinc-950">{members.length}</div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              USAHA TERKURASI
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-amber-600 flex items-center gap-1">
              <Award className="w-4 h-4" /> {circleCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              MITRA CIRCLE
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-emerald-600 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> {ptcvCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              PT / CV RESMI
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-blue-600 flex items-center gap-1">
              <Globe className="w-4 h-4" /> {webCount}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              WEBSITE AKTIF
            </div>
          </div>
        </div>

        {/* ───────── Search & Filter Controls ───────── */}
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama usaha, produk yang ditawarkan, kebutuhan B2B, atau kota..."
                className="w-full text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
              />
            </div>

            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="w-full text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950"
            >
              <option value="all">Semua Sektor Usaha</option>
              {BUSINESS_SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Tier Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { key: "all", label: "Semua Usaha" },
              { key: "circle", label: "Mitra Circle" },
              { key: "ptcv", label: "PT / CV Resmi" },
              { key: "web", label: "Memiliki Website" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTierFilter(t.key as "all" | "circle" | "ptcv" | "web")}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  tierFilter === t.key
                    ? "bg-[#0f3d64] text-white"
                    : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border border-zinc-200/60"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ───────── Business Cards Grid ───────── */}
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-white border border-zinc-200 rounded-2xl shadow-xs">
            <h3 className="text-sm font-bold text-zinc-950 mb-1">Usaha Tidak Ditemukan</h3>
            <p className="text-xs text-zinc-500 mb-4">
              Coba ubah kata kunci pencarian atau reset filter sektor dan kategori.
            </p>
            <button onClick={resetFilters} className="btn-secondary !py-2 !px-4 !text-xs">
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((b) => {
              const status = getRequestStatusForMember(b.id);
              const acceptedContact = getAcceptedMemberContact(b.id);
              const isSelf = b.id === currentUserId;

              return (
                <div
                  key={b.id}
                  className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:border-zinc-300 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-xl ${b.avatarColor} text-white font-bold text-sm flex items-center justify-center shrink-0`}
                        >
                          {b.initials}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-zinc-950 flex items-center gap-1.5 truncate">
                            <span className="truncate">{b.company}</span>
                            {b.isVerified && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </h3>
                          <p className="text-xs text-zinc-500 truncate">{b.entityName}</p>
                          <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 shrink-0" /> {b.city} • Pemilik: {b.name}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
                        {b.sector}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0f3d64] border border-blue-200">
                        {b.businessScale}
                      </span>
                      {b.isOfficialPTCV && (
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          PT/CV Resmi
                        </span>
                      )}
                    </div>

                    {/* B2B Offers & Needs */}
                    <div className="space-y-2 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs leading-relaxed">
                      <div>
                        <span className="font-bold text-zinc-900 uppercase tracking-wider text-[10px] block">
                          Menawarkan:
                        </span>
                        <span className="text-zinc-700">{b.offers}</span>
                      </div>
                      <div className="pt-2 border-t border-zinc-200/70">
                        <span className="font-bold text-[#0f3d64] uppercase tracking-wider text-[10px] block">
                          Sedang Mencari:
                        </span>
                        <span className="text-zinc-700">{b.needs}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2.5">
                    {b.websiteUrl ? (
                      <a
                        href={b.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Kunjungi Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-zinc-400">Website belum tersedia</span>
                    )}

                    {isSelf ? (
                      <span className="text-xs font-semibold text-zinc-500">Usaha Anda</span>
                    ) : status === "accepted" && acceptedContact?.phoneWhatsapp ? (
                      <a
                        href={`https://wa.me/${acceptedContact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(b.name)},%20mari%20lanjutkan%20diskusi%20kerja%20sama%20dengan%20${encodeURIComponent(b.company)}.`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Buka WhatsApp</span>
                      </a>
                    ) : status === "pending" ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Menunggu Respon</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedRecipient(b);
                          setIsCollabModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Ajak Kerja Sama</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Register Business Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs">
            <div className="w-full max-w-lg bg-white rounded-2xl border border-zinc-200 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <h3 className="text-base font-bold text-zinc-950">Daftarkan Usaha Anda</h3>
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="p-1 text-zinc-400 hover:text-zinc-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleRegisterBusiness} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Nama Usaha / Brand *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: KemasNusa Packaging"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Produk / Jasa yang Ditawarkan *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Jelaskan produk atau layanan utama usaha Anda..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Mitra B2B yang Sedang Dicari *</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Contoh: Supplier bahan baku, distributor daerah, atau klien B2B..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="btn-secondary !py-2 !px-4 !text-xs"
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-primary !py-2 !px-4 !text-xs">
                    Kirim untuk Verifikasi
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Shared B2B Collab Request Modal */}
        <CollabRequestModal
          isOpen={isCollabModalOpen}
          onClose={() => {
            setIsCollabModalOpen(false);
            setSelectedRecipient(null);
          }}
          recipient={selectedRecipient}
          onSuccess={() => {
            showToast("Ajakan kerja sama berhasil dikirim! Pantau responnya di menu Jejaring B2B.");
          }}
        />
      </div>
    </CommunityLayout>
  );
}
