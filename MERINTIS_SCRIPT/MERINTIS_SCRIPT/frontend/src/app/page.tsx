"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MemberBusinessMarquee from "@/components/MemberBusinessMarquee";
import {
  Users,
  Building2,
  GraduationCap,
  Handshake,
  ArrowRight,
  Search,
  CheckCircle2,
  Briefcase,
  ChevronRight,
  Menu,
  X,
  MessageSquare,
  Target,
  ArrowUpRight,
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
    { label: "Direktori Bisnis", href: "#direktori" },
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
            Komunitas Pengusaha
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
            <span>Daftar Anggota</span>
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
              <span>Daftar Anggota</span>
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
  const sampleMembers = [
    {
      initials: "AP",
      bg: "bg-zinc-900",
      name: "Arif Pratama",
      subtitle: "Owner KargoCepat • Logistik & Distribusi",
      offers: "Jasa pengiriman kargo B2B jalur Jawa–Bali dengan armada harian.",
      needs: "Mencari pemilik usaha manufaktur & FMCG untuk kontrak distribusi rutin.",
      tags: ["Logistik B2B", "Surabaya", "PT Resmi"],
      status: "Terbuka Kerja Sama",
    },
    {
      initials: "NS",
      bg: "bg-zinc-800",
      name: "Nadia Salsabila",
      subtitle: "Direktur Medika Mandiri • Layanan Kesehatan",
      offers: "Layanan medical check-up karyawan perusahaan dan kemitraan klinik.",
      needs: "Mencari supplier alat kesehatan serta vendor sistem administrasi klinik.",
      tags: ["Kesehatan", "Jakarta Selatan", "Cari Supplier"],
      status: "Peserta Batch Pelatihan",
    },
    {
      initials: "HS",
      bg: "bg-zinc-700",
      name: "Hendra Saputra",
      subtitle: "Pemilik KemasNusa • Manufaktur Kemasan",
      offers: "Produksi kemasan makanan & karton custom mulai minimum order UMKM.",
      needs: "Mencari brand F&B dan distributor bahan baku kertas lokal.",
      tags: ["Manufaktur", "Bandung", "Vendor B2B"],
      status: "Siap Kirim Sampel",
    },
  ];

  return (
    <section className="relative pt-32 pb-20 md:pt-36 md:pb-28 overflow-hidden bg-white border-b border-zinc-200 bg-subtle-grid">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          {/* Eyebrow */}
          <div className="badge-clean mb-6 inline-flex">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-zinc-700">Komunitas Pengusaha &amp; Pelatihan B2B</span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.5} />
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 leading-[1.15] mb-6">
            Temukan Mitra Bisnis yang Tepat. <br className="hidden sm:inline" />
            <span className="text-zinc-500">Tumbuh Bersama Pengusaha Lain.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-zinc-600 leading-relaxed mb-10 max-w-2xl mx-auto">
            Ruang temu pemilik usaha di Indonesia untuk belajar dalam pelatihan praktis,
            saling memperkenalkan produk dan jasa, serta membuka kerja sama B2B langsung antar bisnis.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-16">
            <Link href="/register" className="btn-primary w-full sm:w-auto text-base !py-3.5 !px-6">
              <span>Gabung Komunitas Pengusaha</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
            <a href="#direktori" className="btn-secondary w-full sm:w-auto text-base !py-3.5 !px-6">
              <Search className="w-4 h-4 text-zinc-600" strokeWidth={1.5} />
              <span>Lihat Contoh Anggota</span>
            </a>
          </div>
        </div>

        {/* Interactive Showcase Card */}
        <div id="direktori" className="max-w-5xl mx-auto bg-white border border-zinc-200 rounded-2xl shadow-xl shadow-zinc-200/50 p-4 sm:p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-5 border-b border-zinc-100 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Users className="w-4 h-4 text-zinc-900" strokeWidth={1.5} />
                <span>Contoh Profil Anggota &amp; Peluang B2B</span>
              </div>
              <p className="text-sm font-medium text-zinc-900 mt-1">
                Pemilik Usaha yang Membuka Kerja Sama Supplier, Distributor &amp; Klien B2B
              </p>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Cari sektor: Logistik, Kemasan..."
                  className="w-full text-xs bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                  readOnly
                  value="Supplier, Vendor & Distribusi"
                />
              </div>
              <Link
                href="/network"
                className="text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-medium whitespace-nowrap border border-zinc-200 transition-colors"
              >
                Buka Jejaring
              </Link>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
            {sampleMembers.map((item) => (
              <div
                key={item.name}
                className="p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full ${item.bg} text-white font-semibold flex items-center justify-center text-sm shrink-0`}
                      >
                        {item.initials}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-950 flex items-center gap-1.5">
                          {item.name}
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
                        </h4>
                        <p className="text-xs text-zinc-500">{item.subtitle}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <p className="text-xs text-zinc-700 leading-relaxed">
                      <span className="font-semibold text-zinc-900">Menawarkan:</span> {item.offers}
                    </p>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      <span className="font-semibold text-zinc-900">Mencari:</span> {item.needs}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-200/80 text-zinc-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-zinc-200/60 flex items-center justify-between text-xs font-medium">
                  <span className="text-emerald-700 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {item.status}
                  </span>
                  <Link href="/network" className="text-zinc-900 flex items-center gap-1 hover:underline">
                    Ajak Kerja Sama <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Core Features ───────── */
function Features() {
  const features = [
    {
      icon: Users,
      eyebrow: "Matchmaking Pengusaha B2B",
      title: "Temukan Supplier, Vendor, dan Mitra Proyek Lebih Cepat",
      desc: "Saring sesama pemilik usaha berdasarkan sektor bisnis, skala perusahaan, dan tujuan kolaborasi agar perkenalan langsung mengarah pada peluang nyata.",
      points: [
        "Filter sektor usaha, skala UMKM hingga PT/CV, dan kebutuhan kerja sama",
        "Ringkasan jelas apa yang ditawarkan dan apa yang sedang dicari tiap bisnis",
        "Kontak WhatsApp terbuka setelah kedua pihak menyetujui ajakan kerja sama",
      ],
    },
    {
      icon: Building2,
      eyebrow: "Direktori Bisnis Anggota",
      title: "Etalase Usaha Terkurasi untuk Eksposur Antar Bisnis",
      desc: "Tampilkan profil perusahaan, legalitas usaha, dan produk atau jasa unggulan Anda agar mudah ditemukan oleh peserta pelatihan dan anggota lintas kota.",
      points: [
        "Pencarian usaha berdasarkan kategori, kota operasional, dan legalitas",
        "Menampilkan penawaran dan kebutuhan B2B langsung di kartu bisnis",
        "Terhubung langsung ke pengajuan kerja sama dari halaman direktori",
      ],
    },
    {
      icon: GraduationCap,
      eyebrow: "Pelatihan & Business Matching",
      title: "Belajar Praktis Sekaligus Bertemu Calon Mitra di Satu Agenda",
      desc: "Ikuti kelas operasional, workshop manajemen bisnis, dan sesi business matching agar setiap pelatihan menghasilkan koneksi usaha yang berkelanjutan.",
      points: [
        "Agenda pelatihan offline per kota dan sesi online yang mudah diikuti",
        "Sesi temu bisnis terarah antar peserta dalam satu batch pelatihan",
        "Pendaftaran RSVP langsung dari portal anggota",
      ],
    },
    {
      icon: Handshake,
      eyebrow: "Kemitraan Komunitas",
      title: "Perluas Jangkauan Brand Bersama Jaringan Pengusaha",
      desc: "Buka kerja sama resmi sebagai sponsor kegiatan, mitra lokasi pelatihan, partner media, atau praktisi pembicara untuk berbagi pengalaman bisnis.",
      points: [
        "Alur pengajuan kemitraan terstruktur untuk 4 kategori mitra",
        "Peluang kolaborasi lintas kota bersama pengurus komunitas",
        "Tindak lanjut langsung oleh tim kemitraan MERINTIS",
      ],
    },
  ];

  return (
    <section id="fitur" className="py-20 md:py-28 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            Dirancang untuk Pemilik Usaha yang Ingin Saling Terhubung.
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
            Setiap fitur di MERINTIS membantu anggota memperkenalkan bisnisnya dengan jelas,
            mengikuti pelatihan yang relevan, dan menindaklanjuti peluang B2B secara teratur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="clean-card p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="icon-box">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <span className="text-xs font-semibold text-zinc-500">
                      {f.eyebrow}
                    </span>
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

/* ───────── How It Works ───────── */
function HowItWorks() {
  const steps = [
    {
      num: "01",
      icon: Briefcase,
      title: "Lengkapi Profil Usaha & Kebutuhan B2B",
      desc: "Cantumkan bidang bisnis, kota operasional, produk atau jasa yang Anda tawarkan, serta jenis mitra yang sedang Anda cari.",
    },
    {
      num: "02",
      icon: MessageSquare,
      title: "Ikuti Pelatihan & Jelajahi Direktori",
      desc: "Kenali sesama peserta pelatihan, saring pengusaha sesuai sektor dan kebutuhan, lalu kirim ajakan kerja sama secara terstruktur.",
    },
    {
      num: "03",
      icon: Target,
      title: "Lanjutkan Diskusi Kerja Sama di WhatsApp",
      desc: "Setelah ajakan diterima oleh calon mitra, kontak WhatsApp terbuka agar Anda bisa langsung membahas penawaran, sampel, atau jadwal pertemuan.",
    },
  ];

  return (
    <section id="cara-kerja" className="py-20 md:py-28 bg-zinc-50 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            Tiga Langkah Mulai Berjejaring di MERINTIS
          </h2>
          <p className="text-base text-zinc-600">
            Alur yang ringkas agar pemilik usaha bisa langsung menemukan mitra yang relevan.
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

/* ───────── Member Stories ───────── */
function Testimonials() {
  const stories = [
    {
      quote:
        "Dari satu sesi pelatihan dan direktori MERINTIS, usaha kargo kami langsung terhubung dengan dua pemilik pabrik di Jawa Timur yang butuh pengiriman rutin mingguan.",
      name: "Rian Hendrawan",
      role: "Pemilik Usaha",
      company: "KargoKita Logistik",
      location: "Surabaya",
    },
    {
      quote:
        "Informasi penawaran dan kebutuhan di tiap profil usaha sangat membantu. Sebelum bertemu di workshop, kami sudah tahu vendor mana yang cocok untuk diajak bicara.",
      name: "Fadhil Ramadhan",
      role: "Direktur Operasional",
      company: "KlinikDesk Kesehatan",
      location: "Jakarta",
    },
    {
      quote:
        "Usaha kemasan kami mendapat beberapa klien F&B baru dari sesama peserta pelatihan. Proses perkenalannya jauh lebih jelas karena masing-masing sudah menulis kebutuhannya.",
      name: "Siska Wijaya",
      role: "Owner",
      company: "KemasNusa Packaging",
      location: "Bandung",
    },
  ];

  return (
    <section id="testimoni" className="py-20 md:py-28 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 mb-4">
            Cerita Kolaborasi dari Anggota Komunitas.
          </h2>
          <p className="text-base text-zinc-600">
            Pengalaman para pemilik usaha yang mempertemukan bisnisnya melalui pelatihan dan direktori MERINTIS.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stories.map((s) => (
            <div key={s.name} className="clean-card p-6 flex flex-col justify-between">
              <p className="text-sm text-zinc-700 leading-relaxed mb-6 italic">
                &ldquo;{s.quote}&rdquo;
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
      q: "Siapa saja yang boleh bergabung di komunitas MERINTIS?",
      a: "Pemilik UMKM, direktur atau owner PT/CV, supplier, produsen, distributor, penyedia jasa B2B, serta peserta pelatihan bisnis yang ingin memperluas jaringan kerja sama.",
    },
    {
      q: "Bagaimana cara kerja matchmaking bisnis di MERINTIS?",
      a: "Anda bisa menyaring profil pengusaha berdasarkan sektor usaha, skala bisnis, dan tujuan kolaborasi, lalu mengirim ajakan kerja sama. Nomor WhatsApp mitra baru terbuka setelah ajakan Anda disetujui.",
    },
    {
      q: "Apakah nomor WhatsApp dan kontak usaha saya langsung tampil ke publik?",
      a: "Tidak. Informasi kontak pribadi dijaga privasinya dan hanya dibagikan kepada sesama anggota setelah Anda menyetujui permintaan kerja sama di Kotak Ajakan.",
    },
    {
      q: "Bagaimana cara mengikuti pelatihan atau sesi business matching?",
      a: "Setelah masuk ke portal anggota, buka menu Pelatihan & Event untuk melihat jadwal kelas, workshop, dan sesi temu bisnis di kota Anda atau secara online, lalu klik RSVP.",
    },
  ];

  return (
    <section id="faq" className="py-20 bg-zinc-50 border-b border-zinc-200">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-950">
            Pertanyaan yang Sering Diajukan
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
              Siap Memperluas Jaringan Bisnis Anda Hari Ini?
            </h2>
            <p className="text-zinc-400 text-base sm:text-lg mb-8 leading-relaxed">
              Daftarkan profil usaha Anda, ikuti pelatihan bisnis terdekat, dan mulai bangun kerja sama B2B dengan pengusaha di berbagai sektor.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/register"
                className="bg-white text-zinc-950 hover:bg-zinc-100 font-semibold px-6 py-3.5 rounded-lg text-sm flex items-center gap-2 w-full sm:w-auto justify-center transition-colors"
              >
                <span>Daftar Anggota Pengusaha</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
              <Link
                href="/login"
                className="bg-zinc-900 text-white border border-zinc-800 hover:bg-zinc-800 font-medium px-6 py-3.5 rounded-lg text-sm w-full sm:w-auto transition-colors text-center"
              >
                Masuk ke Portal Anggota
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
              Komunitas pengusaha dan jaringan kolaborasi B2B bagi pemilik usaha, peserta pelatihan bisnis, dan mitra industri di Indonesia.
            </p>
            <div className="text-xs text-zinc-400">
              © {new Date().getFullYear()} MERINTIS Indonesia. Hak cipta dilindungi undang-undang.
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider mb-3">Menu Utama</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-zinc-950">Portal Anggota</Link></li>
              <li><Link href="/business" className="hover:text-zinc-950">Direktori Bisnis</Link></li>
              <li><Link href="/network" className="hover:text-zinc-950">Jejaring Pengusaha</Link></li>
              <li><Link href="/event" className="hover:text-zinc-950">Pelatihan &amp; Event</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider mb-3">Akses Cepat</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/login" className="hover:text-zinc-950">Masuk Akun</Link></li>
              <li><Link href="/register" className="hover:text-zinc-950">Daftar Anggota Baru</Link></li>
              <li><Link href="/kemitraan" className="hover:text-zinc-950">Ajukan Kemitraan</Link></li>
              <li><a href="#faq" className="hover:text-zinc-950">Pertanyaan Umum</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider mb-3">Pengelolaan</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/admin" className="hover:text-zinc-950">Admin Panel</Link></li>
              <li><Link href="/super-admin" className="hover:text-zinc-950">Super Admin</Link></li>
              <li><a href="#fitur" className="hover:text-zinc-950">Fitur Komunitas</a></li>
              <li><a href="#testimoni" className="hover:text-zinc-950">Cerita Anggota</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400 gap-4">
          <p>Dibangun untuk memperkuat kolaborasi antar pengusaha dan pelatihan bisnis Indonesia.</p>
          <div className="flex gap-4">
            <span className="hover:text-zinc-600 cursor-pointer">LinkedIn</span>
            <span className="hover:text-zinc-600 cursor-pointer">Instagram</span>
            <span className="hover:text-zinc-600 cursor-pointer">YouTube</span>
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
      <Features />
      <MemberBusinessMarquee />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
}
