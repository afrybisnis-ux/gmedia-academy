# Business Portfolio Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a dedicated per-business portfolio showcase page (`/business/portfolio/?id=<id>`) with project gallery uploads, member endorsements, and server-enforced "member login dulu" contact privacy directly in `public_html/`.

**Architecture:** Extend `public_html/api/index.php` (synced to `backend/api/index.php`) with server-side PII stripping on `submissions` for guests, extended portfolio fields on `submit_business`, `upload_portfolio_image`, and `add_endorsement`/`delete_endorsement`. Ship `/business/portfolio/` as a self-contained static page (`index.html`, `portfolio.css`, `portfolio.js`) plus a lightweight `bridge.js` injected into `public_html/business/index.html` and `public_html/akun/index.html` so existing compiled Next.js bundles in `public_html/_next/` remain untouched.

**Tech Stack:** PHP 8+ (JSON persistence `database_real.json`), Vanilla ES2020 JavaScript + CSS (matching `public_html/` zinc/slate + `#0f3d64` design system), Service Worker (`public_html/sw.js`).

**Spec:** `MERINTIS_SCRIPT/MERINTIS_SCRIPT/docs/superpowers/specs/2026-12-23-business-portfolio-showcase-design.md`

## Global Constraints

- **No `frontend/` rebuild:** Never run `npm run build` in `frontend/` or overwrite `public_html/_next/`; all frontend work lives in `public_html/business/portfolio/` plus minimal script tags in `public_html/business/index.html` and `public_html/akun/index.html`.
- **Static cPanel URL format:** Portfolio page uses `/business/portfolio/?id=<businessId>` (no dynamic `[slug]` route).
- **Member-login-first privacy:** `whatsappBusiness`, `emailBusiness`, and `ownerEmail` on `submissions` must be stripped server-side for `guest` (`$currentUser === null`); contact, B2B collab, and endorsement actions require an active logged-in session.
- **Content limits:** Max `6` `catalogItems`, max `6` `portfolioItems`, max `4` `highlights` (@ 80 chars), `tagline` max 140 chars, `teamSize` max 40 chars, `foundedYear` 4-digit optional, endorsement `message` 10–300 chars, portfolio image upload max `2 MB` (JPEG/PNG/WebP only).
- **Admin role check:** Always check `['admin', 'super_admin']` (with underscore).
- **Backend sync & PWA cache:** Keep `backend/api/index.php` synced with `public_html/api/index.php`, and bump `CACHE_NAME` in `public_html/sw.js` to `"gmedia-pwa-v19"`.
- **UI Language:** Bahasa Indonesia throughout.

## Review Focus

1. **Guest PII leak via API:** Unauthenticated `GET /api/index.php` must strip `whatsappBusiness`, `emailBusiness`, and `ownerEmail` from every item in `submissions` (tested in Task 1).
2. **Endorsement preservation on business edit:** Calling `submit_business` with an existing `id` must retain existing `endorsements` instead of overwriting them with `[]` (tested in Task 1).
3. **Malicious/oversized portfolio image upload:** Sending > 2 MB or non-image bytes with a fake `data:image/png;base64,` prefix to `upload_portfolio_image` must return HTTP 400 and write no file (tested in Task 1).
4. **Self-endorsement & duplicate endorsement:** Endorsing one's own business must return HTTP 403; endorsing the same business twice by the same member must update the existing endorsement rather than duplicating it (tested in Task 2).
5. **Missing/unknown `?id=` or empty portfolio sections:** Opening `/business/portfolio/` with no `id`, an unknown `id`, or a business with empty `catalogItems`/`portfolioItems`/`endorsements` must render clean Bahasa Indonesia fallback UI without console errors (tested in Task 3).

---

### Task 1: Backend Privacy Gate, Extended Portfolio Fields & Image Upload

**Files:**
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/api/index.php` (around lines 707-725, 791-825, 1524-1730)
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php`

**Interfaces:**
- Consumes: Existing `get_session_user`, `require_auth`, `clean_text`, `sanitize_http_url`, `generate_secure_id`, `save_state`, `scope_state_for_user` in `public_html/api/index.php`.
- Produces:
  - `scope_state_for_user(array $state, ?array $currentUser): array` — strips `whatsappBusiness`, `emailBusiness`, `ownerEmail` from `submissions` when `$currentUser === null`.
  - `save_portfolio_image_data_url(string $rawImg, string $userId): array` — validates JPEG/PNG/WebP <= 2 MB via `getimagesizefromstring`, saves under `dirname(__DIR__) . '/uploads/portfolio/'`, returns `['ok' => true, 'url' => '/uploads/portfolio/<file>']` or `['ok' => false, 'code' => int, 'message' => string]`.
  - `POST /api/index.php` action `upload_portfolio_image` (`imageBase64`) -> `{ status: "ok", imageUrl: string }`.
  - `POST /api/index.php` action `submit_business` / `create_submission` — accepts & persists `tagline`, `foundedYear`, `teamSize`, `highlights` (max 4), `portfolioItems` (max 6), preserves `endorsements`, checks admin role `['admin', 'super_admin']`.

- [ ] **Step 1: Write the failing PHP API test script**

Create `MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php` that boots a temporary PHP built-in server against `public_html` using an isolated temp copy of `database_real.json` (or clean test state via curl + cookie jar) and asserts:
```php
// 1. Guest GET /api/index.php strips whatsappBusiness, emailBusiness, ownerEmail from all submissions
// 2. Member login + submit_business saves tagline, foundedYear, teamSize, highlights (capped at 4), portfolioItems (capped at 6)
// 3. Re-editing the same business via submit_business preserves existing endorsements
// 4. upload_portfolio_image rejects invalid/non-image base64 and >2MB payload with HTTP 400
// 5. upload_portfolio_image accepts valid tiny PNG data URL and returns HTTP 200 with imageUrl starting with /uploads/portfolio/
```

- [ ] **Step 2: Run test script to verify it fails**

Run: `php "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php"`
Expected: FAIL (guest sees `whatsappBusiness`/`ownerEmail`, `upload_portfolio_image` unsupported, new portfolio fields not persisted).

- [ ] **Step 3: Implement privacy stripping, `save_portfolio_image_data_url`, `upload_portfolio_image`, and extended `submit_business` in `public_html/api/index.php`**

- In `scope_state_for_user` (`else` / guest branch, around line 718): map over approved `$clean['submissions']` and set `'whatsappBusiness' => ''`, `'emailBusiness' => ''`, `'ownerEmail' => ''`.
- Add `save_portfolio_image_data_url(string $rawImg, string $userId): array` right after `save_business_logo_data_url` (line 823), enforcing `2 * 1024 * 1024` max bytes, `IMAGETYPE_PNG | IMAGETYPE_JPEG | IMAGETYPE_WEBP`, writing to `dirname(__DIR__) . '/uploads/portfolio'` with `uploads/.htaccess` guard, returning `'/uploads/portfolio/' . $filename`.
- Add `if ($action === 'upload_portfolio_image')` right after `upload_business_logo` (line 1536) calling `require_auth($state)` and `save_portfolio_image_data_url`.
- In `submit_business` / `create_submission` (lines 1569-1730):
  - Parse & sanitize `tagline` (max 140), `foundedYear` (regex `/^\d{4}$/` or `''`), `teamSize` (max 40), `highlights` (array slice max 4, `clean_text` max 80, drop empty), `portfolioItems` (array slice max 6; each has `id` via `clean_text` or `generate_secure_id('pf')`, `title` max 120 required, `clientName` max 100, `year` max 10, `resultSummary` max 280, `imageUrl` max 255 allowing `/uploads/portfolio/...` or `sanitize_http_url`, `projectUrl` via `sanitize_http_url`).
  - Fix `$isAdmin` check to `in_array($actingUser['role'] ?? '', ['admin', 'super_admin'], true)` in both `submit_business` and `delete_business`.
  - On update: preserve `$existingItem['endorsements']` (initialize to `[]` if missing); on create: set `'endorsements' => []`.

- [ ] **Step 4: Run test script to verify Task 1 tests pass**

Run: `php "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php"`
Expected: PASS (all 5 assertions green, test uploaded file cleaned up).

- [ ] **Step 5: Commit**

```bash
git add "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/api/index.php" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php"
git commit -m "feat(api): add guest PII gate, portfolio fields, and portfolio image upload"
```

---

### Task 2: Backend Endorsement Actions & Sync to `backend/api/index.php`

**Files:**
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/api/index.php`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/api/index.php` (sync exact copy from `public_html/api/index.php`)
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php`

**Interfaces:**
- Consumes: `submissions` array with `endorsements` field from Task 1.
- Produces:
  - `POST /api/index.php` action `add_endorsement` (`businessId: string`, `message: string` 10–300 chars) -> `{ status: "ok", endorsement: object, data: scopedState }`.
  - `POST /api/index.php` action `delete_endorsement` (`businessId: string`, `endorsementId: string`) -> `{ status: "ok", deleted: bool, data: scopedState }`.

- [ ] **Step 1: Add failing endorsement tests to `tests/test_portfolio_api.php`**

Append assertions covering:
```php
// 6. Owner calling add_endorsement on their own business returns HTTP 403
// 7. Another member calling add_endorsement with <10 chars returns HTTP 400
// 8. Another member calling add_endorsement with valid message returns HTTP 200 and stores authorUserId/authorName/authorCompany
// 9. Same member calling add_endorsement a second time updates existing entry (count remains 1)
// 10. Third unrelated member calling delete_endorsement returns HTTP 403
// 11. Author (or business owner / admin) calling delete_endorsement returns HTTP 200 and removes entry
```

- [ ] **Step 2: Run test script to verify new endorsement tests fail**

Run: `php "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php"`
Expected: FAIL on assertions 6–11.

- [ ] **Step 3: Implement `add_endorsement` and `delete_endorsement` in `public_html/api/index.php`, then sync to `backend/api/index.php`**

- `add_endorsement`:
  - `require_auth($state)`.
  - Validate `businessId` non-empty and `message` length 10–300 after `clean_text`.
  - Locate target submission with `status === 'approved'` (404 if not found).
  - Block self-endorsement if `ownerId === actingUser.id` or `strtolower(ownerEmail) === strtolower(actingUser.email)` (HTTP 403).
  - Upsert by `authorUserId === actingUser.id` with `id` (`generate_secure_id('end')` on create), `authorUserId`, `authorName`, `authorCompany`, `message`, `createdAt` (`date('d M Y')`).
  - `save_state($state)` and return scoped state.
- `delete_endorsement`:
  - `require_auth($state)`.
  - Locate target business & endorsement (404 if missing).
  - Authorize if `authorUserId === actingUser.id` OR user is business owner OR `in_array($actingUser['role'], ['admin', 'super_admin'], true)` (else HTTP 403).
  - Remove endorsement, `save_state($state)`, return scoped state.
- Copy `public_html/api/index.php` to `backend/api/index.php` so both stay identical.

- [ ] **Step 4: Run test script and verify diff sync**

Run: `php "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php" && diff -q "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/api/index.php" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/api/index.php"`
Expected: PASS (all 11 assertions green, zero diff between the two `api/index.php` files).

- [ ] **Step 5: Commit**

```bash
git add "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/api/index.php" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/backend/api/index.php" "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php"
git commit -m "feat(api): add business endorsement endpoints and sync backend api"
```

---

### Task 3: Standalone Business Portfolio Page (`public_html/business/portfolio/`)

**Files:**
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/index.html`
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/portfolio.css`
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/portfolio.js`

**Interfaces:**
- Consumes:
  - `GET /api/index.php` (`{ currentUser, data: { submissions, founders, users } }`)
  - `POST /api/index.php` actions: `submit_business`, `upload_portfolio_image`, `add_endorsement`, `delete_endorsement`, `create_collab`
- Produces:
  - Public/Member route `/business/portfolio/?id=<businessId>` (and optional `&edit=1` query flag to open the owner editor modal immediately).

- [ ] **Step 1: Create `public_html/business/portfolio/index.html` and `portfolio.css`**

- Clean responsive shell matching GMEDIA Academy / MERINTIS (`#0f3d64` primary accent, zinc/slate surfaces, sticky top navbar with brand logo `/gmedia-navbar-logo.png`, back link to `/business/`, and login/account shortcut).
- Semantic containers for: Loading state, Not-Found state (`ID tidak ditemukan` + button back to `/business/`), Hero card, Action bar (member vs guest gate), Tentang Usaha & Traksi, Katalog Produk/Layanan, Galeri Proyek & Studi Kasus, Endorsement section, plus modal mounts for **Edit Portofolio Usaha** and **Ajukan Kolaborasi B2B**, and toast notification bar.

- [ ] **Step 2: Implement `public_html/business/portfolio/portfolio.js`**

- Read `id` and `edit` from `URLSearchParams`.
- Fetch `GET /api/index.php` with `credentials: 'include'`.
- Resolve `business` from `data.submissions` by `id` (fallback: clean not-found card if missing/invalid).
- Escape all user-supplied strings safely (`escapeHtml` / `textContent`) to prevent XSS.
- **Guest vs Member UI:**
  - If `!currentUser`: hide WA/Email contact buttons, show clear login banner **"Masuk sebagai Member untuk Melihat Kontak Bisnis & Mengajukan Kolaborasi"** linking to `/login/`, and disable endorsement submission.
  - If `currentUser`: show **"Ajukan Kolaborasi B2B"** (opens modal submitting `create_collab` with `collabType`, `roleOffered`, `ideaSummary`), **"Hubungi WA Bisnis"** (normalizes `08...` -> `https://wa.me/62...` when `whatsappBusiness` exists), and Website/IG/TikTok links.
- **Bagikan Link:** Copies `window.location.origin + '/business/portfolio/?id=' + encodeURIComponent(business.id)` with toast confirmation.
- **Owner/Admin Editor Modal:** Triggered by **"Edit Portofolio Usaha"** button (or `&edit=1` when owner/admin). Allows editing `tagline`, `foundedYear`, `teamSize`, `highlights` (up to 4), `catalogItems` (up to 6), and `portfolioItems` (up to 6, with file input uploading via `upload_portfolio_image` and previewing thumbnail), then saves via `submit_business` and re-renders.
- **Endorsement Section:** Renders `business.endorsements` list; shows form for logged-in non-owners calling `add_endorsement`; shows delete button for endorsement author, business owner, or `admin`/`super_admin` calling `delete_endorsement`.

- [ ] **Step 3: Verify locally against PHP built-in server**

Run:
```bash
php -S 127.0.0.1:8787 -t "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html" >/tmp/merintis_php.log 2>&1 &
SERVER_PID=$!
sleep 1
curl -s -o /dev/null -w "%{http_code}\n" "http://127.0.0.1:8787/business/portfolio/"
curl -s "http://127.0.0.1:8787/business/portfolio/portfolio.js" | head -n 5
kill $SERVER_PID
```
Expected: HTTP `200` for `/business/portfolio/` and valid JS served without syntax errors (`node --check "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/portfolio.js"` exits 0).

- [ ] **Step 4: Commit**

```bash
git add "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/"
git commit -m "feat(portfolio): add standalone business portfolio showcase page and editor"
```

---

### Task 4: Non-Destructive Integration Bridges (`/business/`, `/akun/`) & PWA Cache Bump

**Files:**
- Create: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/bridge.js`
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/index.html` (append `<script src="/business/portfolio/bridge.js" defer></script>` before `</body>`)
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/akun/index.html` (append `<script src="/business/portfolio/bridge.js" defer></script>` before `</body>`)
- Modify: `MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/sw.js:1` (bump `CACHE_NAME` to `"gmedia-pwa-v19"`)

**Interfaces:**
- Consumes: `GET /api/index.php` (`currentUser`, `data.submissions`) and `/business/portfolio/?id=<id>` from Task 3.
- Produces:
  - **"Lihat Portofolio"** links injected non-destructively onto business cards/modals on `/business/`.
  - **"Kelola Portofolio Bisnis Saya"** shortcut button injected on `/akun/` linking to the logged-in user's primary business `/business/portfolio/?id=<id>&edit=1` (or `/business/` if they haven't registered a business yet).

- [ ] **Step 1: Implement `public_html/business/portfolio/bridge.js`**

- Fetch `GET /api/index.php` once on page load (`credentials: 'include'`), build a lookup map of approved `submissions` by normalized `startupName` / `companyName`.
- On `/business/`: observe DOM updates (`MutationObserver`, debounced, idempotent via `data-portfolio-linked="1"`) to match rendered business cards/modals to their `submission.id` and insert a clean **"Lihat Portofolio →"** anchor linking to `/business/portfolio/?id=<id>`.
- On `/akun/`: insert a single idempotent **"Kelola Portofolio Bisnis Saya"** card/button linking to the user's primary business `/business/portfolio/?id=<primaryId>&edit=1` (or `/business/` if none).

- [ ] **Step 2: Wire `bridge.js` into `public_html/business/index.html`, `public_html/akun/index.html`, and bump `public_html/sw.js`**

- Add `<script src="/business/portfolio/bridge.js" defer></script>` before `</body>` in `public_html/business/index.html` and `public_html/akun/index.html`.
- Update line 1 of `public_html/sw.js`: `const CACHE_NAME = "gmedia-pwa-v19";`.

- [ ] **Step 3: Run full verification suite**

Run:
```bash
node --check "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/portfolio.js" && \
node --check "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/bridge.js" && \
php -l "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/api/index.php" && \
php "MERINTIS_SCRIPT/MERINTIS_SCRIPT/tests/test_portfolio_api.php" && \
git status --short
```
Expected: All syntax checks pass, all 11 API tests pass, and zero files under `public_html/_next/` are modified.

- [ ] **Step 4: Commit**

```bash
git add "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/portfolio/bridge.js" \
        "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/business/index.html" \
        "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/akun/index.html" \
        "MERINTIS_SCRIPT/MERINTIS_SCRIPT/public_html/sw.js"
git commit -m "feat(portfolio): add business/akun navigation bridges and bump sw cache"
```
