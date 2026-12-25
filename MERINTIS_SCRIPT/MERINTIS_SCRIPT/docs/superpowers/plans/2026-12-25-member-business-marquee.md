# Member Business Marquee Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display approved member businesses with their logos, category, city, tagline, founder, and website in a smooth, dual-row opposite-scrolling horizontal marquee on the landing page.

**Architecture:** Extract pure data normalization and row-splitting logic into `frontend/src/lib/member-businesses.ts` so it is unit-testable, add hardware-accelerated CSS marquee keyframes with hover-pause and reduced-motion support in `frontend/src/app/globals.css`, build the `MemberBusinessMarquee` client component that fetches public `submissions` from `/api/index.php` with graceful fallback, and mount it in `frontend/src/app/page.tsx`.

**Tech Stack:** Next.js 16.3.8, React 19.2.8, TypeScript 5, Tailwind CSS v4, `lucide-react`, Node built-in test runner (`node --test`) / `next build`.

**Spec:** [2026-12-25-member-business-marquee-design.md](file:///Users/afrinurhidayat/Downloads/MERINTIS_SCRIPT%20(2)%20-%20Salin/MERINTIS_SCRIPT/MERINTIS_SCRIPT/docs/superpowers/specs/2026-12-25-member-business-marquee-design.md)

## Global Constraints

- Frontend uses Next.js 16, React 19, Tailwind CSS v4, and `lucide-react` with zero new external animation dependencies.
- Public landing page must only render public business fields (`startupName`, `legalName`, `category`, `businessModel`, `city`, `tagline`, `logoUrl`, `website`, `founderName`) and never expose private contact fields (`whatsappBusiness`, `emailBusiness`, `ownerEmail`).
- CSS animation must use `transform: translate3d(...)`, pause on hover, include left/right edge fade, and respect `@media (prefers-reduced-motion: reduce)`.
- Do not modify `backend/database.sql` or add new backend endpoints.

## Review Focus

- **Empty or unreachable API response:** When `GET /api/index.php` fails, times out, or returns `0` approved submissions, the marquee must seamlessly render `FALLBACK_MEMBER_BUSINESSES` instead of an empty box.
- **Very few approved businesses (1–3 items):** `splitIntoMarqueeRows` must duplicate items sufficiently per track so the `-50%` translate loop never leaves blank whitespace on wide viewports.
- **Broken or missing `logoUrl`:** Cards without `logoUrl` or whose `<img>` fails to load (`onError`) must fall back cleanly to an initials badge without broken image icons.
- **Malformed or unsafe `website` URL:** Only `http://` and `https://` URLs (or bare domains normalized to `https://`) should render as clickable external links; `javascript:` or empty strings must not render links.
- **Long business names / taglines:** Cards must use `line-clamp` / `truncate` and fixed-width flex items (`shrink-0`) so one verbose entry never stretches or breaks the row height.

---

### Task 1: Data Normalization & Marquee Row Helpers

**Files:**
- Create: `frontend/src/lib/member-businesses.ts`
- Create: `frontend/src/lib/member-businesses.test.mjs`

**Interfaces:**
- Produces:
  - `export interface PublicMemberBusiness { id: string; name: string; legalName: string; category: string; city: string; tagline: string; logoUrl: string; websiteUrl: string; founderName: string; initials: string; colorClass: string; isVerified: boolean; }`
  - `export const FALLBACK_MEMBER_BUSINESSES: PublicMemberBusiness[]`
  - `export function normalizeApprovedBusinesses(rawSubmissions: unknown): PublicMemberBusiness[]`
  - `export function splitIntoMarqueeRows(items: PublicMemberBusiness[], minPerTrack?: number): { topRow: PublicMemberBusiness[]; bottomRow: PublicMemberBusiness[] }`

- [ ] **Step 1: Write the failing test in `frontend/src/lib/member-businesses.test.mjs`**

```javascript
import test from "node:test";
import assert from "node:assert/strict";
import {
  FALLBACK_MEMBER_BUSINESSES,
  normalizeApprovedBusinesses,
  splitIntoMarqueeRows,
} from "./member-businesses.ts";

test("filters only approved submissions and strips unsafe/private fields", () => {
  const result = normalizeApprovedBusinesses([
    {
      id: "sub-1",
      status: "approved",
      startupName: "Peduly",
      legalName: "PT. Peduly Gotong Royong",
      category: "Teknologi, Software & AI",
      city: "Surabaya",
      tagline: "Platform donasi transparan",
      logoUrl: "https://example.com/logo.png",
      website: "peduly.com",
      founderName: "Budi",
      whatsappBusiness: "08123456789",
    },
    { id: "sub-2", status: "pending", startupName: "Pending Co" },
    { id: "sub-3", status: "approved", startupName: "BadLink", website: "javascript:alert(1)" },
  ]);

  assert.equal(result.length, 2);
  assert.equal(result[0].name, "Peduly");
  assert.equal(result[0].websiteUrl, "https://peduly.com");
  assert.equal("whatsappBusiness" in result[0], false);
  assert.equal(result[1].websiteUrl, "");
  assert.equal(result[1].initials, "BA");
});

test("splitIntoMarqueeRows pads small lists so each track has at least minPerTrack items", () => {
  const { topRow, bottomRow } = splitIntoMarqueeRows(FALLBACK_MEMBER_BUSINESSES.slice(0, 2), 6);
  assert.ok(topRow.length >= 6);
  assert.ok(bottomRow.length >= 6);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types --test frontend/src/lib/member-businesses.test.mjs`
Expected: FAIL with module not found (`member-businesses.ts`).

- [ ] **Step 3: Implement `frontend/src/lib/member-businesses.ts`**

Implement `PublicMemberBusiness`, `FALLBACK_MEMBER_BUSINESSES` (6 curated businesses matching `frontend/src/app/business/page.tsx`), `normalizeApprovedBusinesses(rawSubmissions: unknown): PublicMemberBusiness[]`, and `splitIntoMarqueeRows(items: PublicMemberBusiness[], minPerTrack = 6)`. Include deterministic initials/color generation and safe `http(s)` URL normalization (`normalizeWebsiteUrl`).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --experimental-strip-types --test frontend/src/lib/member-businesses.test.mjs`
Expected: PASS (all tests green).

---

### Task 2: CSS Marquee Keyframes & Edge Fade

**Files:**
- Modify: `frontend/src/app/globals.css:150-164`

**Interfaces:**
- Produces: CSS classes `.marquee-mask`, `.marquee-track-left`, `.marquee-track-right`, hover pause on `.marquee-group:hover`, and `@media (prefers-reduced-motion: reduce)` override.

- [ ] **Step 1: Add marquee keyframes and utility classes to `frontend/src/app/globals.css`**

Add `@keyframes marquee-left` (`translate3d(0, 0, 0)` to `translate3d(-50%, 0, 0)`), `@keyframes marquee-right` (`translate3d(-50%, 0, 0)` to `translate3d(0, 0, 0)`), `.marquee-track-left` (42s linear infinite), `.marquee-track-right` (46s linear infinite), `.marquee-group:hover .marquee-track-left, .marquee-group:hover .marquee-track-right { animation-play-state: paused; }`, `.marquee-mask` with horizontal `mask-image` fade, and `@media (prefers-reduced-motion: reduce)` disabling animation and enabling `overflow-x: auto`.

- [ ] **Step 2: Verify CSS syntax compiles cleanly**

Run: `npm --prefix frontend run build` (or check in Task 4 after component integration).

---

### Task 3: `MemberBusinessMarquee` Component & Landing Page Integration

**Files:**
- Create: `frontend/src/components/MemberBusinessMarquee.tsx`
- Modify: `frontend/src/app/page.tsx`

**Interfaces:**
- Consumes: `PublicMemberBusiness`, `FALLBACK_MEMBER_BUSINESSES`, `normalizeApprovedBusinesses`, `splitIntoMarqueeRows` from `@/lib/member-businesses` and CSS classes from `globals.css`.
- Produces: `export default function MemberBusinessMarquee()` mounted inside `Home()` in `frontend/src/app/page.tsx`.

- [ ] **Step 1: Create `frontend/src/components/MemberBusinessMarquee.tsx`**

Implement `"use client"` component:
- Fetches `${process.env.NEXT_PUBLIC_API_URL || "/api/index.php"}` in `useEffect` (with `AbortController` cleanup) and extracts `data?.data?.submissions ?? data?.submissions`.
- Uses `normalizeApprovedBusinesses` and falls back to `FALLBACK_MEMBER_BUSINESSES` if empty or fetch fails.
- Renders section header ("Ekosistem Bisnis Member", count badge, and `<Link href="/business">Lihat Semua →</Link>`).
- Renders `topRow` (duplicated `[...topRow, ...topRow]` inside `.marquee-track-left`) and `bottomRow` (duplicated `[...bottomRow, ...bottomRow]` inside `.marquee-track-right`), each wrapped in `.marquee-group` and `.marquee-mask`.
- Each card (`w-[300px] sm:w-[340px] shrink-0`) shows:
  - Logo (`<img>` with `onError` state falling back to initials badge)
  - Business name + verified badge (`CheckCircle2`) + `legalName`
  - Category + city pill
  - `tagline` (`line-clamp-2`)
  - Founder name + optional external website link (`ExternalLink`)

- [ ] **Step 2: Mount `<MemberBusinessMarquee />` in `frontend/src/app/page.tsx`**

Import `MemberBusinessMarquee` from `@/components/MemberBusinessMarquee` and render it in `Home()` right after `<MetricsBar />`.

- [ ] **Step 3: Run tests, typecheck, and production build**

Run:
- `node --experimental-strip-types --test frontend/src/lib/member-businesses.test.mjs`
- `npm --prefix frontend run lint`
- `npm --prefix frontend run build`

Expected: All unit tests pass, lint passes without errors, and `next build` succeeds cleanly.
