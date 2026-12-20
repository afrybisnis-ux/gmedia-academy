<?php
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');

$certId = trim((string)($_GET['id'] ?? ''));
if (strlen($certId) > 64) {
    $certId = substr($certId, 0, 64);
}
$result = null;
$searched = false;

if ($certId !== '') {
    $searched = true;
    $jsonPaths = [
        dirname(__DIR__, 1) . '/private/database_real.json',
        __DIR__ . '/api/data/database_real.json',
        dirname(__DIR__, 1) . '/.gmedia_real_db_v3.json',
    ];
    foreach ($jsonPaths as $jp) {
        if (!is_file($jp)) {
            continue;
        }
        $decoded = json_decode((string)@file_get_contents($jp), true);
        if (!is_array($decoded) || !is_array($decoded['users'] ?? null)) {
            continue;
        }
        foreach ($decoded['users'] as $u) {
            if (($u['role'] ?? 'member') !== 'member') {
                continue;
            }
            if (strcasecmp((string)($u['certificateId'] ?? ''), $certId) === 0 && ($u['status'] ?? 'active') === 'active') {
                $result = [
                    'name' => $u['name'] ?? '',
                    'company' => $u['company'] ?? 'GMEDIA ACADEMY',
                    'city' => $u['city'] ?? 'Indonesia',
                    'batch' => (int)($u['batch'] ?? 1),
                    'trainingTrack' => $u['trainingTrack'] ?? 'Kewirausahaan & Skalabilitas Bisnis',
                    'graduationStatus' => $u['graduationStatus'] ?? 'Lulus Bersertifikat',
                    'certificateId' => $u['certificateId'] ?? $certId,
                    'joinedAt' => $u['joinedAt'] ?? '',
                    'status' => $u['status'] ?? 'active',
                ];
                break 2;
            }
        }
    }

    if ($result === null) {
        $cfgPath = dirname(__DIR__, 1) . '/.gmedia_db_config.php';
        if (is_file($cfgPath)) {
            try {
                $cfg = require $cfgPath;
                $pdo = new PDO(
                    "mysql:host={$cfg['host']};port={$cfg['port']};dbname={$cfg['dbname']};charset=utf8mb4",
                    $cfg['user'],
                    $cfg['pass'],
                    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
                );
                $stmt = $pdo->prepare("SELECT id, name, role, status, batch, extra_json FROM users WHERE role = 'member' AND status = 'active' AND JSON_UNQUOTE(JSON_EXTRACT(extra_json, '$.certificateId')) = ? LIMIT 1");
                $stmt->execute([$certId]);
                if ($row = $stmt->fetch()) {
                    $extra = json_decode($row['extra_json'], true) ?: [];
                    $result = [
                        'name' => $row['name'],
                        'company' => $extra['company'] ?? 'GMEDIA ACADEMY',
                        'city' => $extra['city'] ?? 'Indonesia',
                        'batch' => (int)$row['batch'],
                        'trainingTrack' => $extra['trainingTrack'] ?? 'Kewirausahaan & Skalabilitas Bisnis',
                        'graduationStatus' => $extra['graduationStatus'] ?? 'Lulus Bersertifikat',
                        'certificateId' => $extra['certificateId'] ?? $certId,
                        'joinedAt' => $extra['joinedAt'] ?? '',
                        'status' => $row['status'],
                    ];
                }
            } catch (Throwable $e) {
                // Silently ignore fallback DB error to avoid leaking credentials/stack traces
            }
        }
    }
}
$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = preg_replace('/[^a-zA-Z0-9.\-:]/', '', (string)($_SERVER['HTTP_HOST'] ?? 'academy.gmedia.id'));
$verifyUrl = $scheme . '://' . $host . '/verify.php?id=' . urlencode($certId);
$qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=' . urlencode($verifyUrl);
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verifikasi Sertifikat | GMEDIA ACADEMY</title>
  <meta name="description" content="Portal verifikasi resmi keaslian sertifikat alumni dan peserta kohort GMEDIA ACADEMY.">
  <meta property="og:title" content="Verifikasi Sertifikat | GMEDIA ACADEMY">
  <meta property="og:description" content="Verifikasi keaslian sertifikat resmi anggota GMEDIA ACADEMY.">
  <meta property="og:image" content="https://academy.gmedia.id/gmedia-logo-hd.png">
  <link rel="icon" type="image/png" href="/gmedia-favicon.png">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
  <header class="bg-white border-b border-slate-200">
    <div class="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
      <a href="/" class="flex items-center gap-3">
        <img src="/gmedia-navbar-logo.png" alt="GMEDIA ACADEMY" class="h-8 w-auto" onerror="this.src='/gmedia-favicon.png'">
        <span class="font-bold text-slate-900 tracking-tight">GMEDIA ACADEMY</span>
      </a>
      <a href="/" class="text-sm font-medium text-[#02539e] hover:underline">Kembali ke Beranda</a>
    </div>
  </header>

  <main class="flex-1 max-w-2xl w-full mx-auto px-4 py-10">
    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#02539e] text-xs font-semibold uppercase tracking-wider mb-3">
        Credential Verification
      </div>
      <h1 class="text-2xl font-bold text-slate-950">Verifikasi Sertifikat Resmi</h1>
      <p class="text-sm text-slate-600 mt-1">Masukkan Nomor Sertifikat (Certificate ID) untuk memverifikasi keaslian status alumni & peserta kohort GMEDIA ACADEMY.</p>

      <form method="GET" action="/verify.php" class="mt-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          name="id"
          value="<?= htmlspecialchars($certId, ENT_QUOTES, 'UTF-8') ?>"
          placeholder="Contoh: GMA-B01-001 atau GMA-B10-012"
          class="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#02539e]"
          required
        >
        <button type="submit" class="px-5 py-2.5 bg-[#02539e] hover:bg-[#01417d] text-white text-sm font-semibold rounded-xl transition">
          Verifikasi
        </button>
      </form>

      <?php if ($searched && $result): ?>
        <div class="mt-8 border border-emerald-200 bg-emerald-50/50 rounded-xl p-6">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div class="space-y-2">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                ✓ SERTIFIKAT TERVERIFIKASI
              </span>
              <h2 class="text-xl font-bold text-slate-950 pt-1"><?= htmlspecialchars($result['name'], ENT_QUOTES, 'UTF-8') ?></h2>
              <p class="text-sm text-slate-600"><?= htmlspecialchars($result['company'], ENT_QUOTES, 'UTF-8') ?> • <?= htmlspecialchars($result['city'], ENT_QUOTES, 'UTF-8') ?></p>
              <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-3 text-sm">
                <div>
                  <dt class="text-slate-500 text-xs">Nomor Sertifikat</dt>
                  <dd class="font-mono font-semibold text-slate-900"><?= htmlspecialchars($result['certificateId'], ENT_QUOTES, 'UTF-8') ?></dd>
                </div>
                <div>
                  <dt class="text-slate-500 text-xs">Kohort</dt>
                  <dd class="font-semibold text-slate-900">Batch <?= (int)$result['batch'] ?></dd>
                </div>
                <div>
                  <dt class="text-slate-500 text-xs">Program / Track</dt>
                  <dd class="font-medium text-slate-900"><?= htmlspecialchars($result['trainingTrack'], ENT_QUOTES, 'UTF-8') ?></dd>
                </div>
                <div>
                  <dt class="text-slate-500 text-xs">Status Kelulusan</dt>
                  <dd class="font-semibold text-emerald-700"><?= htmlspecialchars($result['graduationStatus'], ENT_QUOTES, 'UTF-8') ?></dd>
                </div>
              </dl>
            </div>
            <div class="shrink-0 flex flex-col items-center bg-white p-3 rounded-xl border border-slate-200">
              <img src="<?= htmlspecialchars($qrUrl, ENT_QUOTES, 'UTF-8') ?>" alt="QR Verifikasi" class="w-28 h-28">
              <span class="text-[11px] text-slate-500 mt-1.5">Scan untuk verifikasi</span>
            </div>
          </div>
        </div>
      <?php elseif ($searched): ?>
        <div class="mt-8 border border-rose-200 bg-rose-50 rounded-xl p-5 text-sm text-rose-800">
          <strong>Sertifikat tidak ditemukan.</strong> Pastikan nomor sertifikat <span class="font-mono"><?= htmlspecialchars($certId, ENT_QUOTES, 'UTF-8') ?></span> ditulis dengan benar.
        </div>
      <?php endif; ?>
    </div>
  </main>

  <footer class="text-center text-xs text-slate-500 py-6">
    &copy; <?= date('Y') ?> GMEDIA ACADEMY. Sistem Verifikasi Kredensial Resmi.
  </footer>
</body>
</html>
