"use client";

import { useState } from "react";
import CommunityLayout from "@/components/CommunityLayout";
import CollabRequestModal from "@/components/CollabRequestModal";
import CollabInboxView from "@/components/CollabInboxView";
import { useMatchmaking, type BusinessMember } from "@/context/MatchmakingContext";
import {
  BUSINESS_SECTORS,
  BUSINESS_SCALES,
  COLLAB_GOALS,
  filterBusinessMembers,
} from "@/lib/b2b-matchmaking";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Search,
  CheckCircle2,
  Clock,
  Phone,
  Send,
  Inbox,
  Briefcase,
  Layers,
  MapPin,
  RefreshCw,
  Check,
  Building2,
  GraduationCap,
} from "lucide-react";

export default function NetworkPage() {
  const { user } = useAuth();
  const {
    members,
    getRequestStatusForMember,
    getAcceptedMemberContact,
    pendingIncomingCount,
  } = useMatchmaking();

  const [mainTab, setMainTab] = useState<"directory" | "inbox">("directory");
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [scaleFilter, setScaleFilter] = useState<string>("all");
  const [goalFilter, setGoalFilter] = useState<string>("all");

  const [selectedRecipient, setSelectedRecipient] = useState<BusinessMember | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currentUserId = user?.id || "usr-member";

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const resetFilters = () => {
    setSearch("");
    setSectorFilter("all");
    setScaleFilter("all");
    setGoalFilter("all");
  };

  const isFiltered =
    search.trim() !== "" ||
    sectorFilter !== "all" ||
    scaleFilter !== "all" ||
    goalFilter !== "all";

  const filteredMembers = filterBusinessMembers(members, {
    search,
    sector: sectorFilter,
    scale: scaleFilter,
    goal: goalFilter,
  });

  return (
    <CommunityLayout>
      <div className="space-y-6">
        {/* Floating Toast Notification */}
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 p-4 rounded-2xl bg-zinc-950 text-white text-xs font-semibold shadow-2xl flex items-center gap-3 border border-zinc-800 animate-in fade-in slide-in-from-top-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{toastMsg}</span>
            <button
              onClick={() => setToastMsg(null)}
              className="ml-2 text-zinc-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        )}

        {/* ───────── Top Navigation & Title Bar ───────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
                Jejaring Pengusaha &amp; Matchmaking B2B
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0f3d64] border border-blue-200">
                {members.length} Usaha Terkurasi
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Temukan supplier, vendor, distributor, klien B2B, dan partner proyek dari sesama pemilik usaha di komunitas.
            </p>
          </div>

          {/* Main Tab Switcher */}
          <div className="flex items-center bg-zinc-100 p-1 rounded-2xl border border-zinc-200/80 self-start sm:self-auto">
            <button
              onClick={() => setMainTab("directory")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                mainTab === "directory"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Direktori Pengusaha</span>
            </button>
            <button
              onClick={() => setMainTab("inbox")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                mainTab === "inbox"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Kotak Ajakan</span>
              {pendingIncomingCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white animate-pulse">
                  {pendingIncomingCount} Baru
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ───────── DIRECTORY TAB CONTENT ───────── */}
        {mainTab === "directory" && (
          <div className="space-y-6">
            {/* Search & Multi-filter Controls */}
            <div className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-xs space-y-4">
              {/* Search Bar */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama pengusaha, usaha, kota, produk yang ditawarkan, atau kebutuhan B2B..."
                    className="w-full text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-2.5 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:bg-white placeholder:text-zinc-400"
                  />
                </div>
                {isFiltered && (
                  <button
                    onClick={resetFilters}
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-700 flex items-center gap-1.5 transition-colors"
                    title="Reset Filter"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                )}
              </div>

              {/* Filter Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-zinc-100">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1">
                    <Building2 className="w-3 h-3" /> Sektor Usaha
                  </label>
                  <select
                    value={sectorFilter}
                    onChange={(e) => setSectorFilter(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    <option value="all">Semua Sektor</option>
                    {BUSINESS_SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1">
                    <Layers className="w-3 h-3" /> Skala Usaha
                  </label>
                  <select
                    value={scaleFilter}
                    onChange={(e) => setScaleFilter(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    <option value="all">Semua Skala</option>
                    {BUSINESS_SCALES.map((sc) => (
                      <option key={sc} value={sc}>
                        {sc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1">
                    <Briefcase className="w-3 h-3" /> Tujuan Kolaborasi
                  </label>
                  <select
                    value={goalFilter}
                    onChange={(e) => setGoalFilter(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    <option value="all">Semua Tujuan B2B</option>
                    {COLLAB_GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Member Cards List */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Daftar Pengusaha ({filteredMembers.length} Ditemukan)
                </h2>
              </div>

              {filteredMembers.length === 0 ? (
                <div className="p-12 text-center bg-white border border-zinc-200 rounded-2xl shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 mx-auto flex items-center justify-center mb-3">
                    <Search className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-zinc-950 text-sm mb-1">
                    Tidak Ada Pengusaha yang Sesuai Filter
                  </h4>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto mb-4">
                    Coba ubah kata kunci pencarian atau reset filter sektor, skala usaha, dan tujuan kolaborasi.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="btn-secondary !py-2 !px-4 !text-xs inline-flex"
                  >
                    Reset Seluruh Filter
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredMembers.map((m) => {
                    const status = getRequestStatusForMember(m.id);
                    const isSelf = m.id === currentUserId;
                    const acceptedContact = getAcceptedMemberContact(m.id);

                    return (
                      <div
                        key={m.id}
                        className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs hover:border-zinc-300 hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        <div className="space-y-3.5">
                          {/* Card Top */}
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-12 h-12 rounded-full ${m.avatarColor} text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0`}
                            >
                              {m.initials}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold text-zinc-950 flex items-center gap-1.5">
                                <span className="truncate">{m.name}</span>
                                {m.isVerified && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                )}
                              </h3>
                              <p className="text-xs text-zinc-600 font-medium truncate">
                                {m.role} • {m.company}
                              </p>
                              <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" /> {m.city}
                              </p>
                            </div>
                          </div>

                          {/* Badges */}
                          <div className="flex flex-wrap gap-1.5">
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0f3d64] border border-blue-200">
                              {m.collabGoal}
                            </span>
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
                              {m.sector}
                            </span>
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {m.businessScale}
                            </span>
                          </div>

                          {/* Offers & Needs */}
                          <div className="space-y-2 p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs leading-relaxed">
                            <div>
                              <span className="font-bold text-zinc-900 block text-[11px] uppercase tracking-wider">
                                Menawarkan:
                              </span>
                              <span className="text-zinc-700">{m.offers}</span>
                            </div>
                            <div className="pt-2 border-t border-zinc-200/70">
                              <span className="font-bold text-[#0f3d64] block text-[11px] uppercase tracking-wider">
                                Sedang Mencari:
                              </span>
                              <span className="text-zinc-700">{m.needs}</span>
                            </div>
                          </div>

                          {/* Training Batch */}
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <GraduationCap className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>{m.trainingBatch}</span>
                          </div>
                        </div>

                        {/* Card Bottom CTA */}
                        <div className="pt-4 mt-4 border-t border-zinc-100">
                          {isSelf ? (
                            <div className="w-full py-2 rounded-xl bg-zinc-100 text-zinc-500 text-xs font-semibold text-center border border-zinc-200">
                              Profil Usaha Anda
                            </div>
                          ) : status === "accepted" && acceptedContact?.phoneWhatsapp ? (
                            <a
                              href={`https://wa.me/${acceptedContact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(m.name)},%20senang%20bisa%20terhubung%20di%20komunitas%20MERINTIS.`}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>Buka Chat WhatsApp</span>
                            </a>
                          ) : status === "pending" ? (
                            <button
                              disabled
                              className="w-full py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold flex items-center justify-center gap-1.5 border border-amber-200 cursor-not-allowed"
                            >
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Menunggu Respon</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedRecipient(m);
                                setIsModalOpen(true);
                              }}
                              className="w-full py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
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
            </div>
          </div>
        )}

        {/* ───────── INBOX TAB CONTENT ───────── */}
        {mainTab === "inbox" && (
          <CollabInboxView onNavigateDirectory={() => setMainTab("directory")} />
        )}

        {/* Structured B2B Invitation Modal */}
        <CollabRequestModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRecipient(null);
          }}
          recipient={selectedRecipient}
          onSuccess={() => {
            showToast("Ajakan kerja sama B2B berhasil dikirim! Pantau responnya di Kotak Ajakan.");
          }}
        />
      </div>
    </CommunityLayout>
  );
}
