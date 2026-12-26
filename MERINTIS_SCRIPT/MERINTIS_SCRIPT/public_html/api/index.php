<?php
declare(strict_types=1);

/**
 * GMEDIA ACADEMY — Real-Live Persistent Backend API (v3 Hardened)
 * - Strictly separates roles: super_admin, admin, member, guest
 * - Enforces server-side PHP session authentication & role-based access control (RBAC)
 * - Stores real database in:
 *   1) /public_html/api/data/database_real.json (in-project storage, protected by .htaccess)
 *   2) /home/academygmedia/.gmedia_real_db_v3.json (persistent mirror across deployments)
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');

$allowedOrigins = [
    'https://academy.gmedia.id',
    'https://www.academy.gmedia.id',
    'https://fotomo.web.id',
    'https://www.fotomo.web.id',
    'http://localhost:3000',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept');
    header('Vary: Origin');
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['SERVER_PORT'] ?? '') === '443')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

session_name('GMEDIA_SESS');
session_set_cookie_params([
    'lifetime' => 86400 * 7,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Lax',
]);
if (session_status() !== PHP_SESSION_ACTIVE) {
    @session_start();
}

function get_local_db_path(): string {
    $privateDir = dirname(__DIR__, 2) . '/private';
    if (is_dir($privateDir) && is_writable($privateDir)) {
        return $privateDir . '/database_real.json';
    }
    $dataDir = __DIR__ . '/data';
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0755, true);
    }
    return $dataDir . '/database_real.json';
}

function get_mirror_db_path(): string {
    $homeDir = dirname(__DIR__, 2);
    if (is_dir($homeDir) && is_writable($homeDir)) {
        return $homeDir . '/.gmedia_real_db_v3.json';
    }
    return sys_get_temp_dir() . '/gmedia_real_db_v3.json';
}

function clean_text(string $val, int $maxLen = 300): string {
    $clean = trim(strip_tags($val));
    $clean = str_replace("\u{2014}", "•", $clean);
    if (function_exists('mb_substr')) {
        return mb_substr($clean, 0, $maxLen, 'UTF-8');
    }
    return substr($clean, 0, $maxLen);
}

function sanitize_http_url(string $val, int $maxLen = 250): string {
    $clean = clean_text($val, $maxLen);
    if ($clean === '') {
        return '';
    }
    if (!preg_match('#^https?://#i', $clean)) {
        return '';
    }
    if (filter_var($clean, FILTER_VALIDATE_URL) === false) {
        return '';
    }
    return $clean;
}

function sanitize_social_or_url(string $val, int $maxLen = 150): string {
    $clean = clean_text($val, $maxLen);
    if ($clean === '') {
        return '';
    }
    if (preg_match('#^(javascript|data|vbscript):#i', $clean)) {
        return '';
    }
    return $clean;
}

function generate_secure_id(string $prefix): string {
    try {
        return $prefix . '-' . time() . '-' . bin2hex(random_bytes(4));
    } catch (Throwable $e) {
        return $prefix . '-' . time() . '-' . uniqid('', false);
    }
}

function enforce_post_csrf(array $allowedOrigins): void {
    $contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? ''));
    if (strpos($contentType, 'application/json') === false) {
        http_response_code(415);
        echo json_encode(['status' => 'error', 'message' => 'Content-Type harus application/json.']);
        exit;
    }

    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '') {
        $originHost = strtolower((string)(parse_url($origin, PHP_URL_HOST) ?? ''));
        $originPort = parse_url($origin, PHP_URL_PORT);
        $originHostPort = $originPort ? "{$originHost}:{$originPort}" : $originHost;
        $isSameOrigin = ($host !== '' && ($originHost === $host || $originHostPort === $host));
        if (!$isSameOrigin && !in_array($origin, $allowedOrigins, true)) {
            http_response_code(403);
            echo json_encode(['status' => 'error', 'message' => 'Permintaan lintas origin tidak diizinkan (CSRF protection).']);
            exit;
        }
        return;
    }

    $referer = (string)($_SERVER['HTTP_REFERER'] ?? '');
    if ($referer !== '') {
        $refHost = strtolower((string)(parse_url($referer, PHP_URL_HOST) ?? ''));
        $refPort = parse_url($referer, PHP_URL_PORT);
        $refHostPort = $refPort ? "{$refHost}:{$refPort}" : $refHost;
        $refScheme = strtolower((string)(parse_url($referer, PHP_URL_SCHEME) ?? 'https'));
        $refOrigin = $refScheme . '://' . $refHostPort;
        $isSameRef = ($host !== '' && ($refHost === $host || $refHostPort === $host));
        if (!$isSameRef && !in_array($refOrigin, $allowedOrigins, true)) {
            http_response_code(403);
            echo json_encode(['status' => 'error', 'message' => 'Referer permintaan tidak valid (CSRF protection).']);
            exit;
        }
    }
}

function check_rate_limit(string $bucket, int $maxAttempts, int $windowSeconds): bool {
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $key = hash('sha256', $bucket . '|' . $ip);
    $rateFile = sys_get_temp_dir() . '/gmedia_rl_' . $key . '.json';
    $now = time();

    $fp = @fopen($rateFile, 'c+b');
    if (!$fp) {
        return true;
    }
    flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $timestamps = json_decode($raw ?: '[]', true);
    if (!is_array($timestamps)) {
        $timestamps = [];
    }
    $timestamps = array_values(array_filter($timestamps, fn($t) => is_int($t) && ($now - $t) < $windowSeconds));
    $allowed = count($timestamps) < $maxAttempts;
    if ($allowed) {
        $timestamps[] = $now;
    }
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($timestamps));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $allowed;
}

function clamp_batch($val): int {
    $n = (int)$val;
    if ($n < 1) return 1;
    if ($n > 10) return 10;
    return $n;
}

function get_default_batches(): array {
    return [
        [
            'batchNumber' => 1,
            'code' => 'GMA-B01',
            'title' => 'Batch 1 • Fondasi Startup & Validasi Masalah',
            'theme' => 'Problem-Solution Fit & Lean Canvas',
            'period' => 'Jan - Feb 2025',
            'mentor' => 'Dr. Hendra Wijaya',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 2,
            'code' => 'GMA-B02',
            'title' => 'Batch 2 • Arsitektur MVP & Prototipe Produk',
            'theme' => 'Fullstack MVP & Product Engineering',
            'period' => 'Mar - Apr 2025',
            'mentor' => 'Ir. Arif Pratama, M.T.',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 3,
            'code' => 'GMA-B03',
            'title' => 'Batch 3 • Go-To-Market & Akuisisi Pelanggan B2B',
            'theme' => 'B2B Enterprise Sales & Growth Loop',
            'period' => 'Mei - Jun 2025',
            'mentor' => 'Nadia Salsabila, MBA',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 4,
            'code' => 'GMA-B04',
            'title' => 'Batch 4 • Unit Economics & Pemodelan Keuangan',
            'theme' => 'Financial Modeling, Burn Rate & Runway',
            'period' => 'Jul - Agu 2025',
            'mentor' => 'Kevin Pratama, CFA',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 5,
            'code' => 'GMA-B05',
            'title' => 'Batch 5 • Legalitas PT/CV, HKI & Struktur Saham',
            'theme' => 'Founders Agreement, Vesting & Kepatuhan Hukum',
            'period' => 'Sep - Okt 2025',
            'mentor' => 'Ratna Sari, S.H., M.Kn.',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 6,
            'code' => 'GMA-B06',
            'title' => 'Batch 6 • Otomasi Operasional & Integrasi AI',
            'theme' => 'AI Workflow, IoT & Efisiensi Rantai Pasok',
            'period' => 'Nov - Des 2025',
            'mentor' => 'Bintang Miftaqul Huda, M.Kom.',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 7,
            'code' => 'GMA-B07',
            'title' => 'Batch 7 • Ekspansi Komersial & Kemitraan Strategis',
            'theme' => 'Omnichannel Distribution & Strategic Alliance',
            'period' => 'Jan - Feb 2026',
            'mentor' => 'Sancaka Chasyer',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 8,
            'code' => 'GMA-B08',
            'title' => 'Batch 8 • Impact Startup, ESG & Crowdfunding',
            'theme' => 'Social Enterprise & Filantropi Digital',
            'period' => 'Apr - Mei 2026',
            'mentor' => 'Zain Al Multazam',
            'status' => 'Alumni Lulus',
        ],
        [
            'batchNumber' => 9,
            'code' => 'GMA-B09',
            'title' => 'Batch 9 • Kesiapan Pendanaan Seed & Pitching VC',
            'theme' => 'Data Room, Pitch Deck & Valuasi Pre-Seed/Seed',
            'period' => 'Agu - Okt 2026',
            'mentor' => 'Tim Inkubator GMEDIA',
            'status' => 'Pelatihan Aktif',
        ],
        [
            'batchNumber' => 10,
            'code' => 'GMA-B10',
            'title' => 'Batch 10 • Akselerasi Scale-Up & Ekosistem Regional',
            'theme' => 'Regional Expansion & Co-Founder Matchmaking',
            'period' => 'Nov - Des 2026',
            'mentor' => 'Tim Kurator GMEDIA ACADEMY',
            'status' => 'Pendaftaran Dibuka',
        ],
    ];
}

function get_default_state(): array {
    $defaultPassHash = password_hash('suksesduniaakhirat', PASSWORD_DEFAULT);
    return [
        'version' => 3,
        'updatedAt' => gmdate('c'),
        'storageLocation' => '/public_html/api/data/database_real.json',
        'settings' => [
            'openBatch' => true,
            'activeBatch' => 10,
            'dailyQuota' => 10,
        ],
        'batches' => get_default_batches(),
        'users' => [
            [
                'id' => 'sys-superadmin',
                'name' => 'Super Admin GMEDIA',
                'email' => 'superadmin@academy.gmedia.id',
                'passwordHash' => $defaultPassHash,
                'role' => 'super_admin',
                'avatarInitials' => 'SA',
                'category' => 'System Super Administrator',
                'company' => 'GMEDIA ACADEMY',
                'city' => 'Yogyakarta',
                'phoneWhatsapp' => '6281122334455',
                'joinedAt' => 'Nov 2026',
                'status' => 'active',
                'batch' => 1,
                'trainingTrack' => 'System & Platform Governance',
                'graduationStatus' => 'Lulus Bersertifikat',
                'projectScore' => 100,
                'certificateId' => 'SYS-SA-001',
            ],
            [
                'id' => 'sys-admin',
                'name' => 'Admin Kurator GMEDIA',
                'email' => 'admin@academy.gmedia.id',
                'passwordHash' => $defaultPassHash,
                'role' => 'admin',
                'avatarInitials' => 'AD',
                'category' => 'Moderator & Kurator Batch',
                'company' => 'GMEDIA ACADEMY',
                'city' => 'Yogyakarta',
                'phoneWhatsapp' => '6281122334466',
                'joinedAt' => 'Nov 2026',
                'status' => 'active',
                'batch' => 1,
                'trainingTrack' => 'Cohort Moderation & Verification',
                'graduationStatus' => 'Lulus Bersertifikat',
                'projectScore' => 100,
                'certificateId' => 'SYS-AD-001',
            ],
        ],
        'founders' => [],
        'collabRequests' => [],
        'submissions' => [],
        'checkins' => [],
        'events' => get_default_events(),
    ];
}

function get_default_events(): array {
    return [];
}

function read_json_file(string $path): ?array {
    if (!file_exists($path)) {
        return null;
    }
    $fp = @fopen($path, 'rb');
    if (!$fp) {
        return null;
    }
    flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    if (!$raw) {
        return null;
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded) || !isset($decoded['users']) || !isset($decoded['batches'])) {
        return null;
    }
    if (($decoded['version'] ?? 0) < 3) {
        return null;
    }
    return $decoded;
}

function write_json_file(string $path, array $state): bool {
    $fp = @fopen($path, 'cb');
    if (!$fp) {
        return false;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

function build_founder_from_user(array $u): array {
    $cat = $u['category'] ?? 'Founder Bisnis / CEO';
    $roleCategory = 'Business & Sales';
    if (stripos($cat, 'Teknis') !== false || stripos($cat, 'CTO') !== false || stripos($cat, 'Tech') !== false) {
        $roleCategory = 'Tech / Engineering';
    } elseif (stripos($cat, 'Product') !== false || stripos($cat, 'Ops') !== false) {
        $roleCategory = 'Product & Ops';
    } elseif (stripos($cat, 'Design') !== false || stripos($cat, 'Creative') !== false) {
        $roleCategory = 'Design / Creative';
    }
    $batch = clamp_batch($u['batch'] ?? 10);
    $track = $u['trainingTrack'] ?? 'Regional Expansion & Co-Founder Matchmaking';
    $company = $u['company'] ?? 'Startup Member';
    return [
        'id' => $u['id'],
        'name' => $u['name'],
        'role' => $cat,
        'company' => $company,
        'entityName' => $company,
        'city' => $u['city'] ?? 'Indonesia',
        'batch' => $batch,
        'trainingTrack' => $track,
        'graduationStatus' => $u['graduationStatus'] ?? 'Terdaftar',
        'projectScore' => (int)($u['projectScore'] ?? 90),
        'roleCategory' => $roleCategory,
        'commitment' => $u['commitment'] ?? 'Full-time Ready',
        'equity' => $u['equity'] ?? '20% - 40% Co-Founder',
        'skills' => $u['skills'] ?? ['Startup Execution', 'Business Strategy'],
        'lookingFor' => $u['lookingFor'] ?? 'Terbuka untuk kolaborasi co-founder dan kemitraan strategis lintas Batch.',
        'bioSummary' => $u['bioSummary'] ?? "Member Terdaftar Kohort Batch {$batch} ({$track}) dari {$company}.",
        'isVerified' => true,
        'avatarColor' => 'bg-[#02539e]',
        'avatarUrl' => (string)($u['avatarUrl'] ?? ''),
        'initials' => $u['avatarInitials'] ?? 'MB',
        'contact' => [
            'email' => $u['email'],
            'phoneWhatsapp' => $u['phoneWhatsapp'] ?? '',
            'linkedinUrl' => $u['linkedinUrl'] ?? '',
        ],
    ];
}

function save_state(array $state): bool {
    $state['version'] = 3;
    $state['updatedAt'] = gmdate('c');
    $state['storageLocation'] = '/public_html/api/data/database_real.json';

    $memberMap = [];
    foreach ($state['users'] as $u) {
        if (($u['role'] ?? 'member') === 'member' && ($u['status'] ?? 'active') === 'active') {
            $memberMap[$u['id']] = $u;
        }
    }
    $cleanFounders = [];
    $seenFounderIds = [];
    foreach (($state['founders'] ?? []) as $f) {
        $fid = $f['id'] ?? '';
        if ($fid !== '' && isset($memberMap[$fid])) {
            $u = $memberMap[$fid];
            $f['name'] = $u['name'];
            $f['company'] = $u['company'] ?? ($f['company'] ?? 'Startup Member');
            $f['entityName'] = $u['company'] ?? ($f['entityName'] ?? 'Startup Member');
            $f['batch'] = (int)($u['batch'] ?? 10);
            $f['trainingTrack'] = $u['trainingTrack'] ?? ($f['trainingTrack'] ?? '');
            $f['graduationStatus'] = $u['graduationStatus'] ?? ($f['graduationStatus'] ?? 'Terdaftar');
            $f['projectScore'] = (int)($u['projectScore'] ?? 90);
            $f['hideWhatsapp'] = !empty($u['hideWhatsapp']);
            if (!empty($u['sector'])) {
                $f['sector'] = $u['sector'];
            }
            if (isset($u['needs']) && is_array($u['needs'])) {
                $f['needs'] = $u['needs'];
            }
            if (isset($u['offers']) && is_array($u['offers'])) {
                $f['offers'] = $u['offers'];
            }
            if (!empty($u['education'])) {
                $f['education'] = $u['education'];
            }
            if (!empty($u['address'])) {
                $f['address'] = $u['address'];
            }
            if (!empty($u['avatarUrl'])) {
                $f['avatarUrl'] = $u['avatarUrl'];
            }
            $f['contact']['email'] = $u['email'];
            if (!empty($u['phoneWhatsapp'])) {
                $f['contact']['phoneWhatsapp'] = $u['phoneWhatsapp'];
            }
            $cleanFounders[] = $f;
            $seenFounderIds[$fid] = true;
        }
    }
    foreach ($memberMap as $uid => $u) {
        if (!isset($seenFounderIds[$uid])) {
            $cleanFounders[] = build_founder_from_user($u);
        }
    }
    $state['founders'] = $cleanFounders;

    $okLocal = write_json_file(get_local_db_path(), $state);
    $okMirror = write_json_file(get_mirror_db_path(), $state);
    return $okLocal || $okMirror;
}

function ensure_password_hashes(array $state): array {
    $changed = false;
    foreach ($state['users'] as &$u) {
        if (empty($u['passwordHash'])) {
            $defaultRaw = in_array($u['role'] ?? '', ['super_admin', 'admin'], true)
                ? 'suksesduniaakhirat'
                : bin2hex(random_bytes(16));
            $u['passwordHash'] = password_hash($defaultRaw, PASSWORD_DEFAULT);
            $changed = true;
        }
    }
    unset($u);
    if ($changed) {
        save_state($state);
    }
    return $state;
}

function load_state(): array {
    $mirror = read_json_file(get_mirror_db_path());
    $local = read_json_file(get_local_db_path());

    $chosen = null;
    if ($mirror && $local) {
        $mirrorTime = strtotime((string)($mirror['updatedAt'] ?? '')) ?: 0;
        $localTime = strtotime((string)($local['updatedAt'] ?? '')) ?: 0;
        if ($mirrorTime > $localTime) {
            write_json_file(get_local_db_path(), $mirror);
            $chosen = $mirror;
        } else {
            write_json_file(get_mirror_db_path(), $local);
            $chosen = $local;
        }
    } elseif ($mirror) {
        write_json_file(get_local_db_path(), $mirror);
        $chosen = $mirror;
    } elseif ($local) {
        write_json_file(get_mirror_db_path(), $local);
        $chosen = $local;
    } else {
        $initial = get_default_state();
        save_state($initial);
        return $initial;
    }

    return ensure_password_hashes($chosen);
}

function strip_sensitive_fields(array $state): array {
    $copy = $state;
    $cleanUsers = [];
    foreach (($copy['users'] ?? []) as $u) {
        unset($u['passwordHash']);
        $cleanUsers[] = $u;
    }
    $copy['users'] = $cleanUsers;
    return $copy;
}

function get_session_user(array $state): ?array {
    $uid = $_SESSION['user_id'] ?? '';
    if (!is_string($uid) || $uid === '') {
        return null;
    }
    foreach ($state['users'] as $u) {
        if (($u['id'] ?? '') === $uid) {
            if (($u['status'] ?? 'active') === 'suspended') {
                $_SESSION = [];
                return null;
            }
            return $u;
        }
    }
    return null;
}

function scope_state_for_user(array $state, ?array $currentUser): array {
    $clean = strip_sensitive_fields($state);
    $role = $currentUser['role'] ?? 'guest';

    $hiddenDemoIds = [];
    foreach (($clean['users'] ?? []) as $u) {
        if (strtolower((string)($u['email'] ?? '')) === 'demo.member@gmedia.id' || !empty($u['isHiddenDemo'])) {
            $hiddenDemoIds[(string)($u['id'] ?? '')] = true;
        }
    }

    if ($role === 'super_admin' || $role === 'admin') {
        $clean['founders'] = array_values(array_filter(
            $clean['founders'] ?? [],
            fn($f) => !isset($hiddenDemoIds[(string)($f['id'] ?? '')])
        ));
        return $clean;
    }

    // Scrub private contact info from public founders unless accepted collab or self
    $uid = $currentUser['id'] ?? '';
    $acceptedPeers = [];
    if ($uid !== '') {
        foreach (($clean['collabRequests'] ?? []) as $req) {
            if (($req['status'] ?? '') === 'accepted') {
                if (($req['senderId'] ?? '') === $uid) {
                    $acceptedPeers[$req['recipientId'] ?? ''] = true;
                } elseif (($req['recipientId'] ?? '') === $uid) {
                    $acceptedPeers[$req['senderId'] ?? ''] = true;
                }
            }
        }
    }

    $activeUserIds = [];
    $hiddenDemoIds = [];
    foreach (($clean['users'] ?? []) as $u) {
        if (strtolower((string)($u['email'] ?? '')) === 'demo.member@gmedia.id' || !empty($u['isHiddenDemo'])) {
            $hiddenDemoIds[(string)($u['id'] ?? '')] = true;
        }
        if (($u['status'] ?? 'active') === 'active') {
            $activeUserIds[(string)($u['id'] ?? '')] = true;
        }
    }

    $scopedFounders = [];
    foreach (($clean['founders'] ?? []) as $f) {
        $fid = $f['id'] ?? '';
        if (!isset($activeUserIds[$fid]) || isset($hiddenDemoIds[$fid])) {
            continue;
        }
        if ($uid === '' || ($fid !== $uid && !isset($acceptedPeers[$fid]))) {
            $f['contact'] = [
                'email' => '',
                'phoneWhatsapp' => '',
                'linkedinUrl' => '',
            ];
        } elseif (!empty($f['hideWhatsapp']) && $fid !== $uid && isset($f['contact'])) {
            $f['contact']['phoneWhatsapp'] = '';
        }
        $scopedFounders[] = $f;
    }
    $clean['founders'] = $scopedFounders;
    $clean['academyRegistrations'] = [];
    $clean['checkins'] = [];

    $rawEvents = (isset($clean['events']) && is_array($clean['events'])) ? $clean['events'] : get_default_events();
    $scopedEvents = [];
    foreach ($rawEvents as $ev) {
        $att = (isset($ev['attendees']) && is_array($ev['attendees'])) ? $ev['attendees'] : [];
        $scopedEvents[] = [
            'id' => (string)($ev['id'] ?? ''),
            'title' => (string)($ev['title'] ?? ''),
            'type' => (string)($ev['type'] ?? 'offline'),
            'city' => (string)($ev['city'] ?? 'Yogyakarta'),
            'location' => (string)($ev['location'] ?? ''),
            'date' => (string)($ev['date'] ?? ''),
            'time' => (string)($ev['time'] ?? ''),
            'slots' => (string)($ev['slots'] ?? 'Terbuka'),
            'isMemberOnly' => !empty($ev['isMemberOnly']),
            'createdBy' => (string)($ev['createdBy'] ?? 'Admin GMEDIA'),
            'attendeesCount' => count($att),
            'isRegistered' => ($uid !== '' && in_array($uid, $att, true)),
        ];
    }
    $clean['events'] = $scopedEvents;

    // Frontend AuthContext & MatchmakingContext read `users` for Member Directory.
    // Strictly scrub PII (email, phoneWhatsapp, address, certificateId, savedMemberIds)
    // for all other users and never expose admin/super_admin accounts to guests/members.
    $publicUsers = [];
    foreach (($clean['users'] ?? []) as $u) {
        if (($u['status'] ?? 'active') !== 'active') {
            continue;
        }
        $uIdStr = (string)($u['id'] ?? '');
        $uRole = (string)($u['role'] ?? 'member');
        if (isset($hiddenDemoIds[$uIdStr]) && $uIdStr !== $uid) {
            continue;
        }
        if ($role === 'member' && $currentUser !== null && $uIdStr === $uid) {
            $publicUsers[] = $u;
            continue;
        }
        // Do not expose internal admin/super_admin accounts to non-admin users
        if ($uRole !== 'member') {
            continue;
        }
        $publicUsers[] = [
            'id' => $uIdStr,
            'name' => (string)($u['name'] ?? ''),
            'email' => '',
            'role' => 'member',
            'avatarInitials' => (string)($u['avatarInitials'] ?? 'MB'),
            'avatarUrl' => (string)($u['avatarUrl'] ?? ''),
            'category' => (string)($u['category'] ?? 'Founder Bisnis / CEO'),
            'company' => (string)($u['company'] ?? 'Startup Member'),
            'city' => (string)($u['city'] ?? 'Indonesia'),
            'joinedAt' => (string)($u['joinedAt'] ?? ''),
            'status' => 'active',
            'batch' => (int)($u['batch'] ?? 10),
            'trainingTrack' => (string)($u['trainingTrack'] ?? ''),
            'graduationStatus' => (string)($u['graduationStatus'] ?? 'Terdaftar'),
            'sector' => (string)($u['sector'] ?? ''),
            'needs' => is_array($u['needs'] ?? null) ? $u['needs'] : [],
            'offers' => is_array($u['offers'] ?? null) ? $u['offers'] : [],
        ];
    }
    $clean['users'] = $publicUsers;

    if ($role === 'member' && $currentUser !== null) {
        $clean['collabRequests'] = array_values(array_filter(
            $clean['collabRequests'] ?? [],
            fn($r) => ($r['senderId'] ?? '') === $uid || ($r['recipientId'] ?? '') === $uid
        ));
        $clean['submissions'] = array_values(array_filter(
            $clean['submissions'] ?? [],
            fn($s) => ($s['status'] ?? '') === 'approved' || ($s['founderName'] ?? '') === ($currentUser['name'] ?? '')
        ));
    } else {
        $clean['collabRequests'] = [];
        $guestSubmissions = [];
        foreach (($clean['submissions'] ?? []) as $s) {
            if (($s['status'] ?? '') !== 'approved') {
                continue;
            }
            $s['whatsappBusiness'] = '';
            $s['emailBusiness'] = '';
            $s['ownerEmail'] = '';
            $guestSubmissions[] = $s;
        }
        $clean['submissions'] = $guestSubmissions;
    }

    return $clean;
}

function require_auth(array $state): array {
    $user = get_session_user($state);
    if ($user === null) {
        http_response_code(401);
        echo json_encode(['status' => 'error', 'message' => 'Sesi login tidak valid atau telah berakhir. Silakan masuk terlebih dahulu.']);
        exit;
    }
    return $user;
}

function require_role(array $state, array $allowedRoles): array {
    $user = require_auth($state);
    if (!in_array($user['role'] ?? 'member', $allowedRoles, true)) {
        http_response_code(403);
        echo json_encode(['status' => 'error', 'message' => 'Akses ditolak. Peran Anda tidak memiliki izin untuk tindakan ini.']);
        exit;
    }
    return $user;
}

function make_initials(string $name): string {
    $parts = preg_split('/\s+/', trim($name)) ?: [];
    $ini = '';
    foreach (array_slice($parts, 0, 2) as $p) {
        if ($p !== '') {
            $ini .= strtoupper($p[0]);
        }
    }
    return $ini !== '' ? $ini : 'MB';
}

function save_avatar_data_url(string $rawImg, string $userId): array {
    if (!preg_match('#^data:image/(png|jpeg|jpg|webp);base64,(.+)$#i', $rawImg, $m)) {
        return ['ok' => false, 'code' => 400, 'message' => 'Format gambar harus PNG, JPG, atau WEBP.'];
    }
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) === 0 || strlen($bin) > 2 * 1024 * 1024) {
        return ['ok' => false, 'code' => 400, 'message' => 'Ukuran foto maksimal 2 MB.'];
    }
    $info = @getimagesizefromstring($bin);
    if ($info === false || !in_array($info[2], [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_WEBP], true)) {
        return ['ok' => false, 'code' => 400, 'message' => 'File bukan gambar yang valid.'];
    }
    $extMap = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp'];
    $ext = $extMap[$info[2]] ?? 'jpg';

    $uploadDir = dirname(__DIR__) . '/uploads/avatars';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }
    $htaccessPath = dirname(__DIR__) . '/uploads/.htaccess';
    if (!file_exists($htaccessPath)) {
        @file_put_contents($htaccessPath, "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|php8|phtml|pl|py|jsp|asp|sh|cgi)$\">\n  Require all denied\n</FilesMatch>\n");
    }

    $safeId = preg_replace('/[^a-zA-Z0-9_-]/', '', $userId);
    $filename = $safeId . '_' . time() . '.' . $ext;
    $destPath = $uploadDir . '/' . $filename;
    if (@file_put_contents($destPath, $bin) === false) {
        return ['ok' => false, 'code' => 500, 'message' => 'Gagal menyimpan file foto ke server.'];
    }
    return ['ok' => true, 'url' => '/uploads/avatars/' . $filename];
}

function save_business_logo_data_url(string $rawImg, string $userId): array {
    if (!preg_match('#^data:image/(png|jpeg|jpg|webp);base64,(.+)$#i', $rawImg, $m)) {
        return ['ok' => false, 'code' => 400, 'message' => 'Format logo harus PNG, JPG, atau WEBP.'];
    }
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) === 0 || strlen($bin) > 3 * 1024 * 1024) {
        return ['ok' => false, 'code' => 400, 'message' => 'Ukuran logo maksimal 3 MB.'];
    }
    $info = @getimagesizefromstring($bin);
    if ($info === false || !in_array($info[2], [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_WEBP], true)) {
        return ['ok' => false, 'code' => 400, 'message' => 'File logo bukan gambar yang valid.'];
    }
    $extMap = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp'];
    $ext = $extMap[$info[2]] ?? 'png';

    $uploadDir = dirname(__DIR__) . '/uploads/logos';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }
    $htaccessPath = dirname(__DIR__) . '/uploads/.htaccess';
    if (!file_exists($htaccessPath)) {
        @file_put_contents($htaccessPath, "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|php8|phtml|pl|py|jsp|asp|sh|cgi)$\">\n  Require all denied\n</FilesMatch>\n");
    }

    $safeId = preg_replace('/[^a-zA-Z0-9_-]/', '', $userId);
    $filename = 'logo_' . $safeId . '_' . time() . '_' . substr(md5((string)mt_rand()), 0, 6) . '.' . $ext;
    $destPath = $uploadDir . '/' . $filename;
    if (@file_put_contents($destPath, $bin) === false) {
        return ['ok' => false, 'code' => 500, 'message' => 'Gagal menyimpan file logo ke server.'];
    }
    return ['ok' => true, 'url' => '/uploads/logos/' . $filename];
}

function save_portfolio_image_data_url(string $rawImg, string $userId): array {
    if (!preg_match('#^data:image/(png|jpeg|jpg|webp);base64,(.+)$#i', $rawImg, $m)) {
        return ['ok' => false, 'code' => 400, 'message' => 'Format gambar proyek harus PNG, JPG, atau WEBP.'];
    }
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) === 0 || strlen($bin) > 2 * 1024 * 1024) {
        return ['ok' => false, 'code' => 400, 'message' => 'Ukuran gambar proyek maksimal 2 MB.'];
    }
    $info = @getimagesizefromstring($bin);
    if ($info === false || !in_array($info[2], [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_WEBP], true)) {
        return ['ok' => false, 'code' => 400, 'message' => 'File gambar proyek bukan gambar yang valid.'];
    }
    $extMap = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp'];
    $ext = $extMap[$info[2]] ?? 'jpg';

    $uploadDir = dirname(__DIR__) . '/uploads/portfolio';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }
    $htaccessPath = dirname(__DIR__) . '/uploads/.htaccess';
    if (!file_exists($htaccessPath)) {
        @file_put_contents($htaccessPath, "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|php8|phtml|pl|py|jsp|asp|sh|cgi)$\">\n  Require all denied\n</FilesMatch>\n");
    }

    $safeId = preg_replace('/[^a-zA-Z0-9_-]/', '', $userId);
    $filename = 'pf_' . $safeId . '_' . time() . '_' . substr(md5((string)mt_rand()), 0, 6) . '.' . $ext;
    $destPath = $uploadDir . '/' . $filename;
    if (@file_put_contents($destPath, $bin) === false) {
        return ['ok' => false, 'code' => 500, 'message' => 'Gagal menyimpan gambar proyek ke server.'];
    }
    return ['ok' => true, 'url' => '/uploads/portfolio/' . $filename];
}

function normalize_email_alias(string $email): string {
    $clean = strtolower(trim($email));
    if ($clean === 'superadmin@gmedia.id' || $clean === 'academygmedia') {
        return 'superadmin@academy.gmedia.id';
    }
    if ($clean === 'admin@gmedia.id') {
        return 'admin@academy.gmedia.id';
    }
    return $clean;
}

function compute_must_change_password(array $u): bool {
    if (!empty($u['mustChangePassword'])) {
        return true;
    }
    if (($u['role'] ?? 'member') !== 'member') {
        return false;
    }
    if (!empty($u['passwordChanged'])) {
        return false;
    }
    $hash = (string)($u['passwordHash'] ?? '');
    if ($hash !== '' && password_verify('gmedia123', $hash)) {
        return true;
    }
    return false;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $state = load_state();
    $sessionUser = get_session_user($state);
    $publicUser = null;
    if ($sessionUser !== null) {
        $publicUser = $sessionUser;
        $publicUser['mustChangePassword'] = compute_must_change_password($sessionUser);
        unset($publicUser['passwordHash']);
    }
    echo json_encode([
        'status' => 'ok',
        'mode' => 'live-server-real',
        'user' => $publicUser,
        'data' => scope_state_for_user($state, $sessionUser),
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method === 'POST') {
    enforce_post_csrf($allowedOrigins);

    $rawBody = file_get_contents('php://input');
    if ($rawBody !== false && strlen($rawBody) > 4 * 1024 * 1024) {
        http_response_code(413);
        echo json_encode(['status' => 'error', 'message' => 'Ukuran payload melebihi batas maksimum (4 MB).']);
        exit;
    }
    $payload = json_decode($rawBody ?: '{}', true);
    if (!is_array($payload)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Format JSON tidak valid.']);
        exit;
    }

    $action = (string)($payload['action'] ?? '');
    $state = load_state();

    if ($action === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
        }
        @session_destroy();
        echo json_encode(['status' => 'ok', 'message' => 'Berhasil keluar dari sesi.']);
        exit;
    }

    if ($action === 'login') {
        $rawEmail = clean_text((string)($payload['email'] ?? ''), 120);
        $email = normalize_email_alias($rawEmail);
        $password = (string)($payload['password'] ?? '');

        if ($email === '' || $password === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Alamat email dan kata sandi wajib diisi.']);
            exit;
        }

        if (!check_rate_limit('login|' . $email, 10, 300)) {
            http_response_code(429);
            echo json_encode(['status' => 'error', 'message' => 'Terlalu banyak percobaan login. Silakan coba lagi dalam 5 menit.']);
            exit;
        }

        $foundUser = null;
        foreach ($state['users'] as $u) {
            if (strtolower((string)$u['email']) === $email) {
                $foundUser = $u;
                break;
            }
        }

        if (!$foundUser) {
            http_response_code(401);
            echo json_encode([
                'status' => 'error',
                'message' => 'Email atau kata sandi tidak valid. Silakan periksa kembali.',
            ]);
            exit;
        }

        $storedHash = (string)($foundUser['passwordHash'] ?? '');
        if ($storedHash === '' || !password_verify($password, $storedHash)) {
            http_response_code(401);
            echo json_encode([
                'status' => 'error',
                'message' => 'Email atau kata sandi tidak valid. Silakan periksa kembali.',
            ]);
            exit;
        }

        $uStatus = $foundUser['status'] ?? 'active';
        if ($uStatus === 'pending') {
            http_response_code(403);
            echo json_encode([
                'status' => 'error',
                'message' => 'Akun Anda sedang menunggu persetujuan (ACC) Admin.',
            ]);
            exit;
        }
        if ($uStatus === 'rejected') {
            http_response_code(403);
            echo json_encode([
                'status' => 'error',
                'message' => 'Pendaftaran akun Anda ditolak oleh Admin.',
            ]);
            exit;
        }
        if ($uStatus === 'suspended') {
            http_response_code(403);
            echo json_encode([
                'status' => 'error',
                'message' => 'Akun ini sedang ditangguhkan oleh Administrator.',
            ]);
            exit;
        }

        @session_regenerate_id(true);
        $_SESSION['user_id'] = $foundUser['id'];
        $_SESSION['user_role'] = $foundUser['role'];

        $publicUser = $foundUser;
        $publicUser['mustChangePassword'] = compute_must_change_password($foundUser);
        unset($publicUser['passwordHash']);

        echo json_encode([
            'status' => 'ok',
            'user' => $publicUser,
            'data' => scope_state_for_user($state, $foundUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'register' || $action === 'add_member' || $action === 'add_user') {
        if ($action === 'register') {
            if (!check_rate_limit('register', 5, 600)) {
                http_response_code(429);
                echo json_encode(['status' => 'error', 'message' => 'Terlalu banyak percobaan pendaftaran. Silakan coba lagi dalam 10 menit.']);
                exit;
            }
            // Public self-registration is strictly member-only
            $role = 'member';
            $actingUser = null;
        } else {
            // add_user / add_member requires Admin or Super Admin
            $actingUser = require_role($state, ['admin', 'super_admin']);
            $requestedRole = (string)($payload['role'] ?? 'member');
            if ($actingUser['role'] === 'super_admin') {
                $role = in_array($requestedRole, ['member', 'admin', 'super_admin'], true) ? $requestedRole : 'member';
            } else {
                // Admin can only add members
                if ($requestedRole !== 'member') {
                    http_response_code(403);
                    echo json_encode(['status' => 'error', 'message' => 'Hanya Super Admin yang dapat membuat akun Admin atau Super Admin.']);
                    exit;
                }
                $role = 'member';
            }
        }

        $name = clean_text((string)($payload['name'] ?? ''), 100);
        $email = normalize_email_alias(clean_text((string)($payload['email'] ?? ''), 120));
        $password = (string)($payload['password'] ?? '');
        $category = clean_text((string)($payload['category'] ?? 'Founder Bisnis / CEO'), 100);
        $company = clean_text((string)($payload['company'] ?? 'Startup Member'), 120);
        $city = clean_text((string)($payload['city'] ?? 'Indonesia'), 80);
        $phoneWhatsapp = clean_text((string)($payload['phoneWhatsapp'] ?? ''), 30);
        $batch = clamp_batch($payload['batch'] ?? 10);

        if ($name === '' || $email === '' || strpos($email, '@') === false) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nama lengkap dan alamat email wajib diisi dengan benar.']);
            exit;
        }

        if ($action === 'register' && strlen($password) < 8) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Kata sandi minimal harus terdiri dari 8 karakter.']);
            exit;
        }
        if ($password === '') {
            $password = bin2hex(random_bytes(12));
        }

        foreach ($state['users'] as $u) {
            if (strtolower((string)$u['email']) === $email) {
                http_response_code(409);
                echo json_encode(['status' => 'error', 'message' => 'Alamat email sudah terdaftar pada sistem. Silakan masuk menggunakan akun Anda.']);
                exit;
            }
        }

        $batches = $state['batches'] ?? get_default_batches();
        $batchTheme = 'Regional Expansion & Co-Founder Matchmaking';
        foreach ($batches as $bItem) {
            if ((int)$bItem['batchNumber'] === $batch) {
                $batchTheme = (string)$bItem['theme'];
                break;
            }
        }

        $gradStatus = clean_text((string)($payload['graduationStatus'] ?? ($batch <= 8 ? 'Lulus Bersertifikat' : ($batch === 9 ? 'Peserta Aktif' : 'Terdaftar'))), 60);
        $projectScore = max(0, min(100, (int)($payload['projectScore'] ?? 90)));
        $newId = generate_secure_id('usr');
        $initials = make_initials($name);

        $memberCount = 0;
        foreach ($state['users'] as $u) {
            if (($u['role'] ?? 'member') === 'member') {
                $memberCount++;
            }
        }
        $certSeq = str_pad((string)($memberCount + 1), 3, '0', STR_PAD_LEFT);
        $batchCode = str_pad((string)$batch, 2, '0', STR_PAD_LEFT);

        $avatarUrl = '';
        $rawRegAvatar = (string)($payload['avatarDataUrl'] ?? $payload['imageBase64'] ?? '');
        if ($action === 'register' && $rawRegAvatar === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Foto profil (pasfoto) wajib diunggah saat pendaftaran.']);
            exit;
        }
        if ($rawRegAvatar !== '') {
            $savedAv = save_avatar_data_url($rawRegAvatar, $newId);
            if (!$savedAv['ok']) {
                http_response_code($savedAv['code']);
                echo json_encode(['status' => 'error', 'message' => $savedAv['message']]);
                exit;
            }
            $avatarUrl = $savedAv['url'];
        }

        $initialStatus = ($action === 'register') ? 'pending' : 'active';
        $newUser = [
            'id' => $newId,
            'name' => $name,
            'email' => $email,
            'passwordHash' => password_hash($password, PASSWORD_DEFAULT),
            'mustChangePassword' => ($action !== 'register'),
            'passwordChanged' => ($action === 'register'),
            'role' => $role,
            'avatarInitials' => $initials,
            'avatarUrl' => $avatarUrl,
            'category' => $category,
            'company' => $company,
            'city' => $city,
            'phoneWhatsapp' => $phoneWhatsapp,
            'joinedAt' => date('M Y'),
            'status' => $initialStatus,
            'batch' => $batch,
            'trainingTrack' => clean_text((string)($payload['trainingTrack'] ?? $batchTheme), 140),
            'graduationStatus' => $gradStatus,
            'projectScore' => $projectScore,
            'certificateId' => $role === 'member' ? "GMA-B{$batchCode}-{$certSeq}" : "SYS-" . strtoupper(substr($role, 0, 2)) . "-{$certSeq}",
        ];

        array_unshift($state['users'], $newUser);

        if ($role === 'member' && $initialStatus === 'active') {
            $newFounder = build_founder_from_user($newUser);
            array_unshift($state['founders'], $newFounder);
        }

        save_state($state);

        if ($action === 'register') {
            echo json_encode([
                'status' => 'ok',
                'pendingApproval' => true,
                'message' => 'Pendaftaran berhasil! Akun Anda berstatus Menunggu ACC Admin sebelum dapat masuk ke portal.',
                'user' => null,
                'data' => scope_state_for_user($state, null),
            ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        }

        $publicUser = $newUser;
        unset($publicUser['passwordHash']);

        echo json_encode([
            'status' => 'ok',
            'user' => $publicUser,
            'data' => scope_state_for_user($state, $actingUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'register_academy_full') {
        if (!check_rate_limit('register_academy_full', 5, 600)) {
            http_response_code(429);
            echo json_encode(['status' => 'error', 'message' => 'Terlalu banyak pengiriman formulir. Silakan coba lagi beberapa menit lagi.']);
            exit;
        }
        $name = clean_text((string)($payload['name'] ?? ''), 100);
        $email = normalize_email_alias(clean_text((string)($payload['email'] ?? ''), 120));
        $phone = clean_text((string)($payload['phone_number'] ?? ''), 30);
        $batch = clamp_batch($payload['batch'] ?? 10);
        $job = clean_text((string)($payload['job'] ?? ''), 100);
        $jobCategory = clean_text((string)($payload['job_category'] ?? ''), 100);
        $academyClass = clean_text((string)($payload['academy_class'] ?? 'SETUP'), 30);

        if ($name === '' || $email === '' || strpos($email, '@') === false) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nama dan email pendaftar wajib diisi.']);
            exit;
        }

        if (!isset($state['academyRegistrations'])) {
            $state['academyRegistrations'] = [];
        }

        $regItem = [
            'id' => generate_secure_id('reg'),
            'name' => $name,
            'email' => $email,
            'phoneNumber' => $phone,
            'birthPlace' => clean_text((string)($payload['birth_place'] ?? ''), 80),
            'birthDate' => clean_text((string)($payload['birth_date'] ?? ''), 30),
            'address' => clean_text((string)($payload['address'] ?? ''), 255),
            'sex' => clean_text((string)($payload['sex'] ?? 'L'), 5),
            'job' => $job,
            'jobCategory' => $jobCategory,
            'instituteName' => clean_text((string)($payload['institute_name'] ?? ''), 100),
            'instituteMajor' => clean_text((string)($payload['institute_major'] ?? ''), 100),
            'instituteGeneration' => clean_text((string)($payload['institute_generation'] ?? ''), 30),
            'reason' => clean_text((string)($payload['reason'] ?? ''), 1000),
            'socialLink' => clean_text((string)($payload['social_link'] ?? ''), 200),
            'hobbies' => clean_text((string)($payload['hobbies'] ?? ''), 200),
            'academyClass' => $academyClass,
            'batch' => $batch,
            'photoFilename' => clean_text((string)($payload['photo_filename'] ?? ''), 150),
            'identityPhotoFilename' => clean_text((string)($payload['identity_photo_filename'] ?? ''), 150),
            'submittedAt' => gmdate('c'),
        ];

        array_unshift($state['academyRegistrations'], $regItem);
        save_state($state);

        echo json_encode(['status' => 'ok', 'message' => 'Pendaftaran GMEDIA Academy berhasil diarsipkan.'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_batch') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $userId = clean_text((string)($payload['userId'] ?? ''), 60);
        $batch = clamp_batch($payload['batch'] ?? 10);
        $gradStatus = clean_text((string)($payload['graduationStatus'] ?? ''), 60);
        $projectScore = isset($payload['projectScore']) ? max(0, min(100, (int)$payload['projectScore'])) : null;

        $batches = $state['batches'] ?? get_default_batches();
        $batchTheme = 'Regional Expansion & Co-Founder Matchmaking';
        foreach ($batches as $bItem) {
            if ((int)$bItem['batchNumber'] === $batch) {
                $batchTheme = (string)$bItem['theme'];
                break;
            }
        }

        foreach ($state['users'] as &$u) {
            if ($u['id'] === $userId) {
                if (($u['role'] ?? 'member') === 'super_admin' && $actingUser['role'] !== 'super_admin') {
                    http_response_code(403);
                    echo json_encode(['status' => 'error', 'message' => 'Admin tidak dapat mengubah data akun Super Admin.']);
                    exit;
                }
                $u['batch'] = $batch;
                $u['trainingTrack'] = $batchTheme;
                if ($gradStatus !== '') {
                    $u['graduationStatus'] = $gradStatus;
                }
                if ($projectScore !== null) {
                    $u['projectScore'] = $projectScore;
                }
                if (($u['role'] ?? 'member') === 'member') {
                    $batchCode = str_pad((string)$batch, 2, '0', STR_PAD_LEFT);
                    $suffix = substr((string)($u['certificateId'] ?? '001'), -3);
                    $u['certificateId'] = "GMA-B{$batchCode}-{$suffix}";
                }
            }
        }
        unset($u);

        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_profile') {
        $actingUser = require_auth($state);
        $userId = clean_text((string)($payload['userId'] ?? ''), 60);
        if ($userId === '') {
            $userId = $actingUser['id'];
        }
        if ($userId !== $actingUser['id'] && !in_array($actingUser['role'], ['admin', 'super_admin'], true)) {
            http_response_code(403);
            echo json_encode(['status' => 'error', 'message' => 'Anda hanya dapat memperbarui profil milik sendiri.']);
            exit;
        }

        $name = clean_text((string)($payload['name'] ?? ''), 100);
        $company = clean_text((string)($payload['company'] ?? ''), 120);
        $category = clean_text((string)($payload['category'] ?? ''), 100);
        $city = clean_text((string)($payload['city'] ?? ''), 80);
        $phoneWhatsapp = clean_text((string)($payload['phoneWhatsapp'] ?? ''), 30);
        $sector = clean_text((string)($payload['sector'] ?? ''), 80);
        $education = clean_text((string)($payload['education'] ?? ''), 150);
        $address = clean_text((string)($payload['address'] ?? ''), 200);
        $needs = is_array($payload['needs'] ?? null)
            ? array_values(array_filter(array_map(fn($v) => clean_text((string)$v, 80), array_slice($payload['needs'], 0, 8))))
            : null;
        $offers = is_array($payload['offers'] ?? null)
            ? array_values(array_filter(array_map(fn($v) => clean_text((string)$v, 80), array_slice($payload['offers'], 0, 8))))
            : null;
        $batch = isset($payload['batch']) ? clamp_batch($payload['batch']) : null;

        $batches = $state['batches'] ?? get_default_batches();

        foreach ($state['users'] as &$u) {
            if ($u['id'] === $userId) {
                if ($name !== '') {
                    $u['name'] = $name;
                    $u['avatarInitials'] = make_initials($name);
                }
                if ($company !== '') {
                    $u['company'] = $company;
                }
                if ($category !== '') {
                    $u['category'] = $category;
                }
                if ($city !== '') {
                    $u['city'] = $city;
                }
                if ($phoneWhatsapp !== '') {
                    $u['phoneWhatsapp'] = $phoneWhatsapp;
                }
                if ($sector !== '') {
                    $u['sector'] = $sector;
                }
                if ($education !== '') {
                    $u['education'] = $education;
                }
                if ($address !== '') {
                    $u['address'] = $address;
                }
                if ($needs !== null) {
                    $u['needs'] = $needs;
                }
                if ($offers !== null) {
                    $u['offers'] = $offers;
                }
                if ($batch !== null) {
                    $u['batch'] = $batch;
                    foreach ($batches as $bItem) {
                        if ((int)$bItem['batchNumber'] === $batch) {
                            $u['trainingTrack'] = (string)$bItem['theme'];
                            break;
                        }
                    }
                }
                $u['profileCompleted'] = true;
            }
        }
        unset($u);

        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'upload_avatar') {
        $actingUser = require_auth($state);
        $rawImg = (string)($payload['imageBase64'] ?? $payload['avatarDataUrl'] ?? '');
        $resAv = save_avatar_data_url($rawImg, (string)$actingUser['id']);
        if (!$resAv['ok']) {
            http_response_code($resAv['code']);
            echo json_encode(['status' => 'error', 'message' => $resAv['message']]);
            exit;
        }
        $avatarUrl = $resAv['url'];
        $updatedUser = $actingUser;
        foreach ($state['users'] as &$u) {
            if ($u['id'] === $actingUser['id']) {
                $oldAvatar = (string)($u['avatarUrl'] ?? '');
                if ($oldAvatar !== '' && strpos($oldAvatar, '/uploads/avatars/') === 0) {
                    $oldBase = basename($oldAvatar);
                    $oldPath = dirname(__DIR__) . '/uploads/avatars/' . $oldBase;
                    if (is_file($oldPath)) {
                        @unlink($oldPath);
                    }
                }
                $u['avatarUrl'] = $avatarUrl;
                $updatedUser = $u;
            }
        }
        unset($u);
        foreach ($state['founders'] as &$f) {
            if ((string)($f['id'] ?? '') === (string)$actingUser['id']) {
                $f['avatarUrl'] = $avatarUrl;
            }
        }
        unset($f);
        save_state($state);
        $updatedUser['mustChangePassword'] = compute_must_change_password($updatedUser);
        unset($updatedUser['passwordHash']);

        echo json_encode([
            'status' => 'ok',
            'avatarUrl' => $avatarUrl,
            'user' => $updatedUser,
            'data' => scope_state_for_user($state, $updatedUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_role') {
        $actingUser = require_role($state, ['super_admin']);
        $userId = clean_text((string)($payload['userId'] ?? ''), 60);
        $role = clean_text((string)($payload['role'] ?? 'member'), 30);
        if (!in_array($role, ['member', 'admin', 'super_admin'], true) || $userId === 'sys-superadmin' || $userId === $actingUser['id']) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Perubahan peran tidak valid atau tidak diizinkan untuk akun ini.']);
            exit;
        }
        foreach ($state['users'] as &$u) {
            if ($u['id'] === $userId) {
                $u['role'] = $role;
            }
        }
        unset($u);
        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'toggle_status') {
        $actingUser = require_role($state, ['super_admin']);
        $userId = clean_text((string)($payload['userId'] ?? ''), 60);
        if ($userId === 'sys-superadmin' || $userId === $actingUser['id']) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Status akun Super Admin utama atau diri sendiri tidak dapat diubah.']);
            exit;
        }
        foreach ($state['users'] as &$u) {
            if ($u['id'] === $userId) {
                $u['status'] = ($u['status'] === 'active') ? 'suspended' : 'active';
            }
        }
        unset($u);
        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'delete_user') {
        $actingUser = require_role($state, ['super_admin']);
        $userId = clean_text((string)($payload['userId'] ?? ''), 60);
        if ($userId === '' || $userId === 'sys-superadmin' || $userId === $actingUser['id']) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Penghapusan akun tidak valid atau tidak diizinkan.']);
            exit;
        }
        $state['users'] = array_values(array_filter($state['users'], fn($u) => ($u['id'] ?? '') !== $userId));
        $state['founders'] = array_values(array_filter($state['founders'] ?? [], fn($f) => ($f['id'] ?? '') !== $userId));
        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'create_collab') {
        $actingUser = require_auth($state);
        $req = $payload['request'] ?? null;
        if (!is_array($req)) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Data permintaan kolaborasi tidak valid.']);
            exit;
        }
        $recipientId = clean_text((string)($req['recipientId'] ?? ''), 60);
        if ($recipientId === '' || $recipientId === (string)$actingUser['id']) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Target penerima kolaborasi tidak valid atau tidak dapat mengirim ke diri sendiri.']);
            exit;
        }
        $recipientUser = null;
        foreach ($state['users'] as $u) {
            if ((string)($u['id'] ?? '') === $recipientId && ($u['status'] ?? 'active') === 'active') {
                $recipientUser = $u;
                break;
            }
        }
        if (!$recipientUser) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Member tujuan tidak ditemukan atau tidak aktif.']);
            exit;
        }
        foreach (($state['collabRequests'] ?? []) as $existingReq) {
            if (($existingReq['senderId'] ?? '') === $actingUser['id']
                && ($existingReq['recipientId'] ?? '') === $recipientId
                && ($existingReq['status'] ?? '') !== 'declined') {
                http_response_code(409);
                echo json_encode(['status' => 'error', 'message' => 'Anda sudah memiliki permintaan kolaborasi aktif kepada member ini.']);
                exit;
            }
        }
        $dailyQuota = max(1, (int)($state['settings']['dailyQuota'] ?? 10));
        $todayKey = date('Y-m-d');
        $sentToday = 0;
        foreach (($state['collabRequests'] ?? []) as $existingReq) {
            if (($existingReq['senderId'] ?? '') === $actingUser['id']
                && (($existingReq['createdDate'] ?? '') === $todayKey)) {
                $sentToday++;
            }
        }
        if ($sentToday >= $dailyQuota) {
            http_response_code(429);
            echo json_encode(['status' => 'error', 'message' => "Batas kuota harian ({$dailyQuota} ajakan/hari) telah tercapai."]);
            exit;
        }
        $newReq = [
            'id' => generate_secure_id('req'),
            'senderId' => $actingUser['id'],
            'senderName' => $actingUser['name'],
            'senderRole' => clean_text((string)($req['senderRole'] ?? $actingUser['category'] ?? ''), 120),
            'senderAvatar' => $actingUser['avatarInitials'] ?? 'MB',
            'recipientId' => $recipientId,
            'recipientName' => (string)$recipientUser['name'],
            'ideaSummary' => clean_text((string)($req['ideaSummary'] ?? ''), 600),
            'roleOffered' => clean_text((string)($req['roleOffered'] ?? ''), 120),
            'collabType' => clean_text((string)($req['collabType'] ?? 'Joint Project'), 60),
            'proposedCommitment' => clean_text((string)($req['proposedCommitment'] ?? 'Kemitraan B2B'), 60),
            'proposedEquity' => clean_text((string)($req['proposedEquity'] ?? 'Non-Equity / Sesuai Kesepakatan'), 60),
            'deckUrl' => sanitize_http_url((string)($req['deckUrl'] ?? ''), 250),
            'status' => 'pending',
            'createdDate' => $todayKey,
            'createdAt' => 'Baru saja',
        ];
        array_unshift($state['collabRequests'], $newReq);
        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_collab') {
        $actingUser = require_auth($state);
        $reqId = clean_text((string)($payload['requestId'] ?? ''), 60);
        $status = clean_text((string)($payload['status'] ?? ''), 20);
        $note = clean_text((string)($payload['feedbackNote'] ?? ''), 300);
        if (in_array($status, ['accepted', 'declined', 'pending'], true)) {
            foreach ($state['collabRequests'] as &$r) {
                if ($r['id'] === $reqId) {
                    $isRecipient = ($r['recipientId'] ?? '') === $actingUser['id'];
                    $isPrivileged = in_array($actingUser['role'], ['admin', 'super_admin'], true);
                    if (!$isRecipient && !$isPrivileged) {
                        http_response_code(403);
                        echo json_encode(['status' => 'error', 'message' => 'Hanya penerima kolaborasi atau Admin yang dapat mengubah status permintaan ini.']);
                        exit;
                    }
                    $r['status'] = $status;
                    if ($note !== '') {
                        $r['feedbackNote'] = $note;
                    }
                }
            }
            unset($r);
            save_state($state);
        }
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'upload_business_logo') {
        $actingUser = require_auth($state);
        $rawImg = (string)($payload['imageBase64'] ?? $payload['logoDataUrl'] ?? '');
        $resLogo = save_business_logo_data_url($rawImg, (string)$actingUser['id']);
        if (!$resLogo['ok']) {
            http_response_code($resLogo['code']);
            echo json_encode(['status' => 'error', 'message' => $resLogo['message']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        }
        echo json_encode(['status' => 'ok', 'logoUrl' => $resLogo['url']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'upload_portfolio_image') {
        $actingUser = require_auth($state);
        $rawImg = (string)($payload['imageBase64'] ?? $payload['imageDataUrl'] ?? '');
        $resImg = save_portfolio_image_data_url($rawImg, (string)$actingUser['id']);
        if (!$resImg['ok']) {
            http_response_code($resImg['code']);
            echo json_encode(['status' => 'error', 'message' => $resImg['message']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            exit;
        }
        echo json_encode(['status' => 'ok', 'imageUrl' => $resImg['url']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'delete_business') {
        $actingUser = require_auth($state);
        $targetId = clean_text((string)($payload['id'] ?? ''), 120);
        if ($targetId === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID bisnis wajib diisi.']);
            exit;
        }
        $isAdmin = in_array($actingUser['role'] ?? '', ['admin', 'super_admin'], true);
        if (!isset($state['submissions']) || !is_array($state['submissions'])) {
            $state['submissions'] = [];
        }
        $next = [];
        $deleted = false;
        foreach ($state['submissions'] as $item) {
            $sameId = ((string)($item['id'] ?? '') === $targetId);
            $isOwner = ((string)($item['ownerId'] ?? '') === (string)$actingUser['id'])
                || (strtolower((string)($item['ownerEmail'] ?? '')) === strtolower((string)($actingUser['email'] ?? '')));
            if ($sameId && ($isOwner || $isAdmin)) {
                $deleted = true;
                continue;
            }
            $next[] = $item;
        }
        if ($deleted) {
            $state['submissions'] = $next;
            save_state($state);
        }
        echo json_encode(['status' => 'ok', 'deleted' => $deleted, 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'create_submission' || $action === 'submit_business') {
        $actingUser = require_auth($state);
        $sub = is_array($payload['submission'] ?? null) ? $payload['submission'] : $payload;
        $editId = clean_text((string)($sub['id'] ?? ''), 120);
        $founderName = clean_text((string)($sub['founderName'] ?? $actingUser['name'] ?? ''), 100);
        $startupName = clean_text((string)($sub['startupName'] ?? $sub['companyName'] ?? $sub['brandName'] ?? ''), 120);
        $legalName = clean_text((string)($sub['legalName'] ?? $sub['entityName'] ?? ''), 140);
        $category = clean_text((string)($sub['category'] ?? 'Teknologi, Software & AI'), 80);
        $businessModel = clean_text((string)($sub['businessModel'] ?? 'B2B (Business-to-Business)'), 80);
        $position = clean_text((string)($sub['position'] ?? 'Founder & Owner'), 80);
        $city = clean_text((string)($sub['city'] ?? $sub['stage'] ?? 'Indonesia'), 80);
        $batch = clamp_batch($sub['batch'] ?? ($actingUser['batch'] ?? 10));
        $description = clean_text((string)($sub['description'] ?? ''), 800);
        $website = clean_text((string)($sub['website'] ?? $sub['websiteUrl'] ?? ''), 200);
        $instagramBusiness = clean_text((string)($sub['instagramBusiness'] ?? ''), 120);
        $tiktokBusiness = clean_text((string)($sub['tiktokBusiness'] ?? ''), 120);
        $whatsappBusiness = clean_text((string)($sub['whatsappBusiness'] ?? ''), 40);
        $emailBusiness = clean_text((string)($sub['emailBusiness'] ?? ''), 120);
        $logoUrl = clean_text((string)($sub['logoUrl'] ?? ''), 255);
        $rawBannerUrl = clean_text((string)($sub['bannerUrl'] ?? ''), 255);
        $bannerUrl = (strpos($rawBannerUrl, '/uploads/') === 0) ? $rawBannerUrl : sanitize_http_url($rawBannerUrl, 255);
        $isPrimary = !empty($sub['isPrimary']);
        $tagline = clean_text((string)($sub['tagline'] ?? ''), 140);
        $rawFoundedYear = clean_text((string)($sub['foundedYear'] ?? ''), 10);
        $foundedYear = preg_match('/^\d{4}$/', $rawFoundedYear) ? $rawFoundedYear : '';
        $teamSize = clean_text((string)($sub['teamSize'] ?? ''), 40);
        $rawHighlights = is_array($sub['highlights'] ?? null) ? $sub['highlights'] : [];
        $highlights = [];
        foreach (array_slice($rawHighlights, 0, 4) as $hl) {
            if (!is_string($hl)) continue;
            $cleanHl = clean_text($hl, 80);
            if ($cleanHl !== '') {
                $highlights[] = $cleanHl;
            }
        }
        $rawCatalog = is_array($sub['catalogItems'] ?? null) ? $sub['catalogItems'] : [];
        $catalogItems = [];
        foreach (array_slice($rawCatalog, 0, 6) as $ci) {
            if (!is_array($ci)) continue;
            $cName = clean_text((string)($ci['name'] ?? ''), 100);
            if ($cName === '') continue;
            $catalogItems[] = [
                'name' => $cName,
                'price' => clean_text((string)($ci['price'] ?? ''), 60),
                'description' => clean_text((string)($ci['description'] ?? ''), 220),
            ];
        }
        $rawPortfolio = is_array($sub['portfolioItems'] ?? null) ? $sub['portfolioItems'] : [];
        $portfolioItems = [];
        foreach (array_slice($rawPortfolio, 0, 6) as $pi) {
            if (!is_array($pi)) continue;
            $pTitle = clean_text((string)($pi['title'] ?? ''), 120);
            if ($pTitle === '') continue;
            $pImgRaw = clean_text((string)($pi['imageUrl'] ?? ''), 255);
            $pImg = (strpos($pImgRaw, '/uploads/portfolio/') === 0) ? $pImgRaw : sanitize_http_url($pImgRaw, 255);
            $portfolioItems[] = [
                'id' => clean_text((string)($pi['id'] ?? ''), 60) ?: generate_secure_id('pf'),
                'title' => $pTitle,
                'clientName' => clean_text((string)($pi['clientName'] ?? ''), 100),
                'year' => clean_text((string)($pi['year'] ?? ''), 10),
                'resultSummary' => clean_text((string)($pi['resultSummary'] ?? ''), 280),
                'imageUrl' => $pImg,
                'projectUrl' => sanitize_http_url((string)($pi['projectUrl'] ?? ''), 250),
            ];
        }

        if ($startupName === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nama Brand / Usaha wajib diisi.']);
            exit;
        }

        if (!isset($state['submissions']) || !is_array($state['submissions'])) {
            $state['submissions'] = [];
        }

        $savedSub = null;
        $isAdmin = in_array($actingUser['role'] ?? '', ['admin', 'super_admin'], true);
        $targetOwnerId = (string)$actingUser['id'];
        $targetOwnerEmail = strtolower((string)($actingUser['email'] ?? ''));

        if ($editId !== '') {
            foreach ($state['submissions'] as $probeItem) {
                if ((string)($probeItem['id'] ?? '') === $editId) {
                    $sameOwnerProbe = ((string)($probeItem['ownerId'] ?? '') === (string)$actingUser['id'])
                        || (strtolower((string)($probeItem['ownerEmail'] ?? '')) !== '' && strtolower((string)($probeItem['ownerEmail'] ?? '')) === $targetOwnerEmail);
                    if ($sameOwnerProbe || $isAdmin) {
                        $targetOwnerId = (string)($probeItem['ownerId'] ?? $actingUser['id']);
                        $targetOwnerEmail = strtolower((string)($probeItem['ownerEmail'] ?? $actingUser['email'] ?? ''));
                    }
                    break;
                }
            }
        }

        if ($isPrimary) {
            foreach ($state['submissions'] as &$existingItem) {
                $sameOwner = ($targetOwnerId !== '' && (string)($existingItem['ownerId'] ?? '') === $targetOwnerId)
                    || ($targetOwnerEmail !== '' && strtolower((string)($existingItem['ownerEmail'] ?? '')) === $targetOwnerEmail);
                if ($sameOwner) {
                    $existingItem['isPrimary'] = false;
                }
            }
            unset($existingItem);
        }

        if ($editId !== '') {
            foreach ($state['submissions'] as &$existingItem) {
                $sameId = ((string)($existingItem['id'] ?? '') === $editId);
                $sameOwner = ((string)($existingItem['ownerId'] ?? '') === (string)$actingUser['id'])
                    || (strtolower((string)($existingItem['ownerEmail'] ?? '')) === strtolower((string)($actingUser['email'] ?? '')));
                if ($sameId && ($sameOwner || $isAdmin)) {
                    $existingItem['founderName'] = $founderName;
                    $existingItem['startupName'] = $startupName;
                    $existingItem['companyName'] = $startupName;
                    $existingItem['legalName'] = $legalName;
                    $existingItem['category'] = $category;
                    $existingItem['businessModel'] = $businessModel;
                    $existingItem['position'] = $position;
                    $existingItem['city'] = $city;
                    $existingItem['stage'] = $city;
                    $existingItem['batch'] = $batch;
                    $existingItem['description'] = $description;
                    $existingItem['website'] = $website;
                    $existingItem['instagramBusiness'] = $instagramBusiness;
                    $existingItem['tiktokBusiness'] = $tiktokBusiness;
                    $existingItem['whatsappBusiness'] = $whatsappBusiness;
                    $existingItem['emailBusiness'] = $emailBusiness;
                    $existingItem['tagline'] = $tagline;
                    $existingItem['foundedYear'] = $foundedYear;
                    $existingItem['teamSize'] = $teamSize;
                    $existingItem['highlights'] = $highlights;
                    $existingItem['catalogItems'] = $catalogItems;
                    $existingItem['portfolioItems'] = $portfolioItems;
                    if (!isset($existingItem['endorsements']) || !is_array($existingItem['endorsements'])) {
                        $existingItem['endorsements'] = [];
                    }
                    if ($logoUrl !== '') {
                        $existingItem['logoUrl'] = $logoUrl;
                    }
                    if (array_key_exists('bannerUrl', $sub)) {
                        $existingItem['bannerUrl'] = $bannerUrl;
                    }
                    $existingItem['isPrimary'] = $isPrimary;
                    $existingItem['status'] = 'approved';
                    $existingItem['updatedAt'] = date('d M Y H:i');
                    $savedSub = $existingItem;
                    break;
                }
            }
            unset($existingItem);
        }

        if ($savedSub === null) {
            $savedSub = [
                'id' => generate_secure_id('sub'),
                'ownerId' => (string)$actingUser['id'],
                'ownerEmail' => (string)($actingUser['email'] ?? ''),
                'founderName' => $founderName,
                'startupName' => $startupName,
                'companyName' => $startupName,
                'legalName' => $legalName,
                'category' => $category,
                'businessModel' => $businessModel,
                'position' => $position,
                'city' => $city,
                'stage' => $city,
                'batch' => $batch,
                'submittedAt' => date('d M Y H:i'),
                'description' => $description,
                'website' => $website,
                'instagramBusiness' => $instagramBusiness,
                'tiktokBusiness' => $tiktokBusiness,
                'whatsappBusiness' => $whatsappBusiness,
                'emailBusiness' => $emailBusiness,
                'tagline' => $tagline,
                'foundedYear' => $foundedYear,
                'teamSize' => $teamSize,
                'highlights' => $highlights,
                'catalogItems' => $catalogItems,
                'portfolioItems' => $portfolioItems,
                'endorsements' => [],
                'logoUrl' => $logoUrl,
                'bannerUrl' => $bannerUrl,
                'isPrimary' => $isPrimary,
                'status' => 'approved',
            ];
            array_unshift($state['submissions'], $savedSub);
        }

        $updatedUser = $actingUser;
        if ($isPrimary && $targetOwnerId !== '') {
            foreach ($state['users'] as &$u) {
                if ((string)($u['id'] ?? '') === $targetOwnerId) {
                    $u['company'] = $startupName;
                    if ($legalName !== '') $u['entityName'] = $legalName;
                    if ($category !== '') $u['sector'] = $category;
                    if ($businessModel !== '') $u['businessModel'] = $businessModel;
                    if ($position !== '') $u['position'] = $position;
                    if ($city !== '') $u['city'] = $city;
                    if ($website !== '') $u['website'] = $website;
                    if ($instagramBusiness !== '') $u['instagramBusiness'] = $instagramBusiness;
                    if ($tiktokBusiness !== '') $u['tiktok'] = $tiktokBusiness;
                    if ($logoUrl !== '') $u['businessLogoUrl'] = $logoUrl;
                    if ($targetOwnerId === (string)$actingUser['id']) {
                        $updatedUser = $u;
                    }
                }
            }
            unset($u);
            foreach ($state['founders'] as &$f) {
                if ((string)($f['id'] ?? '') === $targetOwnerId) {
                    $f['company'] = $startupName;
                    if ($legalName !== '') $f['entityName'] = $legalName;
                    if ($category !== '') $f['sector'] = $category;
                    if ($businessModel !== '') $f['businessModel'] = $businessModel;
                    if ($position !== '') $f['position'] = $position;
                    if ($city !== '') $f['city'] = $city;
                    if ($website !== '') $f['website'] = $website;
                    if ($instagramBusiness !== '') $f['instagramBusiness'] = $instagramBusiness;
                    if ($tiktokBusiness !== '') $f['tiktok'] = $tiktokBusiness;
                    if ($logoUrl !== '') $f['businessLogoUrl'] = $logoUrl;
                }
            }
            unset($f);
        }

        save_state($state);
        $updatedUser['mustChangePassword'] = compute_must_change_password($updatedUser);
        unset($updatedUser['passwordHash']);
        echo json_encode(['status' => 'ok', 'business' => $savedSub, 'user' => $updatedUser, 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'add_endorsement') {
        $actingUser = require_auth($state);
        $businessId = clean_text((string)($payload['businessId'] ?? ''), 120);
        $message = clean_text((string)($payload['message'] ?? ''), 300);
        $msgLen = function_exists('mb_strlen') ? mb_strlen($message, 'UTF-8') : strlen($message);
        if ($businessId === '' || $msgLen < 10) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Pesan endorsement minimal 10 karakter (maksimal 300 karakter).']);
            exit;
        }
        if (!isset($state['submissions']) || !is_array($state['submissions'])) {
            $state['submissions'] = [];
        }
        $found = false;
        $savedEndorsement = null;
        foreach ($state['submissions'] as &$biz) {
            if ((string)($biz['id'] ?? '') !== $businessId || ($biz['status'] ?? '') !== 'approved') {
                continue;
            }
            $found = true;
            $isOwner = ((string)($biz['ownerId'] ?? '') === (string)$actingUser['id'])
                || (strtolower((string)($biz['ownerEmail'] ?? '')) !== '' && strtolower((string)($biz['ownerEmail'] ?? '')) === strtolower((string)($actingUser['email'] ?? '')));
            if ($isOwner) {
                http_response_code(403);
                echo json_encode(['status' => 'error', 'message' => 'Anda tidak dapat memberikan endorsement pada bisnis milik sendiri.']);
                exit;
            }
            if (!isset($biz['endorsements']) || !is_array($biz['endorsements'])) {
                $biz['endorsements'] = [];
            }
            $updatedExisting = false;
            foreach ($biz['endorsements'] as &$end) {
                if ((string)($end['authorUserId'] ?? '') === (string)$actingUser['id']) {
                    $end['authorName'] = clean_text((string)($actingUser['name'] ?? 'Member'), 100);
                    $end['authorCompany'] = clean_text((string)($actingUser['company'] ?? 'Member Komunitas'), 120);
                    $end['message'] = $message;
                    $end['createdAt'] = date('d M Y');
                    $savedEndorsement = $end;
                    $updatedExisting = true;
                    break;
                }
            }
            unset($end);
            if (!$updatedExisting) {
                $savedEndorsement = [
                    'id' => generate_secure_id('end'),
                    'authorUserId' => (string)$actingUser['id'],
                    'authorName' => clean_text((string)($actingUser['name'] ?? 'Member'), 100),
                    'authorCompany' => clean_text((string)($actingUser['company'] ?? 'Member Komunitas'), 120),
                    'message' => $message,
                    'createdAt' => date('d M Y'),
                ];
                array_unshift($biz['endorsements'], $savedEndorsement);
            }
            break;
        }
        unset($biz);

        if (!$found) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Bisnis tidak ditemukan.']);
            exit;
        }

        save_state($state);
        echo json_encode(['status' => 'ok', 'endorsement' => $savedEndorsement, 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'delete_endorsement') {
        $actingUser = require_auth($state);
        $businessId = clean_text((string)($payload['businessId'] ?? ''), 120);
        $endorsementId = clean_text((string)($payload['endorsementId'] ?? ''), 120);
        if ($businessId === '' || $endorsementId === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID bisnis dan ID endorsement wajib diisi.']);
            exit;
        }
        if (!isset($state['submissions']) || !is_array($state['submissions'])) {
            $state['submissions'] = [];
        }
        $isAdmin = in_array($actingUser['role'] ?? '', ['admin', 'super_admin'], true);
        $deleted = false;
        $foundTarget = false;
        foreach ($state['submissions'] as &$biz) {
            if ((string)($biz['id'] ?? '') !== $businessId) {
                continue;
            }
            $isBizOwner = ((string)($biz['ownerId'] ?? '') === (string)$actingUser['id'])
                || (strtolower((string)($biz['ownerEmail'] ?? '')) !== '' && strtolower((string)($biz['ownerEmail'] ?? '')) === strtolower((string)($actingUser['email'] ?? '')));
            $nextEnds = [];
            foreach (($biz['endorsements'] ?? []) as $end) {
                if ((string)($end['id'] ?? '') === $endorsementId) {
                    $foundTarget = true;
                    $isAuthor = ((string)($end['authorUserId'] ?? '') === (string)$actingUser['id']);
                    if (!$isAuthor && !$isBizOwner && !$isAdmin) {
                        http_response_code(403);
                        echo json_encode(['status' => 'error', 'message' => 'Anda tidak memiliki izin menghapus endorsement ini.']);
                        exit;
                    }
                    $deleted = true;
                    continue;
                }
                $nextEnds[] = $end;
            }
            $biz['endorsements'] = $nextEnds;
            break;
        }
        unset($biz);

        if (!$foundTarget) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Endorsement tidak ditemukan.']);
            exit;
        }

        if ($deleted) {
            save_state($state);
        }
        echo json_encode(['status' => 'ok', 'deleted' => $deleted, 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_submission') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $subId = clean_text((string)($payload['submissionId'] ?? ''), 60);
        $status = clean_text((string)($payload['status'] ?? ''), 20);
        if (in_array($status, ['approved', 'rejected', 'pending'], true) && isset($state['submissions'])) {
            foreach ($state['submissions'] as &$s) {
                if ($s['id'] === $subId) {
                    $s['status'] = $status;
                }
            }
            unset($s);
            save_state($state);
        }
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_settings') {
        $actingUser = require_role($state, ['super_admin']);
        $state['settings'] = [
            'openBatch' => (bool)($payload['openBatch'] ?? true),
            'activeBatch' => clamp_batch($payload['activeBatch'] ?? 10),
            'dailyQuota' => max(1, min(100, (int)($payload['dailyQuota'] ?? 10))),
        ];
        save_state($state);
        echo json_encode(['status' => 'ok', 'data' => scope_state_for_user($state, $actingUser)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'list_checkins') {
        require_role($state, ['admin', 'super_admin']);
        echo json_encode([
            'status' => 'ok',
            'checkins' => array_values($state['checkins'] ?? []),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'checkin_event') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $eventCode = clean_text((string)($payload['eventCode'] ?? ''), 60);
        $attendeeIdentifier = clean_text((string)($payload['attendeeIdentifier'] ?? ''), 120);
        $attendeeName = clean_text((string)($payload['attendeeName'] ?? ''), 100);

        if ($eventCode === '' || $attendeeIdentifier === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Kode event dan identitas peserta wajib diisi.']);
            exit;
        }

        if ($attendeeName === '') {
            foreach ($state['users'] as $u) {
                if (strtolower((string)$u['email']) === strtolower($attendeeIdentifier)
                    || strtoupper((string)($u['certificateId'] ?? '')) === strtoupper($attendeeIdentifier)) {
                    $attendeeName = $u['name'];
                    break;
                }
            }
            if ($attendeeName === '') {
                $attendeeName = $attendeeIdentifier;
            }
        }

        $record = [
            'id' => generate_secure_id('chk'),
            'checked_in_at' => date('Y-m-d H:i:s'),
            'event_code' => $eventCode,
            'attendee_name' => $attendeeName,
            'attendee_identifier' => $attendeeIdentifier,
            'checked_by' => $actingUser['name'],
        ];
        if (!isset($state['checkins']) || !is_array($state['checkins'])) {
            $state['checkins'] = [];
        }
        array_unshift($state['checkins'], $record);
        save_state($state);

        echo json_encode([
            'status' => 'ok',
            'message' => "Check-in berhasil untuk {$attendeeName} ({$eventCode}).",
            'checkin' => $record,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'create_event') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $title = clean_text((string)($payload['title'] ?? ''), 160);
        $city = clean_text((string)($payload['city'] ?? 'Surabaya'), 60);
        $location = clean_text((string)($payload['location'] ?? ''), 160);
        $type = ($payload['type'] ?? '') === 'online' || strtolower($city) === 'online' ? 'online' : 'offline';
        $date = clean_text((string)($payload['date'] ?? 'Sabtu, 5 Desember 2026'), 80);
        $time = clean_text((string)($payload['time'] ?? '15:00 - 17:30 WIB'), 60);
        $slots = clean_text((string)($payload['slots'] ?? 'Terbuka (Agenda Resmi)'), 60);
        $isMemberOnly = isset($payload['isMemberOnly']) ? (bool)$payload['isMemberOnly'] : true;

        if ($title === '' || $location === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Judul acara dan venue/tautan wajib diisi.']);
            exit;
        }

        if (!isset($state['events']) || !is_array($state['events'])) {
            $state['events'] = get_default_events();
        }
        $newEvent = [
            'id' => generate_secure_id('ev'),
            'title' => $title,
            'type' => $type,
            'city' => $city !== '' ? $city : 'Surabaya',
            'location' => $location,
            'date' => $date !== '' ? $date : 'Sabtu, 5 Desember 2026',
            'time' => $time !== '' ? $time : '15:00 - 17:30 WIB',
            'slots' => $slots !== '' ? $slots : 'Terbuka (Agenda Resmi)',
            'isMemberOnly' => $isMemberOnly,
            'createdBy' => $actingUser['name'],
            'attendees' => [],
        ];
        array_unshift($state['events'], $newEvent);
        save_state($state);

        echo json_encode([
            'status' => 'ok',
            'message' => 'Event resmi berhasil diterbitkan.',
            'data' => scope_state_for_user($state, $actingUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'delete_event') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $eventId = clean_text((string)($payload['eventId'] ?? ''), 80);
        if ($eventId === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID event wajib diisi.']);
            exit;
        }
        if (!isset($state['events']) || !is_array($state['events'])) {
            $state['events'] = get_default_events();
        }
        $state['events'] = array_values(array_filter(
            $state['events'],
            fn($ev) => (string)($ev['id'] ?? '') !== $eventId
        ));
        save_state($state);

        echo json_encode([
            'status' => 'ok',
            'message' => 'Event berhasil dihapus.',
            'data' => scope_state_for_user($state, $actingUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'rsvp_event') {
        $actingUser = require_auth($state);
        $eventId = clean_text((string)($payload['eventId'] ?? ''), 80);
        if ($eventId === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID event wajib diisi.']);
            exit;
        }
        if (!isset($state['events']) || !is_array($state['events'])) {
            $state['events'] = get_default_events();
        }
        $found = false;
        foreach ($state['events'] as &$ev) {
            if ((string)($ev['id'] ?? '') === $eventId) {
                if (!isset($ev['attendees']) || !is_array($ev['attendees'])) {
                    $ev['attendees'] = [];
                }
                if (!in_array($actingUser['id'], $ev['attendees'], true)) {
                    $ev['attendees'][] = $actingUser['id'];
                }
                $found = true;
                break;
            }
        }
        unset($ev);
        if (!$found) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Event tidak ditemukan.']);
            exit;
        }
        save_state($state);

        echo json_encode([
            'status' => 'ok',
            'message' => 'RSVP event berhasil dikonfirmasi.',
            'data' => scope_state_for_user($state, $actingUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'moderate_member') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $targetId = clean_text((string)($payload['userId'] ?? ''), 80);
        $decision = (string)($payload['decision'] ?? '');
        if ($targetId === '' || !in_array($decision, ['approve', 'reject'], true)) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Parameter userId dan decision (approve/reject) wajib valid.']);
            exit;
        }
        $targetUser = null;
        foreach ($state['users'] as &$u) {
            if ((string)($u['id'] ?? '') === $targetId && ($u['role'] ?? 'member') === 'member') {
                $u['status'] = ($decision === 'approve') ? 'active' : 'rejected';
                $targetUser = $u;
                break;
            }
        }
        unset($u);
        if (!$targetUser) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Member tidak ditemukan.']);
            exit;
        }
        if ($decision === 'approve') {
            $existsFounder = false;
            foreach ($state['founders'] as $f) {
                if ((string)($f['id'] ?? '') === $targetId) {
                    $existsFounder = true;
                    break;
                }
            }
            if (!$existsFounder) {
                array_unshift($state['founders'], build_founder_from_user($targetUser));
            }
        } else {
            $state['founders'] = array_values(array_filter(
                $state['founders'],
                fn($f) => (string)($f['id'] ?? '') !== $targetId
            ));
        }
        save_state($state);
        echo json_encode([
            'status' => 'ok',
            'message' => $decision === 'approve'
                ? "Member {$targetUser['name']} berhasil di-ACC dan kini aktif."
                : "Pendaftaran {$targetUser['name']} ditolak.",
            'data' => scope_state_for_user($state, $actingUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'update_profile_full') {
        $actingUser = require_auth($state);
        $uid = (string)$actingUser['id'];

        $name = clean_text((string)($payload['name'] ?? $actingUser['name']), 100);
        $company = clean_text((string)($payload['company'] ?? ($actingUser['company'] ?? '')), 120);
        $category = clean_text((string)($payload['category'] ?? ($actingUser['category'] ?? '')), 100);
        $city = clean_text((string)($payload['city'] ?? ($actingUser['city'] ?? '')), 80);
        $phoneWhatsapp = clean_text((string)($payload['phoneWhatsapp'] ?? ($actingUser['phoneWhatsapp'] ?? '')), 30);
        $batch = isset($payload['batch']) ? clamp_batch($payload['batch']) : clamp_batch($actingUser['batch'] ?? 10);
        $batches = $state['batches'] ?? get_default_batches();
        $batchTheme = (string)($actingUser['trainingTrack'] ?? 'Regional Expansion & Co-Founder Matchmaking');
        foreach ($batches as $bItem) {
            if ((int)$bItem['batchNumber'] === $batch) {
                $batchTheme = (string)$bItem['theme'];
                break;
            }
        }
        $bio = clean_text((string)($payload['bio'] ?? ($actingUser['bio'] ?? '')), 600);
        $foundedYear = clean_text((string)($payload['foundedYear'] ?? ($actingUser['foundedYear'] ?? '2025')), 10);
        $sector = clean_text((string)($payload['sector'] ?? ($actingUser['sector'] ?? '')), 80);
        $instagramPersonal = sanitize_social_or_url((string)($payload['instagramPersonal'] ?? ($actingUser['instagramPersonal'] ?? '')), 120);
        $instagramBusiness = sanitize_social_or_url((string)($payload['instagramBusiness'] ?? ($actingUser['instagramBusiness'] ?? '')), 120);
        $websiteUrl = sanitize_http_url((string)($payload['websiteUrl'] ?? ($actingUser['websiteUrl'] ?? '')), 200);
        $tiktokUrl = sanitize_social_or_url((string)($payload['tiktokUrl'] ?? ($actingUser['tiktokUrl'] ?? '')), 120);
        $hideWhatsapp = isset($payload['hideWhatsapp']) ? (bool)$payload['hideWhatsapp'] : !empty($actingUser['hideWhatsapp']);

        $needs = $actingUser['needs'] ?? [];
        if (isset($payload['needs'])) {
            $rawNeeds = is_array($payload['needs']) ? $payload['needs'] : explode(',', (string)$payload['needs']);
            $needs = array_values(array_filter(array_map(fn($x) => clean_text((string)$x, 80), $rawNeeds)));
        }
        $offers = $actingUser['offers'] ?? [];
        if (isset($payload['offers'])) {
            $rawOffers = is_array($payload['offers']) ? $payload['offers'] : explode(',', (string)$payload['offers']);
            $offers = array_values(array_filter(array_map(fn($x) => clean_text((string)$x, 80), $rawOffers)));
        }

        if ($name === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nama lengkap tidak boleh kosong.']);
            exit;
        }

        $updatedUser = null;
        foreach ($state['users'] as &$u) {
            if ((string)($u['id'] ?? '') === $uid) {
                $u['name'] = $name;
                $u['avatarInitials'] = make_initials($name);
                $u['company'] = $company;
                $u['category'] = $category;
                $u['city'] = $city;
                $u['phoneWhatsapp'] = $phoneWhatsapp;
                $u['batch'] = $batch;
                $u['trainingTrack'] = $batchTheme;
                $u['profileCompleted'] = true;
                $u['bio'] = $bio;
                $u['foundedYear'] = $foundedYear;
                $u['sector'] = $sector;
                $u['instagramPersonal'] = $instagramPersonal;
                $u['instagramBusiness'] = $instagramBusiness;
                $u['websiteUrl'] = $websiteUrl;
                $u['tiktokUrl'] = $tiktokUrl;
                $u['hideWhatsapp'] = $hideWhatsapp;
                $u['needs'] = $needs;
                $u['offers'] = $offers;
                $updatedUser = $u;
                break;
            }
        }
        unset($u);

        foreach ($state['founders'] as &$f) {
            if ((string)($f['id'] ?? '') === $uid) {
                $f['name'] = $name;
                $f['initials'] = make_initials($name);
                $f['company'] = $company;
                $f['entityName'] = $company;
                $f['role'] = $category;
                $f['city'] = $city;
                $f['batch'] = $batch;
                $f['trainingTrack'] = $batchTheme;
                $f['bioSummary'] = $bio !== '' ? $bio : ($f['bioSummary'] ?? '');
                $f['lookingFor'] = $bio !== '' ? $bio : ($f['lookingFor'] ?? '');
                $f['foundedYear'] = $foundedYear;
                $f['sector'] = $sector;
                $f['instagramPersonal'] = $instagramPersonal;
                $f['instagramBusiness'] = $instagramBusiness;
                $f['websiteUrl'] = $websiteUrl;
                $f['tiktokUrl'] = $tiktokUrl;
                $f['hideWhatsapp'] = $hideWhatsapp;
                $f['needs'] = $needs;
                $f['offers'] = $offers;
                if (!isset($f['contact']) || !is_array($f['contact'])) {
                    $f['contact'] = ['email' => $updatedUser['email'] ?? '', 'phoneWhatsapp' => '', 'linkedinUrl' => ''];
                }
                $f['contact']['phoneWhatsapp'] = $phoneWhatsapp;
                break;
            }
        }
        unset($f);

        save_state($state);
        $publicUser = $updatedUser;
        unset($publicUser['passwordHash']);

        echo json_encode([
            'status' => 'ok',
            'message' => 'Profil & pengaturan akun berhasil disimpan.',
            'user' => $publicUser,
            'data' => scope_state_for_user($state, $updatedUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'toggle_save_member') {
        $actingUser = require_auth($state);
        $uid = (string)$actingUser['id'];
        $targetId = clean_text((string)($payload['targetUserId'] ?? ''), 80);
        if ($targetId === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID member target wajib diisi.']);
            exit;
        }
        $savedIds = [];
        $updatedUser = null;
        $isSaved = false;
        foreach ($state['users'] as &$u) {
            if ((string)($u['id'] ?? '') === $uid) {
                $curr = (isset($u['savedMemberIds']) && is_array($u['savedMemberIds'])) ? $u['savedMemberIds'] : [];
                if (in_array($targetId, $curr, true)) {
                    $curr = array_values(array_filter($curr, fn($x) => $x !== $targetId));
                    $isSaved = false;
                } else {
                    $curr[] = $targetId;
                    $isSaved = true;
                }
                $u['savedMemberIds'] = $curr;
                $savedIds = $curr;
                $updatedUser = $u;
                break;
            }
        }
        unset($u);
        save_state($state);
        $publicUser = $updatedUser;
        unset($publicUser['passwordHash']);

        echo json_encode([
            'status' => 'ok',
            'saved' => $isSaved,
            'savedMemberIds' => $savedIds,
            'user' => $publicUser,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'change_password') {
        $actingUser = require_auth($state);
        $currentPassword = (string)($payload['currentPassword'] ?? '');
        $newPassword = (string)($payload['newPassword'] ?? '');

        if ($currentPassword === '' || strlen($newPassword) < 8) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Kata sandi lama wajib diisi dan kata sandi baru minimal 8 karakter.']);
            exit;
        }
        if ($newPassword === $currentPassword || strtolower($newPassword) === 'gmedia123') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Kata sandi baru harus berbeda dari kata sandi lama dan tidak boleh memakai kata sandi default.']);
            exit;
        }
        $storedHash = (string)($actingUser['passwordHash'] ?? '');
        if ($storedHash === '' || !password_verify($currentPassword, $storedHash)) {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Kata sandi lama yang Anda masukkan salah.']);
            exit;
        }

        $updatedUser = null;
        foreach ($state['users'] as &$u) {
            if ((string)($u['id'] ?? '') === (string)$actingUser['id']) {
                $u['passwordHash'] = password_hash($newPassword, PASSWORD_DEFAULT);
                $u['mustChangePassword'] = false;
                $u['passwordChanged'] = true;
                $updatedUser = $u;
                break;
            }
        }
        unset($u);
        save_state($state);

        $publicUser = $updatedUser ?? $actingUser;
        $publicUser['mustChangePassword'] = false;
        unset($publicUser['passwordHash']);
        echo json_encode([
            'status' => 'ok',
            'message' => 'Kata sandi berhasil diperbarui.',
            'user' => $publicUser,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'reset_password_verify') {
        if (!check_rate_limit('reset_pw', 5, 600)) {
            http_response_code(429);
            echo json_encode(['status' => 'error', 'message' => 'Terlalu banyak percobaan reset kata sandi. Silakan coba lagi dalam 10 menit.']);
            exit;
        }
        $email = normalize_email_alias(clean_text((string)($payload['email'] ?? ''), 120));
        $phone = preg_replace('/\D+/', '', (string)($payload['phoneWhatsapp'] ?? ''));
        $newPassword = (string)($payload['newPassword'] ?? '');

        if ($email === '' || strlen($phone) < 8 || strlen($newPassword) < 8) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Email, nomor WhatsApp terdaftar, dan kata sandi baru (minimal 8 karakter) wajib diisi.']);
            exit;
        }
        if (strtolower($newPassword) === 'gmedia123') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Kata sandi baru tidak boleh menggunakan kata sandi default.']);
            exit;
        }

        $tailInput = substr($phone, -8);
        $matched = false;
        foreach ($state['users'] as &$u) {
            if (strtolower((string)($u['email'] ?? '')) === $email && ($u['role'] ?? 'member') === 'member') {
                $storedPhone = preg_replace('/\D+/', '', (string)($u['phoneWhatsapp'] ?? ''));
                if ($storedPhone !== '' && strlen($storedPhone) >= 8 && substr($storedPhone, -8) === $tailInput) {
                    $u['passwordHash'] = password_hash($newPassword, PASSWORD_DEFAULT);
                    $u['mustChangePassword'] = false;
                    $u['passwordChanged'] = true;
                    $matched = true;
                }
                break;
            }
        }
        unset($u);

        if (!$matched) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Email dan nomor WhatsApp tidak cocok dengan data member. Hubungi Admin jika nomor WA belum terdaftar.']);
            exit;
        }
        save_state($state);
        echo json_encode([
            'status' => 'ok',
            'message' => 'Kata sandi berhasil direset! Silakan masuk menggunakan kata sandi baru Anda.',
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    if ($action === 'admin_reset_password') {
        $actingUser = require_role($state, ['admin', 'super_admin']);
        $targetId = clean_text((string)($payload['userId'] ?? ''), 80);
        $tempPw = (string)($payload['newPassword'] ?? 'gmedia123');
        if ($targetId === '' || strlen($tempPw) < 8) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID akun dan kata sandi sementara (min. 8 karakter) wajib valid.']);
            exit;
        }
        $targetName = '';
        $found = false;
        foreach ($state['users'] as &$u) {
            if ((string)($u['id'] ?? '') === $targetId) {
                if (($u['role'] ?? 'member') === 'super_admin' && $actingUser['role'] !== 'super_admin') {
                    http_response_code(403);
                    echo json_encode(['status' => 'error', 'message' => 'Admin tidak dapat mereset kata sandi Super Admin.']);
                    exit;
                }
                $u['passwordHash'] = password_hash($tempPw, PASSWORD_DEFAULT);
                $u['mustChangePassword'] = true;
                $u['passwordChanged'] = false;
                $targetName = (string)($u['name'] ?? $u['email']);
                $found = true;
                break;
            }
        }
        unset($u);
        if (!$found) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Akun tidak ditemukan.']);
            exit;
        }
        save_state($state);
        echo json_encode([
            'status' => 'ok',
            'message' => "Kata sandi {$targetName} direset ke {$tempPw} (wajib ubah sandi saat login berikutnya).",
            'data' => scope_state_for_user($state, $actingUser),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Action tidak dikenali.']);
    exit;
}
