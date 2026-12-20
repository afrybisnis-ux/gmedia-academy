<?php
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Check-in Event Panitia | GMEDIA ACADEMY</title>
  <link rel="icon" type="image/png" href="/gmedia-favicon.png">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen">
  <header class="bg-white border-b border-slate-200">
    <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <img src="/gmedia-navbar-logo.png" alt="GMEDIA ACADEMY" class="h-8 w-auto" onerror="this.src='/gmedia-favicon.png'">
        <span class="font-bold text-slate-900">Portal Check-in Event</span>
      </div>
      <div class="flex items-center gap-4 text-sm">
        <a href="/admin" class="text-slate-600 hover:text-slate-900">Panel Admin</a>
        <a href="/event" class="text-[#02539e] font-medium hover:underline">Daftar Event</a>
      </div>
    </div>
  </header>

  <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
    <div id="authGate" class="hidden bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-900">
      Halaman ini khusus untuk <strong>Admin / Super Admin</strong> yang sudah login. Silakan <a href="/login" class="underline font-semibold">masuk terlebih dahulu</a> lalu muat ulang halaman ini.
    </div>

    <div id="checkinApp" class="hidden space-y-6">
      <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h1 class="text-xl font-bold text-slate-950">Check-in Peserta Event / E-Ticket</h1>
        <p class="text-sm text-slate-600 mt-1">Catat kehadiran peserta secara real-time ke database GMEDIA ACADEMY.</p>
        <form id="checkinForm" class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input id="eventCode" type="text" placeholder="Kode Event (misal: GMA-EVT-01)" value="GMA-EVT-2026" class="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm" required>
          <input id="attendeeId" type="text" placeholder="Email / ID Tiket / Certificate ID" class="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm" required>
          <input id="attendeeName" type="text" placeholder="Nama Peserta (opsional jika terdaftar)" class="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm">
          <button type="submit" class="sm:col-span-3 py-2.5 bg-[#02539e] hover:bg-[#01417d] text-white font-semibold rounded-xl text-sm transition">
            Catat Kehadiran (Check-in)
          </button>
        </form>
        <div id="statusMsg" class="mt-3 text-sm hidden"></div>
      </section>

      <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-bold text-slate-950">Riwayat Check-in Terbaru</h2>
          <button id="exportCsvBtn" class="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50">
            Export CSV
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th class="py-2 pr-4">Waktu</th>
                <th class="py-2 pr-4">Event</th>
                <th class="py-2 pr-4">Peserta</th>
                <th class="py-2 pr-4">Identitas / Tiket</th>
                <th class="py-2">Petugas</th>
              </tr>
            </thead>
            <tbody id="checkinRows" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </section>
    </div>
  </main>

  <script>
    let latestRows = [];
    function escapeHtml(val) {
      return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    function csvCell(val) {
      let s = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    async function init() {
      try {
        const res = await fetch('/api/index.php', { credentials: 'same-origin' });
        const json = await res.json();
        const role = json?.user?.role;
        if (role !== 'admin' && role !== 'super_admin') {
          document.getElementById('authGate').classList.remove('hidden');
          return;
        }
        document.getElementById('checkinApp').classList.remove('hidden');
        await loadCheckins();
      } catch {
        document.getElementById('authGate').classList.remove('hidden');
      }
    }

    async function loadCheckins() {
      const res = await fetch('/api/index.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list_checkins' })
      });
      const json = await res.json();
      latestRows = json.checkins || [];
      const tbody = document.getElementById('checkinRows');
      tbody.innerHTML = latestRows.map(r => `
        <tr>
          <td class="py-2.5 pr-4 font-mono text-xs text-slate-600">${escapeHtml(r.checked_in_at)}</td>
          <td class="py-2.5 pr-4 font-semibold">${escapeHtml(r.event_code)}</td>
          <td class="py-2.5 pr-4">${escapeHtml(r.attendee_name)}</td>
          <td class="py-2.5 pr-4 font-mono text-xs">${escapeHtml(r.attendee_identifier)}</td>
          <td class="py-2.5 text-xs text-slate-500">${escapeHtml(r.checked_by)}</td>
        </tr>
      `).join('') || '<tr><td colspan="5" class="py-4 text-center text-slate-400">Belum ada data check-in.</td></tr>';
    }

    document.getElementById('checkinForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById('statusMsg');
      msgEl.className = 'mt-3 text-sm text-slate-600';
      msgEl.textContent = 'Memproses...';
      msgEl.classList.remove('hidden');

      const res = await fetch('/api/index.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'checkin_event',
          eventCode: document.getElementById('eventCode').value,
          attendeeIdentifier: document.getElementById('attendeeId').value,
          attendeeName: document.getElementById('attendeeName').value
        })
      });
      const json = await res.json();
      if (json.status === 'ok') {
        msgEl.className = 'mt-3 text-sm text-emerald-700 font-medium';
        msgEl.textContent = json.message || 'Check-in berhasil dicatat.';
        document.getElementById('attendeeId').value = '';
        document.getElementById('attendeeName').value = '';
        await loadCheckins();
      } else {
        msgEl.className = 'mt-3 text-sm text-rose-700 font-medium';
        msgEl.textContent = json.message || 'Gagal mencatat check-in.';
      }
    });

    document.getElementById('exportCsvBtn').addEventListener('click', () => {
      const header = 'Waktu,Event,Nama,Identitas,Petugas\n';
      const body = latestRows.map(r => [r.checked_in_at, r.event_code, r.attendee_name, r.attendee_identifier, r.checked_by].map(csvCell).join(',')).join('\n');
      const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gmedia-event-checkins.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    init();
  </script>
</body>
</html>
