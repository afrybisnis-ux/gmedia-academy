"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MemberBusinessMarquee from "@/components/MemberBusinessMarquee";
import {
  Users,
  Rocket,
  TrendingUp,
  Award,
  ArrowRight,
  Search,
  CheckCircle2,
  ShieldCheck,
  Briefcase,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Target,
  Layers,
  ArrowUpRight
} from "lucide-react";

/* ───────── Navbar ───────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { label: "Fitur", href: "#fitur" },
    { label: "Direktori Founder", href: "#direktori" },
    { label: "Cara Kerja", href: "#cara-kerja" },
    { label: "Testimoni", href: "#testimoni" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-zinc-200 shadow-xs"
          : "bg-white border-b border-zinc-100"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center text-white font-semibold text-sm tracking-wider">
            M
          </div>
          <span className="font-bold text-lg tracking-tight text-zinc-950">MERINTIS</span>
          <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
            Platform v1.2
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="btn-secondary !py-2 !px-4 !text-sm">
            Masuk
          </Link>
          <Link href="/register" className="btn-primary !py-2 !px-4 !text-sm">
            <span>Daftar Founder</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 text-zinc-700 hover:text-zinc-950"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.5} /> : <Menu className="w-5 h-5" strokeWidth={1.5} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="block py-2 text-sm font-medium text-zinc-700 hover:text-zinc-950"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-zinc-100 flex flex-col gap-2">
            <Link href="/login" className="btn-secondary w-full justify-center !py-2.5 !text-sm">
              Masuk
            </Link>
            <Link href="/register" className="btn-primary w-full justify-center !py-2.5 !text-sm">
              <span>Daftar Founder</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

/* ───────── Hero Section ───────── */
function Hero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-36 md:pb-28 overflow-hidden bg-white border-b border-zinc-200 bg-subtle-grid">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          {/* Status Badge */}
          <div className="badge-clean mb-6 inline-flex">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-zinc-700">Batch 2026 Dibuka — 500+ Kuota Terverifikasi</span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.5} />
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 leading-[1.15] mb-6">
            Bangun Relasi Kuat. <br className="hidden sm:inline" />
            <span className="text-zinc-500">Kembangkan Bisnis Nyata.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-zinc-600 leading-relaxed mb-10 max-w-2xl mx-auto">
            Ekosistem terstruktur untuk founder, co-founder teknis, dan investor tahap awal di Indonesia. 
            Kolaborasi transparan tanpa hambatan birokrasi.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-16">
            <Link href="/register" className="btn-primary w-full sm:w-auto text-base !py-3.5 !px-6">
              <span>Mulai Merintis — Gratis</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
            <a href="#direktori" className="btn-secondary w-full sm:w-auto text-base !py-3.5 !px-6">
              <Search className="w-4 h-4 text-zinc-600" strokeWidth={1.5} />
              <span>Jelajahi Direktori</span>
            </a>
          </div>
        </div>

        {/* Realistic Interactive Showcase Card (Replaces AI slop glow) */}
        <div id="direktori" className="max-w-5xl mx-auto bg-white border border-zinc-200 rounded-2xl shadow-xl shadow-zinc-200/50 p-4 sm:p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-5 border-b border-zinc-100 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Users className="w-4 h-4 text-zinc-900" strokeWidth={1.5} />
                <span>Direktori Aktif Pekan Ini</span>
              </div>
              <p className="text-sm font-medium text-zinc-900 mt-1">
                Kandidat Co-Founder & Startup Siap Kolaborasi
              </p>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Filter keahlian: AI, CTO..."
                  className="w-full text-xs bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  readOnly
                  value="Tech Lead / Fullstack"
                />
              </div>
              <span className="text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 text-zinc-700 font-medium whitespace-nowrap border border-zinc-200">
                3 Tersedia
              </span>
            </div>
          </div>

          {/* Cards Grid inside Mockup */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
            {/* Candidate 1 */}
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 text-white font-semibold flex items-center justify-center text-sm">
                    AP
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-950 flex items-center gap-1.5">
                      Arif Pratama
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
                    </h4>
                    <p className="text-xs text-zinc-500">Ex-Tech Lead • 7 Thn Pengalaman</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Mencari Co-Founder Business/Ops untuk platform supply chain logistik B2B. Prototype siap validasi.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">Next.js</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">PostgreSQL</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">Logistik</span>
                </div>
              </div>
              <div className="pt-3 border-t border-zinc-200/60 flex items-center justify-between text-xs font-medium">
                <span className="text-emerald-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Full-time Ready
                </span>
                <Link href="/login" className="text-zinc-900 flex items-center gap-1 hover:underline">
                  Profil <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Candidate 2 */}
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 text-white font-semibold flex items-center justify-center text-sm">
                    NS
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-950 flex items-center gap-1.5">
                      Nadia Salsabila
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
                    </h4>
                    <p className="text-xs text-zinc-500">Product Manager • HealthTech</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Memiliki akses 20+ klinik rekanan. Mencari CTO untuk integrasi rekam medis elektronik & telekonsultasi.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">Product Ops</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">HealthTech</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">B2B Sales</span>
                </div>
              </div>
              <div className="pt-3 border-t border-zinc-200/60 flex items-center justify-between text-xs font-medium">
                <span className="text-emerald-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Validated Idea
                </span>
                <Link href="/login" className="text-zinc-900 flex items-center gap-1 hover:underline">
                  Profil <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Candidate 3 */}
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-700 text-white font-semibold flex items-center justify-center text-sm">
                    DS
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-950 flex items-center gap-1.5">
                      Dimas Setiawan
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
                    </h4>
                    <p className="text-xs text-zinc-500">Angel Investor & Advisor</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Fokus pendanaan pre-seed tiket Rp 100M - Rp 500M untuk SaaS B2B dan FinTech lokal.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">Pre-Seed</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">SaaS</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700">FinTech</span>
                </div>
              </div>
              <div className="pt-3 border-t border-zinc-200/60 flex items-center justify-between text-xs font-medium">
                <span className="text-zinc-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" /> 4 Slot Tersisa
                </span>
                <Link href="/login" className="text-zinc-900 flex items-center gap-1 hover:underline">
                  Pitch <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Key Metrics Bar ───────── */
function MetricsBar() {
  const metrics = [
    { label: "Founder Terverifikasi", value: "2.840+", detail: "dari 34 provinsi" },
    { label: "Pencocokan Co-Founder", value: "1.420+", detail: "tingkat retensi 89%" },
    { label: "Total Fasilitasi Dana", value: "Rp 48 M+", detail: "pre-seed & seed stage" },
    { label: "Startup Meluncur", value: "320+", detail: "aktif menghasilkan revenue" },
  ];

  return (
    <section className="py-12 bg-zinc-50 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-zinc-200">
          {metrics.map((m, idx) => (
            <div key={m.label} className={`${idx !== 0 ? "pt-6 md:pt-0 md:pl-8" : ""}`}>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 font-mono">
                {m.value}
              </div>
              <div className="text-sm font-semibold text-zinc-900 mt-1">
                {m.label}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">
                {m.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Core Features (Clean Outline Icons) ───────── */
function Features() {
  const features = [
    {
      icon: Users,
      title: "Pencocokan Co-Founder Terstruktur",
      desc: "Algoritma berbasis keselarasan komitmen waktu, pengalaman industri, dan visi pembagian ekuitas untuk meminimalkan friksi founder.",
      points: ["Verifikasi identitas & portofolio riil", "Kriteria kerja: Full-time / Part-time", "Penyelarasan ekspektasi ekuitas"],
    },
    {
      icon: Rocket,
      title: "Showcase Produk & Validasi Pasar",
      desc: "Publikasikan MVP Anda ke audiens founder dan early adopter untuk memperoleh umpan balik objektif sebelum melangkah ke skala komersial.",
      points: ["Halaman showcase interaktif", "Feedback terstruktur dari sesama founder", "Papan peringkat traksi mingguan"],
    },
    {
      icon: TrendingUp,
      title: "Akses Jaringan Pendanaan Awal",
      desc: "Hubungkan profil startup Anda secara langsung dengan angel investor dan pendanaan ventura mikro yang aktif di ekosistem Indonesia.",
      points: ["Direktori investor transparan", "Fitur kirim pitch deck terlindungi", "Tanpa potongan biaya komisi"],
    },
    {
      icon: Award,
      title: "Mentorship 1-on-1 Founder Berpengalaman",
      desc: "Sesi konsultasi terarah bersama praktisi yang telah sukses memvalidasi pasar, merekrut tim inti, hingga mengamankan investasi lanjutan.",
      points: ["Kurasi mentor kredibel & aktif", "Sesi diagnostik produk 45 menit", "Framework kerja berbasis data"],
    },
  ];

  return (
    <section id="fitur" className="py-20 md:py-28 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Infrastruktur Lengkap
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            Dirancang Khusus untuk Kebutuhan Riil Founder.
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
            Tidak ada gimmick dekoratif. Setiap fitur dibangun untuk memecahkan hambatan terbesar saat merintis bisnis dari tahap nol.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="clean-card p-8 flex flex-col justify-between">
                <div>
                  <div className="icon-box mb-6">
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-950 mb-3 tracking-tight">
                    {f.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed mb-6">
                    {f.desc}
                  </p>
                </div>
                <div className="pt-6 border-t border-zinc-100 space-y-2.5">
                  {f.points.map((pt) => (
                    <div key={pt} className="flex items-center gap-2 text-xs text-zinc-700">
                      <CheckCircle2 className="w-4 h-4 text-zinc-950 shrink-0" strokeWidth={1.5} />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── How It Works (Linear 3 Steps) ───────── */
function HowItWorks() {
  const steps = [
    {
      num: "01",
      icon: Briefcase,
      title: "Lengkapi Profil & Manifesto Ide",
      desc: "Tuliskan pengalaman Anda, masalah pasar yang ingin dipecahkan, dan tipe partner yang Anda butuhkan secara terperinci.",
    },
    {
      num: "02",
      icon: MessageSquare,
      title: "Inisiasi Diskusi & Penyelarasan",
      desc: "Gunakan kanal komunikasi aman untuk bertukar pandangan, menguji kecocokan kerja sama, dan menyepakati visi awal.",
    },
    {
      num: "03",
      icon: Target,
      title: "Eksekusi dengan Dukungan Ekosistem",
      desc: "Luncurkan produk ke komunitas, manfaatkan sesi bimbingan mentor, dan ajukan presentasi ke jaringan investor terpilih.",
    },
  ];

  return (
    <section id="cara-kerja" className="py-20 md:py-28 bg-zinc-50 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Alur Terstruktur
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            Tiga Langkah Memulai di MERINTIS
          </h2>
          <p className="text-base text-zinc-600">
            Proses sederhana yang dirancang untuk efisiensi waktu para pendiri bisnis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((st) => {
            const Icon = st.icon;
            return (
              <div key={st.num} className="bg-white border border-zinc-200 rounded-xl p-8 relative">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-900">
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <span className="text-2xl font-bold font-mono text-zinc-300">
                    {st.num}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-zinc-950 mb-2">
                  {st.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── Real Founder Testimonials ───────── */
function Testimonials() {
  const stories = [
    {
      quote:
        "Melalui direktori MERINTIS, saya bertemu CTO saya dalam kurun waktu 2 minggu setelah berbulan-bulan mencari di LinkedIn tanpa hasil. Sekarang kami sudah mengamankan seed funding.",
      name: "Rian Hendrawan",
      role: "CEO & Co-Founder",
      company: "KargoKita (Logistik B2B)",
      location: "Jakarta",
    },
    {
      quote:
        "Showcase di MERINTIS mendatangkan 150 pengguna bisnis pertama kami secara organik. Umpan balik dari sesama founder sangat membantu iterasi produk kami.",
      name: "Fadhil Ramadhan",
      role: "Founder",
      company: "KlinikDesk (SaaS Kesehatan)",
      location: "Surabaya",
    },
    {
      quote:
        "Sebagai angel investor, MERINTIS memberi saya akses ke founder-founder gigih di luar Jakarta yang memiliki pemahaman masalah lokal yang sangat tajam.",
      name: "Siska Wijaya",
      role: "Managing Partner",
      company: "Archipelago Ventures",
      location: "Bandung",
    },
  ];

  return (
    <section id="testimoni" className="py-20 md:py-28 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Kisah Sukses Nyata
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            Dipercaya oleh Founder di Seluruh Indonesia.
          </h2>
          <p className="text-base text-zinc-600">
            Simak pengalaman langsung dari mereka yang telah bertumbuh bersama jaringan kami.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stories.map((s) => (
            <div key={s.name} className="clean-card p-6 flex flex-col justify-between">
              <p className="text-sm text-zinc-700 leading-relaxed mb-6 italic">
                "{s.quote}"
              </p>
              <div className="pt-4 border-t border-zinc-100">
                <div className="text-sm font-bold text-zinc-950">{s.name}</div>
                <div className="text-xs text-zinc-500">{s.role} • {s.company}</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">{s.location}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── FAQ Section ───────── */
function FAQ() {
  const faqs = [
    {
      q: "Apakah bergabung di platform MERINTIS dipungut biaya?",
      a: "Pendaftaran dasar dan akses ke direktori pencarian co-founder gratis tanpa biaya bulanan. Kami percaya akses terhadap rekan bisnis tidak boleh dibatasi tarif.",
    },
    {
      q: "Bagaimana cara MERINTIS memverifikasi profil member?",
      a: "Setiap founder dan investor melalui proses verifikasi latar belakang (LinkedIn, bukti eksistensi usaha atau portofolio pekerjaan) sebelum profil dapat diakses penuh oleh publik.",
    },
    {
      q: "Saya masih dalam tahap ide, apakah saya tetap bisa mendaftar?",
      a: "Tentu. Banyak anggota kami yang memulai dari tahap validasi masalah pasar. Anda dapat menggunakan fitur konsultasi ide dan mencari partner teknis untuk membuat MVP bersama.",
    },
    {
      q: "Apakah MERINTIS mengambil kepemilikan saham (equity) dari startup saya?",
      a: "Sama sekali tidak. MERINTIS murni platform jejaring dan akselerasi mandiri. Seluruh kesepakatan ekuitas dan bisnis berada sepenuhnya di bawah kendali para pendiri.",
    },
  ];

  return (
    <section id="faq" className="py-20 bg-zinc-50 border-b border-zinc-200">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
            Pertanyaan Umum
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-950">
            Hal yang Sering Ditanyakan
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="bg-white border border-zinc-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-zinc-950 mb-2">
                {f.q}
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Final Call to Action ───────── */
function CTA() {
  return (
    <section className="py-20 md:py-28 bg-white border-b border-zinc-200">
      <div className="max-w-5xl mx-auto px-6">
        <div className="bg-zinc-950 text-white rounded-2xl p-8 sm:p-14 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Mulai Langkah Pertama Membangun Bisnis Anda Hari Ini.
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg mb-8 leading-relaxed">
              Bergabunglah bersama ribuan founder dan inovator tanah air. 
              Akses direktori lengkap, temukan rekan kerja sama yang tepat, dan wujudkan visi Anda.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/register"
                className="bg-white text-zinc-950 hover:bg-zinc-100 font-semibold px-6 py-3.5 rounded-lg text-sm flex items-center gap-2 w-full sm:w-auto justify-center transition-colors"
              >
                <span>Daftar Sebagai Founder</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/login"
                className="bg-zinc-900 text-white border border-zinc-800 hover:bg-zinc-800 font-medium px-6 py-3.5 rounded-lg text-sm w-full sm:w-auto transition-colors text-center"
              >
                Masuk ke Akun
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Footer ───────── */
function Footer() {
  return (
    <footer className="bg-white py-14 text-zinc-600 text-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b border-zinc-200">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-zinc-950 flex items-center justify-center text-white font-semibold text-xs">
                M
              </div>
              <span className="font-bold text-base text-zinc-950">MERINTIS</span>
            </div>
            <p className="text-xs text-zinc-500 max-w-sm leading-relaxed mb-4">
              Platform kolaborasi bisnis mandiri untuk para pendiri, profesional teknologi, dan investor di Indonesia.
            </p>
            <div className="text-xs text-zinc-400">
              © {new Date().getFullYear()} MERINTIS Indonesia. Hak cipta dilindungi undang-undang.
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider mb-3">Produk</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-zinc-950">Portal Founder</Link></li>
              <li><a href="#direktori" className="hover:text-zinc-950">Showcase Produk</a></li>
              <li><Link href="/admin" className="hover:text-zinc-950">Admin Panel</Link></li>
              <li><Link href="/super-admin" className="hover:text-zinc-950">Super Admin</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider mb-3">Akses Cepat</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/login" className="hover:text-zinc-950">Demo Quick Login</Link></li>
              <li><Link href="/register" className="hover:text-zinc-950">Daftar Akun Baru</Link></li>
              <li><a href="#testimoni" className="hover:text-zinc-950">Kisah Founder</a></li>
              <li><a href="#faq" className="hover:text-zinc-950">Pertanyaan Umum</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider mb-3">Legal & Kontak</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-zinc-950">Ketentuan Layanan</a></li>
              <li><a href="#" className="hover:text-zinc-950">Kebijakan Privasi</a></li>
              <li><a href="#" className="hover:text-zinc-950">Hubungi Kami</a></li>
              <li><a href="#" className="hover:text-zinc-950">Status Sistem</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400 gap-4">
          <p>Dibangun untuk kemajuan ekosistem wirausaha dan inovasi digital Indonesia.</p>
          <div className="flex gap-4">
            <span className="hover:text-zinc-600 cursor-pointer">Twitter/X</span>
            <span className="hover:text-zinc-600 cursor-pointer">LinkedIn</span>
            <span className="hover:text-zinc-600 cursor-pointer">Instagram</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ───────── Main Page Component ───────── */
export default function Home() {
  return (
    <main className="min-h-screen bg-white text-zinc-950 selection:bg-zinc-200">
      <Navbar />
      <Hero />
      <MetricsBar />
      <MemberBusinessMarquee />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
}
