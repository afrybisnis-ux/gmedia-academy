"use client";

import { useState } from "react";
import CommunityLayout from "@/components/CommunityLayout";
import CollabRequestModal from "@/components/CollabRequestModal";
import CollabInboxView from "@/components/CollabInboxView";
import {
  useMatchmaking,
  EnrichedFounder,
  RoleCategory,
  CommitmentLevel,
  EquityExpectation,
} from "@/context/MatchmakingContext";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  Phone,
  Send,
  Inbox,
  Briefcase,
  Layers,
  MapPin,
  RefreshCw,
  ExternalLink,
  Check,
  ChevronRight,
} from "lucide-react";

export default function NetworkPage() {
  const { user } = useAuth();
  const {
    founders,
    getRequestStatusForFounder,
    getAcceptedFounderContact,
    pendingIncomingCount,
  } = useMatchmaking();

  const [mainTab, setMainTab] = useState<"directory" | "inbox">("directory");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [commitmentFilter, setCommitmentFilter] = useState<string>("all");
  const [equityFilter, setEquityFilter] = useState<string>("all");

  const [selectedRecipient, setSelectedRecipient] = useState<EnrichedFounder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currentUserId = user?.id || "usr-member";

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setCommitmentFilter("all");
    setEquityFilter("all");
  };

  const isFiltered =
    search.trim() !== "" ||
    roleFilter !== "all" ||
    commitmentFilter !== "all" ||
    equityFilter !== "all";

  // Filtered founders
  const filteredFounders = founders.filter((f) => {
    const matchesSearch =
      search.trim() === "" ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.company.toLowerCase().includes(search.toLowerCase()) ||
      f.city.toLowerCase().includes(search.toLowerCase()) ||
      f.skills.some((s) => s.toLowerCase().includes(search.toLowerCase())) ||
      f.lookingFor.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === "all" || f.roleCategory === roleFilter;
    const matchesCommitment = commitmentFilter === "all" || f.commitment === commitmentFilter;
    const matchesEquity = equityFilter === "all" || f.equity === equityFilter;

    return matchesSearch && matchesRole && matchesCommitment && matchesEquity;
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
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
                Direktori & Matchmaking Co-Founder
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0f3d64] border border-blue-200">
                {founders.length} Terkurasi
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Bangun tim inti startup berbasis keselarasan komitmen waktu, visi ekuitas, dan keahlian industri.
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
              <span>Jelajahi Direktori</span>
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
                    placeholder="Cari keahlian teknis (Next.js, AI, IoT), nama, bisnis, atau kota..."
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

              {/* Filter Pills Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-zinc-100">
                {/* Category Filter */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1">
                    <Briefcase className="w-3 h-3" /> Bidang Keahlian
                  </label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    <option value="all">Semua Bidang</option>
                    <option value="Tech / Engineering">Tech / Engineering (Hacker)</option>
                    <option value="Product & Ops">Product & Operations</option>
                    <option value="Business & Sales">Business & Sales (Hustler)</option>
                    <option value="Design / Creative">Design & Creative (Hipster)</option>
                  </select>
                </div>

                {/* Commitment Filter */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Komitmen Waktu
                  </label>
                  <select
                    value={commitmentFilter}
                    onChange={(e) => setCommitmentFilter(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    <option value="all">Semua Kesiapan</option>
                    <option value="Full-time Ready">🟢 Full-time Ready (Penuh Waktu)</option>
                    <option value="Part-time (Transisi)">🟡 Part-time (Hingga Pendanaan)</option>
                    <option value="Advisor / Weekend">⚪ Advisor / Weekend Eksplorasi</option>
                  </select>
                </div>

                {/* Equity Filter */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1">
                    <Layers className="w-3 h-3" /> Ekspektasi Ekuitas
                  </label>
                  <select
                    value={equityFilter}
                    onChange={(e) => setEquityFilter(e.target.value)}
                    className="w-full text-xs p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    <option value="all">Semua Ekspektasi</option>
                    <option value="50/50 Equal Split">50/50 Equal Split (Mitra Seimbang)</option>
                    <option value="20% - 40% Co-Founder">20% - 40% Co-Founder</option>
                    <option value="10% - 20% Early Hire">10% - 20% Early Key Hire</option>
                    <option value="Fleksibel / Sesuai Valuasi">Fleksibel / Sesuai Valuasi</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Founder Cards List */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Daftar Co-Founder ({filteredFounders.length} Ditemukan)
                </h2>
              </div>

              {filteredFounders.length === 0 ? (
                <div className="p-12 text-center bg-white border border-zinc-200 rounded-2xl shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 mx-auto flex items-center justify-center mb-3">
                    <Search className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-zinc-950 text-sm mb-1">
                    Tidak Menemukan Co-Founder yang Sesuai
                  </h4>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto mb-4">
                    Coba sesuaikan kata kunci pencarian atau reset opsi filter komitmen/ekuitas.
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
                  {filteredFounders.map((f) => {
                    const status = getRequestStatusForFounder(f.id);
                    const isSelf = f.id === currentUserId;
                    const acceptedContact = getAcceptedFounderContact(f.id);

                    return (
                      <div
                        key={f.id}
                        className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs hover:border-zinc-300 hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        <div className="space-y-3.5">
                          {/* Card Top: Avatar, Name & Verification */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <div
                                  className={`w-12 h-12 rounded-full ${f.avatarColor} text-white font-bold flex items-center justify-center text-sm shadow-xs`}
                                >
                                  {f.initials}
                                </div>
                                {f.commitment === "Full-time Ready" && (
                                  <span
                                    className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white"
                                    title="Full-time Ready"
                                  />
                                )}
                              </div>
                              <div>
                                <h3 className="text-sm font-bold text-zinc-950 flex items-center gap-1.5">
                                  {f.name}
                                  {f.isVerified && (
                                    <span title="Founder Terverifikasi" className="inline-flex">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    </span>
                                  )}
                                </h3>
                                <p className="text-xs text-zinc-500 font-medium line-clamp-1">
                                  {f.role}
                                </p>
                                <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3" /> {f.city} • {f.company}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Commitment & Equity Badges */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                f.commitment === "Full-time Ready"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : f.commitment === "Part-time (Transisi)"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-zinc-100 text-zinc-700 border-zinc-200"
                              }`}
                            >
                              {f.commitment}
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                              {f.equity}
                            </span>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
                              {f.roleCategory}
                            </span>
                          </div>

                          {/* "Looking for" Quote Box */}
                          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs text-zinc-700 leading-relaxed">
                            <span className="font-bold text-zinc-900 block mb-0.5 text-[11px] uppercase tracking-wider text-blue-900">
                              Mencari Partner:
                            </span>
                            {f.lookingFor}
                          </div>

                          {/* Technical Skills Pills */}
                          <div>
                            <div className="flex flex-wrap gap-1.5">
                              {f.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-700"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Card Bottom CTA */}
                        <div className="pt-4 mt-4 border-t border-zinc-100">
                          {isSelf ? (
                            <div className="w-full py-2 rounded-xl bg-zinc-100 text-zinc-500 text-xs font-semibold text-center border border-zinc-200">
                              Profil Anda
                            </div>
                          ) : status === "accepted" && acceptedContact ? (
                            <div className="space-y-1.5">
                              <a
                                href={`https://wa.me/${acceptedContact.phoneWhatsapp}?text=Halo%20${encodeURIComponent(f.name)},%20senang%20bisa%20terhubung%20di%20MERINTIS.`}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                <span>Buka Chat WhatsApp</span>
                              </a>
                            </div>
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
                                setSelectedRecipient(f);
                                setIsModalOpen(true);
                              }}
                              className="w-full py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Ajak Kolaborasi</span>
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
          <CollabInboxView
            onNavigateDirectory={() => setMainTab("directory")}
          />
        )}

        {/* Structured Invitation Modal */}
        <CollabRequestModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedRecipient(null);
          }}
          recipient={selectedRecipient}
          onSuccess={() => {
            showToast("Ajakan kolaborasi berhasil dikirim! Silakan pantau di Kotak Ajakan.");
          }}
        />
      </div>
    </CommunityLayout>
  );
}
