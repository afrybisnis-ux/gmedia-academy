"use client";

import { useState } from "react";
import CommunityLayout from "@/components/CommunityLayout";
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
} from "lucide-react";

interface BusinessItem {
  id: string;
  name: string;
  entityName: string;
  category: string;
  city: string;
  isCirclePartner: boolean;
  isOfficialPTCV: boolean;
  hasWebsite: boolean;
  websiteUrl: string;
  initials: string;
  color: string;
  description: string;
}

const BUSINESSES: BusinessItem[] = [
  {
    id: "biz-1",
    name: "Folk Youth Education",
    entityName: "PT Folk Youth Education",
    category: "Pendidikan & Pelatihan",
    city: "Malang",
    isCirclePartner: true,
    isOfficialPTCV: true,
    hasWebsite: true,
    websiteUrl: "https://folkyouth.id",
    initials: "FE",
    color: "bg-blue-600",
    description: "Inkubator soft-skill dan kepemimpinan pemuda dengan kurikulum praktis berbasis proyek industri.",
  },
  {
    id: "biz-2",
    name: "Peduly",
    entityName: "PT. Peduly Gotong Royong",
    category: "Teknologi, Software & AI",
    city: "Surabaya",
    isCirclePartner: true,
    isOfficialPTCV: true,
    hasWebsite: true,
    websiteUrl: "https://peduly.com",
    initials: "PD",
    color: "bg-rose-600",
    description: "Platform donasi dan crowdfunding sosial berbasis teknologi transparansi blockchain.",
  },
  {
    id: "biz-3",
    name: "Reebit",
    entityName: "PT REEBIT UNTUK WANITA",
    category: "Ritel & E-Commerce",
    city: "Jakarta Selatan",
    isCirclePartner: true,
    isOfficialPTCV: false,
    hasWebsite: true,
    websiteUrl: "https://reebit.co.id",
    initials: "RB",
    color: "bg-purple-600",
    description: "Brand fashion dan wellness terkurasi untuk perempuan aktif di kota-kota besar.",
  },
  {
    id: "biz-4",
    name: "FUSIONIFY",
    entityName: "PT FUSIONIFY DIGITAL GROUP",
    category: "Teknologi, Software & AI",
    city: "Bandung",
    isCirclePartner: false,
    isOfficialPTCV: true,
    hasWebsite: true,
    websiteUrl: "https://fusionify.tech",
    initials: "FS",
    color: "bg-emerald-600",
    description: "Agensi rekayasa perangkat lunak dan arsitektur cloud enterprise untuk klien multinasional.",
  },
  {
    id: "biz-5",
    name: "KargoKita",
    entityName: "PT KargoKita Logistik Nusantara",
    category: "Logistik & Rantai Pasok",
    city: "Jakarta Barat",
    isCirclePartner: true,
    isOfficialPTCV: true,
    hasWebsite: true,
    websiteUrl: "https://kargokita.id",
    initials: "KK",
    color: "bg-amber-600",
    description: "Optimalisasi empty-leg rute truk antarkota Jawa-Bali dengan sistem marketplace B2B.",
  },
  {
    id: "biz-6",
    name: "Lingkar Satwa Indonesia",
    entityName: "PT. LINGKAR SATWA INDONESIA",
    category: "Agribisnis & Peternakan",
    city: "Surabaya",
    isCirclePartner: false,
    isOfficialPTCV: true,
    hasWebsite: false,
    websiteUrl: "",
    initials: "LS",
    color: "bg-zinc-800",
    description: "Penyedia pakan nutrisi dan manajemen kesehatan satwa ternak mandiri berstandar nasional.",
  },
];

export default function BusinessDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filtered = BUSINESSES.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.city.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesTier = true;
    if (tierFilter === "circle") matchesTier = b.isCirclePartner;
    else if (tierFilter === "ptcv") matchesTier = b.isOfficialPTCV;
    else if (tierFilter === "web") matchesTier = b.hasWebsite;

    const matchesCategory =
      categoryFilter === "Semua" || b.category.toLowerCase().includes(categoryFilter.toLowerCase());

    return matchesSearch && matchesTier && matchesCategory;
  });

  const handleRegisterBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSubmitModal(false);
    setToastMsg("Pengajuan pendaftaran bisnis berhasil dikirim untuk verifikasi legalitas tim admin!");
    setTimeout(() => setToastMsg(null), 4000);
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
              <Building2 className="w-3 h-3" /> EKOSISTEM BRAND & STARTUP
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
              Direktori Bisnis MERINTIS
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-2xl leading-relaxed">
              Jelajahi 1.200+ bisnis terkurasi, startup berbadan hukum, dan agensi karya founder komunitas MERINTIS di seluruh Indonesia.
            </p>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="btn-primary !py-2.5 !px-4 !text-xs shrink-0 flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Daftarkan Bisnis
          </button>
        </div>

        {/* ───────── 4 Stats Badges ───────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-zinc-950">1.200+</div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              BISNIS TERDAFTAR
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-amber-600 flex items-center gap-1">
              <Award className="w-4 h-4" /> 37+
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              CIRCLE PARTNER
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-emerald-600 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> 300+
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              PT / CV RESMI
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-2xs">
            <div className="text-lg sm:text-xl font-bold font-mono text-blue-600 flex items-center gap-1">
              <Globe className="w-4 h-4" /> 300+
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">
              WEBSITE AKTIF
            </div>
          </div>
        </div>

        {/* ───────── Search & Filter Pills ───────── */}
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama bisnis, layanan, atau industri..."
              className="w-full text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
            />
          </div>

          {/* Tier Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setTierFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tierFilter === "all"
                  ? "bg-[#0f3d64] text-white"
                  : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border border-zinc-200/60"
              }`}
            >
              ⚡ Semua Rekomendasi
            </button>
            <button
              onClick={() => setTierFilter("circle")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tierFilter === "circle"
                  ? "bg-amber-600 text-white"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              👑 Circle Partner 37+
            </button>
            <button
              onClick={() => setTierFilter("ptcv")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tierFilter === "ptcv"
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
              }`}
            >
              🛡️ PT / CV Resmi 300+
            </button>
            <button
              onClick={() => setTierFilter("web")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                tierFilter === "web"
                  ? "bg-blue-600 text-white"
                  : "bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200"
              }`}
            >
              🌐 Punya Website 300+
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-1 scrollbar-none border-t border-zinc-100">
            {["Semua", "Teknologi, Software & AI", "Jasa Profesional", "Pendidikan", "Ritel", "Logistik"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* ───────── Business Grid Cards ───────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((biz) => (
            <div
              key={biz.id}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl ${biz.color} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs`}>
                      {biz.initials}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-zinc-950 leading-tight">
                        {biz.name}
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">{biz.entityName}</p>
                    </div>
                  </div>
                  {biz.hasWebsite && (
                    <a
                      href={biz.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                      title="Kunjungi Website Resmi"
                    >
                      <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                    </a>
                  )}
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed mb-4">
                  "{biz.description}"
                </p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {biz.isCirclePartner && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                      👑 CIRCLE PARTNER
                    </span>
                  )}
                  {biz.isOfficialPTCV && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      🛡️ PT/CV RESMI
                    </span>
                  )}
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-700">
                    {biz.category}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" /> {biz.city}
                </span>
                <button
                  onClick={() => alert(`Membuka profil lengkap bisnis: ${biz.name}`)}
                  className="font-bold text-[#0f3d64] hover:underline"
                >
                  Detail Bisnis →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ───────── Modal Daftarkan Bisnis ───────── */}
        {showSubmitModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white border border-zinc-200 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <h3 className="text-base font-bold text-zinc-950">Daftarkan Bisnis ke Direktori</h3>
                <button onClick={() => setShowSubmitModal(false)} className="text-xs text-zinc-400 hover:text-zinc-700">
                  Tutup
                </button>
              </div>

              <form onSubmit={handleRegisterBusiness} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Nama Brand Bisnis *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Titik Temu Roastery"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Nama Badan Usaha Legal (PT / CV / PT Perorangan)</label>
                  <input
                    type="text"
                    placeholder="Contoh: PT TITIK TEMU INOVASI NUSANTARA"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-700 font-semibold mb-1">Kategori Usaha *</label>
                    <select className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none">
                      <option>Teknologi & AI</option>
                      <option>F&B dan Kuliner</option>
                      <option>Jasa & Konsultasi</option>
                      <option>Pendidikan</option>
                      <option>Ritel & Fashion</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-700 font-semibold mb-1">Kota Domisili *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Surabaya"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">URL Website Resmi (Opsional)</label>
                  <input
                    type="url"
                    placeholder="https://brandkamu.com"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button type="button" onClick={() => setShowSubmitModal(false)} className="btn-secondary flex-1 !py-2.5 !text-xs">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary flex-1 !py-2.5 !text-xs">
                    Kirim untuk Kurasi
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </CommunityLayout>
  );
}
