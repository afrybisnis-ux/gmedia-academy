"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Search,
  X,
} from "lucide-react";
import {
  FALLBACK_MEMBER_BUSINESSES,
  normalizeApprovedBusinesses,
  splitIntoMarqueeRows,
  type PublicMemberBusiness,
} from "@/lib/member-businesses";

function BusinessLogo({ business }: { business: PublicMemberBusiness }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (business.logoUrl && !imgFailed) {
    return (
      <div className="w-11 h-11 rounded-xl border border-zinc-200 bg-white overflow-hidden shrink-0 flex items-center justify-center p-1 shadow-xs">
        <img
          src={business.logoUrl}
          alt={`Logo ${business.name}`}
          className="w-full h-full object-contain rounded-lg"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`w-11 h-11 rounded-xl ${business.colorClass} text-white font-bold text-sm shrink-0 flex items-center justify-center shadow-xs`}
      aria-hidden="true"
    >
      {business.initials}
    </div>
  );
}

function BusinessMarqueeCard({
  business,
}: {
  business: PublicMemberBusiness;
}) {
  return (
    <article className="w-[276px] sm:w-[336px] shrink-0 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs hover:border-zinc-300 hover:shadow-md transition-[transform,border-color,box-shadow] duration-180 ease-out flex flex-col justify-between gap-3">
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <BusinessLogo business={business} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-semibold text-zinc-950 truncate">
                {business.name}
              </h3>
              {business.isVerified && (
                <CheckCircle2
                  className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                  strokeWidth={2}
                />
              )}
            </div>
            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
              {business.legalName || business.category}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200/80 max-w-[180px] truncate">
            <Building2 className="w-3 h-3 text-zinc-500 shrink-0" strokeWidth={1.5} />
            <span className="truncate">{business.category}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-50 text-zinc-600 border border-zinc-200/70">
            <MapPin className="w-3 h-3 text-zinc-400 shrink-0" strokeWidth={1.5} />
            <span>{business.city}</span>
          </span>
        </div>

        <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2 min-h-[2.4rem]">
          {business.tagline}
        </p>
      </div>

      <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-zinc-500 truncate">
          Oleh <span className="font-medium text-zinc-800">{business.founderName}</span>
        </span>
        {business.websiteUrl ? (
          <a
            href={business.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-blue-600 shrink-0 transition-colors"
          >
            <span>Website</span>
            <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
          </a>
        ) : (
          <Link
            href="/business"
            className="inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-zinc-950 shrink-0 transition-colors"
          >
            <span>Direktori</span>
            <ArrowUpRight className="w-3 h-3" strokeWidth={1.75} />
          </Link>
        )}
      </div>
    </article>
  );
}

export default function MemberBusinessMarquee() {
  const [businesses, setBusinesses] = useState<PublicMemberBusiness[]>(
    FALLBACK_MEMBER_BUSINESSES
  );
  const [isLiveCount, setIsLiveCount] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api/index.php";

    async function loadMemberBusinesses() {
      try {
        const res = await fetch(apiUrl, {
          method: "GET",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return;
        const payload = await res.json();
        const rawSubmissions =
          payload?.data?.submissions ?? payload?.submissions ?? [];
        const normalized = normalizeApprovedBusinesses(rawSubmissions);
        if (normalized.length > 0) {
          setBusinesses(normalized);
          setIsLiveCount(true);
        }
      } catch {
        // Keep fallback businesses when API is unavailable or aborted
      }
    }

    loadMemberBusinesses();
    return () => controller.abort();
  }, []);

  const trimmedQuery = query.trim().toLowerCase();
  const filteredBusinesses = useMemo(() => {
    if (!trimmedQuery) return businesses;
    return businesses.filter((b) =>
      [b.name, b.legalName, b.category, b.city, b.tagline, b.founderName]
        .join(" ")
        .toLowerCase()
        .includes(trimmedQuery)
    );
  }, [businesses, trimmedQuery]);

  const { topRow, bottomRow } = useMemo(
    () => splitIntoMarqueeRows(businesses, 6),
    [businesses]
  );

  return (
    <section
      id="bisnis-member"
      className="py-16 bg-white border-b border-zinc-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Ekosistem Bisnis Member</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 mt-2">
              Usaha &amp; Startup yang Dibangun Bersama Komunitas
            </h2>
            <p className="text-sm text-zinc-600 mt-1.5 max-w-2xl">
              {trimmedQuery
                ? `Menampilkan ${filteredBusinesses.length} bisnis cocok untuk "${query.trim()}"`
                : isLiveCount
                  ? `${businesses.length} bisnis member terkurasi yang aktif berkolaborasi dan membuka peluang kemitraan.`
                  : "Contoh portofolio usaha terkurasi dari member aktif lintas sektor di Indonesia."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari bisnis, kategori, kota..."
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="search"
                aria-label="Cari bisnis member"
                className="w-full text-base sm:text-sm min-h-[44px] sm:min-h-[40px] bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-9 py-2 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-blue-600 focus:bg-white transition-[border-color,background-color,box-shadow] duration-160 ease-out"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-800"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              )}
            </div>
            <Link
              href="/business"
              className="btn-secondary !py-2.5 !px-4 !text-xs self-start sm:self-auto shrink-0"
            >
              <span>Lihat Direktori Bisnis</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>

      {trimmedQuery ? (
        <div className="max-w-7xl mx-auto px-6">
          {filteredBusinesses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center">
              <p className="text-sm text-zinc-600 mb-3">
                Tidak ada bisnis yang cocok dengan kata kunci &ldquo;{query.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="btn-secondary !py-2 !px-4 !text-xs"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 [&>article]:w-full">
              {filteredBusinesses.map((business) => (
                <BusinessMarqueeCard key={business.id} business={business} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="marquee-group marquee-mask">
            <div className="marquee-track-left gap-4 py-1">
              {[0, 1].map((copyIdx) => (
                <div
                  key={`top-${copyIdx}`}
                  className="flex gap-4 shrink-0"
                  aria-hidden={copyIdx === 1}
                >
                  {topRow.map((business, idx) => (
                    <BusinessMarqueeCard
                      key={`top-${copyIdx}-${business.id}-${idx}`}
                      business={business}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="marquee-group marquee-mask">
            <div className="marquee-track-right gap-4 py-1">
              {[0, 1].map((copyIdx) => (
                <div
                  key={`bottom-${copyIdx}`}
                  className="flex gap-4 shrink-0"
                  aria-hidden={copyIdx === 1}
                >
                  {bottomRow.map((business, idx) => (
                    <BusinessMarqueeCard
                      key={`bottom-${copyIdx}-${business.id}-${idx}`}
                      business={business}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
