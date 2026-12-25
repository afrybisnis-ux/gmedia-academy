"use client";

import Link from "next/link";
import CommunityLayout from "@/components/CommunityLayout";
import {
  Users,
  Calendar,
  Building2,
  FileText,
  Calculator,
  BookOpen,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  MapPin,
  ExternalLink,
} from "lucide-react";

export default function CommunityHomePage() {
  const founders = [
    {
      name: "Sancaka Chasyer Ramandinianto",
      role: "CEO",
      business: "Lingkar Satwa Indonesia",
      entity: "PT. LINGKAR SATWA INDONESIA",
      category: "UMUM",
      city: "Surabaya",
      initials: "SC",
    },
    {
      name: "Zain Al Multazam",
      role: "CEO",
      business: "Peduly",
      entity: "PT PEDULY GOTONG ROYONG",
      category: "TEKNOLOGI & AI",
      city: "Surabaya",
      initials: "ZM",
    },
    {
      name: "Kahfi Muhammad",
      role: "Founder",
      business: "Eventime Indonesia",
      entity: "CV EVENTIME CREATIVE MEDIA",
      category: "JASA PROFESIONAL",
      city: "Yogyakarta",
      initials: "KM",
    },
  ];

  const featuredBusinesses = [
    {
      name: "Reebit",
      entity: "PT REEBIT UNTUK WANITA",
      category: "RITEL & E-COM",
      tag: "CIRCLE PARTNER",
      initials: "RB",
      color: "bg-rose-500",
    },
    {
      name: "FUSIONIFY",
      entity: "PT FUSIONIFY DIGITAL GROUP",
      category: "TEKNOLOGI & AI",
      tag: "PT/CV RESMI",
      initials: "FS",
      color: "bg-blue-600",
    },
    {
      name: "Peduly",
      entity: "PT. Peduly Gotong Royong",
      category: "TEKNOLOGI & AI",
      tag: "CIRCLE PARTNER",
      initials: "PD",
      color: "bg-amber-600",
    },
  ];

  return (
    <CommunityLayout>
      <div className="space-y-8">
        {/* ───────── Hero Banner ───────── */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-zinc-950 via-zinc-900 to-[#0b2545] text-white p-7 sm:p-10 shadow-md">
          {/* Subtle overlay texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-[11px] font-bold uppercase tracking-wider mb-5">
              <span>KOMUNITAS PENGUSAHA MERINTIS</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-3">
              Temui Pengusaha yang <br />
              <span className="italic font-serif font-normal text-blue-200">Tumbuh dan Berkolaborasi Bersama.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 mb-6 font-medium">
              Pemilik UMKM • Owner PT/CV • Supplier &amp; Vendor • Peserta Pelatihan Bisnis
            </p>
          </div>

          {/* Floating Card inside Hero */}
          <div className="mt-6 bg-white text-zinc-900 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-xl">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base text-zinc-950">Jejaring Pengusaha B2B</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                  MATCHMAKING
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Temukan supplier, distributor, klien B2B, dan jadwal pelatihan bisnis terdekat
              </p>
            </div>
            <Link
              href="/network"
              className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 transition-colors shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* ───────── Quick Shortcut Pills ───────── */}
        <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
          <Link
            href="/akun"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs min-w-[76px] transition-all"
          >
            <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-blue-600 text-white uppercase tracking-wider">
              FREE
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Calculator className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-[11px] font-semibold text-zinc-700">Kalkulator</span>
          </Link>

          <Link
            href="/akun"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs min-w-[76px] transition-all"
          >
            <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-600 text-white uppercase tracking-wider">
              LEGAL
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <FileText className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-[11px] font-semibold text-zinc-700">Dokumen</span>
          </Link>

          <Link
            href="/event"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs min-w-[76px] transition-all"
          >
            <span className="text-[9px] font-bold text-transparent select-none">.</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <Calendar className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-[11px] font-semibold text-zinc-700">Event</span>
          </Link>

          <Link
            href="/business"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs min-w-[76px] transition-all"
          >
            <span className="text-[9px] font-bold text-transparent select-none">.</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Building2 className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-[11px] font-semibold text-zinc-700">Bisnis</span>
          </Link>

          <Link
            href="/network"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs min-w-[76px] transition-all"
          >
            <span className="text-[9px] font-bold text-transparent select-none">.</span>
            <div className="w-9 h-9 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600">
              <Users className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-[11px] font-semibold text-zinc-700">Network</span>
          </Link>

          <Link
            href="/akun"
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs min-w-[76px] transition-all"
          >
            <span className="text-[9px] font-bold text-transparent select-none">.</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <BookOpen className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-[11px] font-semibold text-zinc-700">Edukasi</span>
          </Link>
        </div>

        {/* ───────── APA ITU MERINTIS? (3 CARDS) ───────── */}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 mb-2">
            Ruang Kolaborasi untuk Pemilik Usaha &amp; Peserta Pelatihan
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl mb-5 leading-relaxed">
            MERINTIS mempertemukan pengusaha lintas sektor untuk saling mengenal produk dan kebutuhan bisnisnya, mengikuti pelatihan praktis, serta menjalin kerja sama B2B.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0f3d64] flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-sm font-bold text-zinc-950 mb-2">
                  Matchmaking Pengusaha B2B
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                  Cari supplier, vendor, distributor, atau partner proyek berdasarkan sektor dan skala usaha, lalu kirim ajakan kerja sama langsung.
                </p>
              </div>
              <Link href="/network" className="text-xs font-bold text-[#0f3d64] hover:underline flex items-center gap-1">
                Buka Jejaring B2B <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0f3d64] flex items-center justify-center mb-4">
                  <Calendar className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-sm font-bold text-zinc-950 mb-2">
                  Pelatihan &amp; Business Matching
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                  Ikuti kelas operasional bisnis, workshop legalitas, dan sesi temu bisnis antar pemilik usaha di kota Anda.
                </p>
              </div>
              <Link href="/event" className="text-xs font-bold text-[#0f3d64] hover:underline flex items-center gap-1">
                Lihat Jadwal Pelatihan <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0f3d64] flex items-center justify-center mb-4">
                  <FileText className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-sm font-bold text-zinc-950 mb-2">
                  Dokumen &amp; Toolkit Usaha
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                  Akses template kontrak kerja sama B2B (NDA, MoU distribusi, perjanjian vendor), kalkulator usaha, dan panduan praktis.
                </p>
              </div>
              <Link href="/akun" className="text-xs font-bold text-[#0f3d64] hover:underline flex items-center gap-1">
                Jelajahi Dokumen <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* ───────── DIREKTORI PENGUSAHA ───────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                DIREKTORI PENGUSAHA
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <h2 className="text-lg font-bold text-zinc-950">Pemilik Usaha &amp; Bisnis Anggota</h2>
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Kenali pemilik usaha dari berbagai sektor yang aktif membuka peluang kerja sama B2B di MERINTIS.
              </p>
            </div>
            <Link href="/network" className="text-xs font-bold text-[#0f3d64] hover:underline hidden sm:flex items-center gap-1">
              Buka Semua <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {founders.map((f) => (
              <div key={f.name} className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-zinc-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {f.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-bold text-zinc-950 leading-tight">{f.name}</h4>
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" strokeWidth={2} />
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">{f.role}</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 mb-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                      <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{f.business}</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5 truncate">{f.entity}</div>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">
                      {f.category}
                    </span>
                    <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-zinc-400" /> {f.city}
                    </span>
                  </div>
                </div>

                <Link
                  href="/network"
                  className="w-full text-center py-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition-colors"
                >
                  Lihat Profil
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* ───────── SOROTAN BISNIS MEMBER ───────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                SOROTAN KOMUNITAS
              </div>
              <h2 className="text-lg font-bold text-zinc-950 mt-0.5">Sorotan Bisnis Member</h2>
            </div>
            <Link href="/business" className="text-xs font-bold text-[#0f3d64] hover:underline flex items-center gap-1">
              Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredBusinesses.map((b) => (
              <div key={b.name} className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-11 h-11 rounded-xl ${b.color} text-white font-bold text-sm flex items-center justify-center shrink-0`}>
                    {b.initials}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-950">{b.name}</h4>
                    <p className="text-[11px] text-zinc-400 truncate">{b.entity}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-100">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {b.tag}
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">
                    {b.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CommunityLayout>
  );
}
