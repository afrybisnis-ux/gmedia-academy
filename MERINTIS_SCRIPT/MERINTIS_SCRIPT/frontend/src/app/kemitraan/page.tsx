"use client";

import { useState } from "react";
import Link from "next/link";
import CommunityLayout from "@/components/CommunityLayout";
import {
  Briefcase,
  Coffee,
  Globe,
  Award,
  ArrowLeft,
  CheckCircle2,
  Mail,
  Phone,
  Building,
  User,
  Sparkles,
  BookOpen,
  Home,
  Calendar,
  Building2,
  Users,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from "lucide-react";

type MemberMenuKey = "beranda" | "event" | "business" | "network" | "kemitraan" | "akun";

const MEMBER_MENU_TUTORIALS: {
  key: MemberMenuKey;
  label: string;
  href: string;
  icon: typeof Home;
  summary: string;
  steps: string[];
}[] = [
  {
    key: "beranda",
    label: "Beranda",
    href: "/dashboard",
    icon: Home,
    summary: "Ringkasan aktivitas komunitas pengusaha, sorotan bisnis anggota, dan akses cepat ke fitur utama.",
    steps: [
      "Pantau sorotan pemilik usaha dan bisnis anggota terbaru.",
      "Gunakan kartu navigasi cepat untuk menuju Pelatihan & Event, Direktori Bisnis, atau Jejaring B2B.",
      "Cek pembaruan komunitas dan agenda pelatihan terdekat setiap kali masuk.",
    ],
  },
  {
    key: "event",
    label: "Pelatihan & Event",
    href: "/event",
    icon: Calendar,
    summary: "Jadwal pelatihan bisnis, workshop operasional, sesi business matching, dan kopdar pengusaha.",
    steps: [
      "Pilih agenda sesuai kebutuhan (pelatihan, business matching, atau kopdar pengusaha).",
      "Klik tombol RSVP untuk mengamankan kuota peserta.",
      "Simpan jadwal dan hadir sesuai lokasi atau tautan kelas yang tertera.",
    ],
  },
  {
    key: "business",
    label: "Direktori Bisnis",
    href: "/business",
    icon: Building2,
    summary: "Etalase usaha milik anggota MERINTIS lengkap dengan informasi penawaran dan kebutuhan B2B.",
    steps: [
      "Jelajahi profil usaha anggota berdasarkan sektor, legalitas, dan kota operasional.",
      "Daftarkan atau lengkapi profil usaha Anda agar mudah ditemukan calon mitra bisnis.",
      "Klik Ajak Kerja Sama langsung dari kartu usaha yang relevan.",
    ],
  },
  {
    key: "network",
    label: "Jejaring B2B",
    href: "/network",
    icon: Users,
    summary: "Direktori pengusaha dan matchmaking B2B untuk mencari supplier, vendor, distributor, klien, atau partner proyek.",
    steps: [
      "Filter pengusaha berdasarkan sektor usaha, skala bisnis, atau tujuan kolaborasi.",
      "Pelajari apa yang ditawarkan dan apa yang sedang dicari calon mitra.",
      "Kirim ajakan kerja sama dan lanjutkan ke WhatsApp setelah ajakan disetujui.",
    ],
  },
  {
    key: "kemitraan",
    label: "Kemitraan",
    href: "/kemitraan",
    icon: Briefcase,
    summary: "Halaman pengajuan kerja sama resmi dengan MERINTIS untuk Sponsorship, Venue, Media, dan Mentor.",
    steps: [
      "Pilih kategori kemitraan pada 4 tab di bawah (Sponsorship, Venue Kafe, Media, atau Mentor).",
      "Lengkapi informasi brand/entitas, nama PIC, email kerja, dan nomor WhatsApp aktif.",
      "Kirim formulir dan tunggu tim partnership menghubungi Anda dalam 1x24 jam kerja.",
    ],
  },
  {
    key: "akun",
    label: "Akun",
    href: "/akun",
    icon: User,
    summary: "Pengaturan profil pribadi, informasi kontak member, dan preferensi akun Anda.",
    steps: [
      "Perbarui data diri dan kontak aktif agar mudah dihubungi member lain.",
      "Pastikan informasi profil founder tetap akurat dan terbaru.",
      "Kelola status akun dan keluar (logout) dengan aman setelah selesai.",
    ],
  },
];

export default function KemitraanPage() {
  const [activeTab, setActiveTab] = useState<"sponsor" | "venue" | "media" | "mentor">("sponsor");
  const [submitted, setSubmitted] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(true);
  const [activeTutorialMenu, setActiveTutorialMenu] = useState<MemberMenuKey>("kemitraan");

  // Form states
  const [brandName, setBrandName] = useState("");
  const [picName, setPicName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [socialUrl, setSocialUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const selectedTutorial =
    MEMBER_MENU_TUTORIALS.find((item) => item.key === activeTutorialMenu) ??
    MEMBER_MENU_TUTORIALS[0];

  return (
    <CommunityLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Back link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-zinc-950 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>

        {/* ───────── Top Title & Hero ───────── */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950">
            Kemitraan & Kolaborasi
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Bertumbuh bersama ekosistem MERINTIS
          </p>
        </div>

        <div className="text-center py-6 px-4 bg-white border border-zinc-200/80 rounded-3xl shadow-2xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0f3d64] text-[10px] font-bold uppercase tracking-wider mb-3">
            HUB KOLABORASI MERINTIS
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight mb-2">
            Sinergi Bersama Komunitas Pengusaha
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-xl mx-auto leading-relaxed">
            MERINTIS membuka kemitraan untuk sponsor kegiatan, mitra lokasi pelatihan, publikasi media, hingga praktisi pembicara bisnis.
          </p>
        </div>

        {/* ───────── Tutorial Menu Member ───────── */}
        <section className="bg-white border border-zinc-200/80 rounded-3xl p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-blue-50 text-[#0f3d64] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-zinc-950">
                    Tutorial Menu Member
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0f3d64] uppercase tracking-wider">
                    Panduan
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  Panduan singkat menggunakan seluruh menu di portal member MERINTIS
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTutorialOpen(!tutorialOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors shrink-0"
              aria-expanded={tutorialOpen}
            >
              <span>{tutorialOpen ? "Tutup" : "Buka"}</span>
              {tutorialOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {tutorialOpen && (
            <div className="mt-5 pt-4 border-t border-zinc-100 space-y-4">
              {/* Menu selector pills */}
              <div className="flex flex-wrap gap-2">
                {MEMBER_MENU_TUTORIALS.map((menu) => {
                  const Icon = menu.icon;
                  const isSelected = menu.key === activeTutorialMenu;
                  return (
                    <button
                      key={menu.key}
                      type="button"
                      onClick={() => setActiveTutorialMenu(menu.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-[#0f3d64] text-white shadow-2xs"
                          : "bg-zinc-50 text-zinc-600 border border-zinc-200/80 hover:bg-zinc-100"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{menu.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected menu tutorial details */}
              <div className="bg-zinc-50/80 border border-zinc-200/70 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-950">
                      Menu {selectedTutorial.label}
                    </h4>
                    <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                      {selectedTutorial.summary}
                    </p>
                  </div>
                  {selectedTutorial.key !== "kemitraan" && (
                    <Link
                      href={selectedTutorial.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f3d64] hover:text-blue-700 shrink-0"
                    >
                      <span>Buka {selectedTutorial.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                <ol className="space-y-2 pt-1">
                  {selectedTutorial.steps.map((step, index) => (
                    <li key={step} className="flex items-start gap-2.5 text-xs text-zinc-700">
                      <span className="w-5 h-5 rounded-full bg-white border border-zinc-200 text-[#0f3d64] font-bold flex items-center justify-center shrink-0 text-[11px]">
                        {index + 1}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </section>

        {/* ───────── 4 Partnership Tabs ───────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => { setActiveTab("sponsor"); setSubmitted(false); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl text-xs font-bold transition-all ${
              activeTab === "sponsor"
                ? "bg-[#0f3d64] text-white shadow-xs"
                : "bg-white border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Sponsorship</span>
          </button>

          <button
            onClick={() => { setActiveTab("venue"); setSubmitted(false); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl text-xs font-bold transition-all ${
              activeTab === "venue"
                ? "bg-[#0f3d64] text-white shadow-xs"
                : "bg-white border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            <Coffee className="w-4 h-4" />
            <span>Venue Kafe</span>
          </button>

          <button
            onClick={() => { setActiveTab("media"); setSubmitted(false); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl text-xs font-bold transition-all ${
              activeTab === "media"
                ? "bg-[#0f3d64] text-white shadow-xs"
                : "bg-white border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Media & Partner</span>
          </button>

          <button
            onClick={() => { setActiveTab("mentor"); setSubmitted(false); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl text-xs font-bold transition-all ${
              activeTab === "mentor"
                ? "bg-[#0f3d64] text-white shadow-xs"
                : "bg-white border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Mentor & Speaker</span>
          </button>
        </div>

        {/* Tab Intro Tagline */}
        <div className="flex items-center justify-between text-xs text-zinc-600 px-1">
          <span>
            {activeTab === "sponsor" && "Kenalkan produk, layanan, atau solusi bisnis Anda langsung ke komunitas pemilik usaha dan peserta pelatihan."}
            {activeTab === "venue" && "Jadikan ruang meeting, kafe, atau gedung usaha Anda sebagai lokasi resmi pelatihan dan temu bisnis MERINTIS."}
            {activeTab === "media" && "Kolaborasi liputan acara pelatihan, publikasi cerita anggota, dan distribusi konten bisnis."}
            {activeTab === "mentor" && "Bagikan studi kasus operasional, strategi penjualan B2B, dan bimbingan praktis bagi sesama pengusaha."}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 uppercase tracking-wider shrink-0 ml-3">
            {activeTab === "sponsor" && "AKTIVASI BRAND"}
            {activeTab === "venue" && "PARTNER LOKASI"}
            {activeTab === "media" && "SINERGI MEDIA"}
            {activeTab === "mentor" && "EDUKASI PRAKTISI"}
          </span>
        </div>

        {/* ───────── Partnership Form ───────── */}
        <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="text-center py-8 space-y-3 animate-fade-in">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-950">Formulir Kemitraan Berhasil Dikirim!</h3>
              <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                Terima kasih telah mengajukan kerja sama bersama MERINTIS. Tim partnership kami akan menghubungi kontak WhatsApp & email Anda dalam 1x24 jam kerja.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="btn-secondary !py-2 !px-4 !text-xs mt-3"
              >
                Kirim Pengajuan Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="border-b border-zinc-100 pb-3">
                <h3 className="text-sm font-bold text-zinc-950 flex items-center gap-2">
                  <User className="w-4 h-4 text-zinc-700" />
                  1. INFORMASI KONTAK & ENTITAS
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Silakan lengkapi detail di bawah agar tim kemitraan kami dapat segera menindaklanjuti.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    {activeTab === "venue" ? "Nama Kafe / Coworking Space *" : "Nama Brand / Usaha *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder={activeTab === "venue" ? "Contoh: Kopi Titik Temu" : "Contoh: CloudNusa Technology"}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Nama PIC / Penghubung *</label>
                  <input
                    type="text"
                    required
                    value={picName}
                    onChange={(e) => setPicName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Email Kerja *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@brandkamu.com"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Nomor WhatsApp Aktif *</label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Kota Domisili / Operasional</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Contoh: Surabaya / Jakarta Selatan"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Website / Akun Instagram</label>
                  <input
                    type="text"
                    value={socialUrl}
                    onChange={(e) => setSocialUrl(e.target.value)}
                    placeholder="https://brandkamu.com atau @brandkamu"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" className="btn-primary w-full justify-center !py-3">
                  <span>Kirim Formulir Pengajuan Kemitraan</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </CommunityLayout>
  );
}
