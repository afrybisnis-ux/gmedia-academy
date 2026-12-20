<?php
declare(strict_types=1);
?>
<!DOCTYPE html>
<html lang="id" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Panduan & Tutorial Member | GMEDIA ACADEMY</title>
  <meta name="description" content="Panduan lengkap penggunaan portal member GMEDIA ACADEMY: Dashboard, Profil & Sertifikat, Co-Founder Matchmaking, Direktori Bisnis, Event, dan Kemitraan.">
  <meta property="og:title" content="Panduan & Tutorial Member | GMEDIA ACADEMY">
  <meta property="og:description" content="Dokumentasi resmi langkah demi langkah untuk memaksimalkan seluruh fitur member GMEDIA ACADEMY.">
  <meta property="og:image" content="https://academy.gmedia.id/gmedia-logo-hd.png">
  <meta property="og:url" content="https://academy.gmedia.id/tutorial/">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="/gmedia-favicon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    .nav-link.active { background-color: #eff6ff; color: #02539e; font-weight: 600; border-color: #bfdbfe; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 antialiased">

  <!-- Top Navbar -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <a href="/" class="flex items-center gap-2.5">
          <img src="/gmedia-navbar-logo.png" alt="GMEDIA ACADEMY" class="h-8 w-auto" onerror="this.src='/gmedia-favicon.png'">
          <span class="font-bold text-slate-950 tracking-tight hidden sm:inline">GMEDIA ACADEMY</span>
        </a>
        <span class="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#02539e] border border-blue-100">
          Member Handbook
        </span>
      </div>

      <div class="flex-1 max-w-md">
        <div class="relative">
          <input
            id="searchInput"
            type="search"
            placeholder="Cari panduan (misal: sertifikat, event, bisnis)..."
            class="w-full pl-9 pr-4 py-2 text-sm bg-slate-100 border border-transparent focus:bg-white focus:border-[#02539e] rounded-xl focus:outline-none transition"
          >
          <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"/>
          </svg>
        </div>
      </div>

      <div class="flex items-center gap-2.5">
        <a href="/login" class="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-950 rounded-xl hover:bg-slate-100 transition">
          Masuk
        </a>
        <a href="/dashboard" class="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#02539e] hover:bg-[#01417d] rounded-xl shadow-xs transition">
          Ke Dashboard
        </a>
      </div>
    </div>
  </header>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 flex flex-col lg:flex-row gap-8">

    <!-- Left Sticky Sidebar -->
    <aside class="lg:w-72 shrink-0">
      <div class="lg:sticky lg:top-24 space-y-6">
        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div class="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-2.5">Daftar Panduan</div>
          <nav id="tocNav" class="space-y-1 text-sm">
            <a href="#quickstart" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">0. Quick Start (4 Langkah)</a>
            <a href="#akses-dashboard" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">1. Akses Akun & Dashboard</a>
            <a href="#profil-sertifikat" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">2. Profil, E-Ticket & Sertifikat</a>
            <a href="#network-collab" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">3. Network & Co-Founder</a>
            <a href="#direktori-bisnis" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">4. Direktori & Daftar Bisnis</a>
            <a href="#event-kopdar" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">5. Event & Inisiatif Kopdar</a>
            <a href="#kemitraan" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">6. Program Kemitraan</a>
            <a href="#faq" class="nav-link block px-3 py-2 rounded-xl border border-transparent text-slate-600 hover:bg-slate-50">7. FAQ & Bantuan</a>
          </nav>
        </div>

        <div class="bg-gradient-to-br from-[#02539e] to-[#01386b] text-white rounded-2xl p-5 shadow-sm">
          <div class="text-xs font-semibold uppercase tracking-wider text-blue-200">Verifikasi Kredensial</div>
          <h3 class="font-bold text-base mt-1">Cek Sertifikat Resmi</h3>
          <p class="text-xs text-blue-100 mt-1.5 leading-relaxed">
            Bagikan link verifikasi sertifikat kohort Anda ke klien, partner, atau LinkedIn.
          </p>
          <a href="/verify/" class="mt-4 inline-flex items-center justify-center w-full py-2 px-3 bg-white text-[#02539e] font-semibold text-xs rounded-xl hover:bg-blue-50 transition">
            Buka Portal Verifikasi →
          </a>
        </div>
      </div>
    </aside>

    <!-- Main Documentation Content -->
    <main class="flex-1 min-w-0 space-y-8">

      <!-- Hero -->
      <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#02539e] text-xs font-semibold mb-3">
          Dokumentasi Resmi Member • Batch 1 – 10
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          Panduan Lengkap Member GMEDIA ACADEMY
        </h1>
        <p class="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed max-w-2xl">
          Pelajari cara memaksimalkan seluruh fitur portal member—mulai dari melengkapi profil kohort, memverifikasi sertifikat, mencari co-founder, mendaftarkan bisnis, hingga mengikuti agenda komunitas.
        </p>
      </section>

      <!-- 0. Quick Start -->
      <section id="quickstart" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="quick start mulai daftar login onboarding">
        <div class="flex items-center justify-between gap-4 mb-5">
          <div>
            <span class="text-xs font-bold text-[#02539e] uppercase tracking-wider">Langkah Awal</span>
            <h2 class="text-xl font-bold text-slate-950 mt-0.5">Quick Start: 4 Langkah Pertama Member Baru</h2>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="w-7 h-7 rounded-lg bg-[#02539e] text-white text-xs font-bold flex items-center justify-center mb-2.5">1</div>
            <h3 class="font-bold text-sm text-slate-950">Masuk ke Akun Anda</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Login di <a href="/login" class="text-[#02539e] font-medium hover:underline">/login</a> menggunakan email terdaftar atau daftar baru di <a href="/register" class="text-[#02539e] font-medium hover:underline">/register</a>.</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="w-7 h-7 rounded-lg bg-[#02539e] text-white text-xs font-bold flex items-center justify-center mb-2.5">2</div>
            <h3 class="font-bold text-sm text-slate-950">Lengkapi Profil & Cek Batch</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Buka <a href="/akun" class="text-[#02539e] font-medium hover:underline">/akun</a> untuk memastikan nama, perusahaan, kota, dan ID Sertifikat Anda sudah tepat.</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="w-7 h-7 rounded-lg bg-[#02539e] text-white text-xs font-bold flex items-center justify-center mb-2.5">3</div>
            <h3 class="font-bold text-sm text-slate-950">Daftarkan Bisnis Anda</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Submit profil usaha/startup Anda di <a href="/business" class="text-[#02539e] font-medium hover:underline">/business</a> agar tampil di direktori ekosistem.</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div class="w-7 h-7 rounded-lg bg-[#02539e] text-white text-xs font-bold flex items-center justify-center mb-2.5">4</div>
            <h3 class="font-bold text-sm text-slate-950">Mulai Networking & Event</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">Jelajahi <a href="/network" class="text-[#02539e] font-medium hover:underline">/network</a> untuk kolaborasi co-founder dan cek jadwal kopdar di <a href="/event" class="text-[#02539e] font-medium hover:underline">/event</a>.</p>
          </div>
        </div>
      </section>

      <!-- 1. Akses Akun & Dashboard -->
      <section id="akses-dashboard" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="dashboard login register ctrl k shortcut pwa aplikasi">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 class="text-xl font-bold text-slate-950">1. Akses Akun, Dashboard & Navigasi Cepat</h2>
          <a href="/dashboard" class="text-xs font-semibold text-[#02539e] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">Buka /dashboard →</a>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          Setelah login, Anda diarahkan ke <strong>Dashboard Member</strong> sebagai pusat kendali seluruh modul GMEDIA ACADEMY.
        </p>
        <ol class="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
          <li><strong>Akses Modul Utama:</strong> Dari Dashboard Anda bisa langsung membuka menu <em>Kohort Pelatihan</em>, <em>Alat Bisnis / Kalkulator</em>, <em>Dokumen Legal</em>, <em>Event</em>, <em>Bisnis</em>, <em>Network</em>, dan <em>Sertifikat</em>.</li>
          <li><strong>Pencarian Cepat (<kbd class="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-xs font-mono">Ctrl + K</kbd> / <kbd class="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-xs font-mono">⌘ + K</kbd>):</strong> Tekan shortcut ini di halaman mana saja untuk melompat cepat ke halaman atau fitur tanpa klik menu satu per satu.</li>
          <li><strong>Pasang di Layar Utama HP (PWA):</strong> Klik banner <em>"Pasang Aplikasi GMEDIA"</em> jika ingin mengakses portal layaknya aplikasi mobile native.</li>
        </ol>
      </section>

      <!-- 2. Profil, E-Ticket & Sertifikat -->
      <section id="profil-sertifikat" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="akun profil sertifikat verify qr e-ticket referral teman se-batch">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 class="text-xl font-bold text-slate-950">2. Profil Akun, E-Ticket & Verifikasi Sertifikat</h2>
          <a href="/akun" class="text-xs font-semibold text-[#02539e] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">Buka /akun →</a>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          Halaman <strong>Akun Saya</strong> menyimpan identitas kohort dan kredensial resmi Anda di ekosistem GMEDIA ACADEMY.
        </p>
        <div class="mt-4 space-y-3 text-sm text-slate-700">
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong>Kartu Ringkasan Kohort:</strong> Menampilkan <em>Angkatan Pelatihan (Batch 1–10)</em>, <em>Nilai Proyek Batch</em>, <em>ID Sertifikat</em>, dan <em>Periode Kohort</em>.
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong>Tab Fitur Akun:</strong> Gunakan tab <strong>Tiket</strong> untuk akses E-Ticket acara, <strong>Referral</strong> untuk mengundang rekan bisnis, <strong>Kelola Bisnis</strong>, serta <strong>Teman Se-Batch</strong> untuk terhubung dengan rekan satu angkatan.
          </div>
          <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <strong>Verifikasi Sertifikat Publik:</strong> Salin <em>ID Sertifikat</em> Anda lalu masukkan di <a href="/verify/" class="text-emerald-800 font-semibold underline">/verify/</a>. Anda akan mendapatkan kartu verifikasi resmi + QR Code yang bisa disematkan di CV atau LinkedIn.
          </div>
        </div>
      </section>

      <!-- 3. Network & Co-Founder Matchmaking -->
      <section id="network-collab" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="network founder co-founder kolaborasi matchmaking equity deck">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 class="text-xl font-bold text-slate-950">3. Direktori Network & Co-Founder Matchmaking</h2>
          <a href="/network" class="text-xs font-semibold text-[#02539e] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">Buka /network →</a>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          Temukan rekan founder, profesional, dan mentor terverifikasi dari Batch 1 hingga Batch 10.
        </p>
        <ol class="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
          <li><strong>Cari & Filter Member:</strong> Gunakan filter kategori industri, kota, atau Batch untuk menemukan profil yang relevan.</li>
          <li><strong>Kirim Ajakan Kolaborasi:</strong> Klik profil member tujuan lalu isi formulir pengajuan kolaborasi:
            <ul class="list-disc list-inside ml-5 mt-1.5 space-y-1 text-slate-600">
              <li><strong>Ringkasan Ide:</strong> Jelaskan konteks masalah & solusi (minimal 30 karakter).</li>
              <li><strong>Peran yang Ditawarkan:</strong> Pilih <em>CTO / Tech Co-Founder</em>, <em>Head of Product / Ops</em>, <em>Business & Sales Co-Founder</em>, <em>Design & Growth Lead</em>, atau <em>Advisory Partner / Mentor</em>.</li>
              <li><strong>Komitmen & Ekuitas:</strong> Tentukan ekspektasi waktu (<em>Full-time</em>, <em>Part-time</em>, atau <em>Advisor</em>), skema ekuitas, serta tautan Pitch Deck jika ada.</li>
            </ul>
          </li>
        </ol>
      </section>

      <!-- 4. Direktori & Daftar Bisnis -->
      <section id="direktori-bisnis" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="bisnis business direktori pt cv startup produk">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 class="text-xl font-bold text-slate-950">4. Direktori Bisnis & Pendaftaran Usaha</h2>
          <a href="/business" class="text-xs font-semibold text-[#02539e] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">Buka /business →</a>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          Etalase resmi bisnis anggota komunitas yang menampilkan sektor industri, domisili operasional, status badan hukum (PT/CV), dan website aktif.
        </p>
        <ol class="mt-4 space-y-2 text-sm text-slate-700 list-decimal list-inside">
          <li><strong>Eksplorasi Ekosistem:</strong> Klik <strong>Detail Bisnis →</strong> pada kartu usaha untuk melihat informasi founder, sektor, dan peluang B2B.</li>
          <li><strong>Daftarkan Bisnis Anda:</strong> Klik tombol <strong>Daftarkan Bisnis ke Database Real</strong>, lengkapi nama startup/perusahaan, kategori, stage, dan deskripsi singkat. Pengajuan Anda akan ditinjau oleh Admin Kurator sebelum tayang.</li>
        </ol>
      </section>

      <!-- 5. Event & Inisiatif Kopdar -->
      <section id="event-kopdar" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="event meetup kopdar webinar kota tiket checkin">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 class="text-xl font-bold text-slate-950">5. Agenda Event, Check-in & Inisiatif Kopdar</h2>
          <a href="/event" class="text-xs font-semibold text-[#02539e] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">Buka /event →</a>
        </div>
        <ol class="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
          <li><strong>Filter Berdasarkan Kota:</strong> Pilih agenda di <em>Surabaya, Jakarta, Yogyakarta, Bandung, Malang</em>, atau <em>Online Webinar</em>.</li>
          <li><strong>Check-in Saat Hari-H:</strong> Tunjukkan Email terdaftar / ID Tiket / ID Sertifikat Anda kepada panitia di meja registrasi agar kehadiran Anda tercatat di sistem.</li>
          <li><strong>Ajukan Ide Kopdar:</strong> Punya inisiatif pertemuan regional? Gunakan tombol <strong>Formulir Inisiatif Event Komunitas</strong> di halaman Event untuk mengusulkan acara baru.</li>
        </ol>
      </section>

      <!-- 6. Program Kemitraan -->
      <section id="kemitraan" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="kemitraan sponsor venue media partner mentor speaker">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 class="text-xl font-bold text-slate-950">6. Program Kemitraan & Kolaborasi Eksternal</h2>
          <a href="/kemitraan" class="text-xs font-semibold text-[#02539e] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">Buka /kemitraan →</a>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          Jika perusahaan atau komunitas Anda ingin berkolaborasi dengan GMEDIA ACADEMY, pilih jenis kemitraan di halaman Kemitraan:
          <strong>Sponsorship</strong>, <strong>Venue Kafe</strong>, <strong>Media & Partner</strong>, atau <strong>Mentor & Speaker</strong>, lalu kirim data PIC & WhatsApp aktif Anda.
        </p>
      </section>

      <!-- 7. FAQ -->
      <section id="faq" class="guide-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs" data-keywords="faq bantuan tanya jawab sertifikat lupa password">
        <h2 class="text-xl font-bold text-slate-950 mb-4">7. Pertanyaan Umum (FAQ)</h2>
        <div class="space-y-3">
          <details class="group border border-slate-200 rounded-xl p-4">
            <summary class="font-semibold text-sm text-slate-900 cursor-pointer flex items-center justify-between">
              Mengapa data email & WhatsApp member lain tidak muncul saat saya belum login?
              <span class="text-slate-400 group-open:rotate-180 transition">▾</span>
            </summary>
            <p class="text-xs text-slate-600 mt-2 leading-relaxed">
              Demi menjaga privasi member, sistem keamanan GMEDIA ACADEMY menyembunyikan kontak pribadi dari pengunjung publik (Guest). Informasi lengkap hanya tersedia sesuai hak akses setelah login.
            </p>
          </details>
          <details class="group border border-slate-200 rounded-xl p-4">
            <summary class="font-semibold text-sm text-slate-900 cursor-pointer flex items-center justify-between">
              Bagaimana jika ID Sertifikat saya belum muncul atau salah ketik?
              <span class="text-slate-400 group-open:rotate-180 transition">▾</span>
            </summary>
            <p class="text-xs text-slate-600 mt-2 leading-relaxed">
              Hubungi Admin Kurator Batch Anda agar ID Sertifikat diperbarui di database. Setelah diperbarui, status kelulusan Anda akan langsung muncul di halaman <a href="/verify/" class="text-[#02539e] underline">/verify/</a>.
            </p>
          </details>
          <details class="group border border-slate-200 rounded-xl p-4">
            <summary class="font-semibold text-sm text-slate-900 cursor-pointer flex items-center justify-between">
              Apakah saya bisa mengganti profil usaha atau kota domisili sendiri?
              <span class="text-slate-400 group-open:rotate-180 transition">▾</span>
            </summary>
            <p class="text-xs text-slate-600 mt-2 leading-relaxed">
              Ya, masuk ke <a href="/akun" class="text-[#02539e] underline">/akun</a> untuk memperbarui nama, perusahaan, kota, kategori bisnis, dan nomor WhatsApp Anda kapan saja.
            </p>
          </details>
        </div>
      </section>

    </main>
  </div>

  <footer class="border-t border-slate-200 bg-white mt-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
      <span>&copy; <?= date('Y') ?> GMEDIA ACADEMY • Dokumentasi Resmi Member</span>
      <div class="flex items-center gap-4">
        <a href="/verify/" class="hover:text-[#02539e]">Verifikasi Sertifikat</a>
        <a href="/event" class="hover:text-[#02539e]">Event</a>
        <a href="/kemitraan" class="hover:text-[#02539e]">Kemitraan</a>
      </div>
    </div>
  </footer>

  <script>
    // Live search filter
    const searchInput = document.getElementById('searchInput');
    const cards = Array.from(document.querySelectorAll('.guide-card'));
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      cards.forEach(card => {
        const text = (card.innerText + ' ' + (card.dataset.keywords || '')).toLowerCase();
        card.style.display = (!q || text.includes(q)) ? '' : 'none';
      });
    });

    // Active TOC highlight on scroll
    const links = Array.from(document.querySelectorAll('#tocNav a'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px' });
    cards.forEach(c => observer.observe(c));
  </script>
</body>
</html>
