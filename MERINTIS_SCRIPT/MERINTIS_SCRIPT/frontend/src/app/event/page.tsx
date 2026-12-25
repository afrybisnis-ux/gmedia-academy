"use client";

import { useState } from "react";
import Link from "next/link";
import CommunityLayout from "@/components/CommunityLayout";
import {
  Calendar,
  Handshake,
  MessageCircle,
  MapPin,
  Clock,
  Plus,
  ChevronDown,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";

type EventCategory = "all" | "pelatihan" | "business_matching" | "kopdar";

interface TrainingEventItem {
  id: string;
  title: string;
  category: Exclude<EventCategory, "all">;
  categoryLabel: string;
  batchName: string;
  format: "offline" | "online";
  city: string;
  location: string;
  date: string;
  time: string;
  slots: string;
  isMemberOnly: boolean;
}

const UPCOMING_EVENTS: TrainingEventItem[] = [
  {
    id: "ev-1",
    title: "Pelatihan Skala Operasional & Manajemen Arus Kas UMKM",
    category: "pelatihan",
    categoryLabel: "Pelatihan & Workshop",
    batchName: "Batch Pelatihan Q4 2026",
    format: "offline",
    city: "Surabaya",
    location: "Ruang Pelatihan Titik Temu, Surabaya Barat",
    date: "Sabtu, 14 November 2026",
    time: "09:30 - 15:00 WIB",
    slots: "18 Kuota Tersedia",
    isMemberOnly: true,
  },
  {
    id: "ev-2",
    title: "Sesi Business Matching B2B: Pertemuan Supplier, Vendor & Distributor",
    category: "business_matching",
    categoryLabel: "Business Matching",
    batchName: "Temu Bisnis Lintas Sektor",
    format: "offline",
    city: "Jakarta",
    location: "Ruang Temu Bisnis Kemang, Jakarta Selatan",
    date: "Minggu, 22 November 2026",
    time: "13:00 - 17:00 WIB",
    slots: "12 Slot Usaha Tersedia",
    isMemberOnly: false,
  },
  {
    id: "ev-3",
    title: "Workshop Legalitas PT/CV & Penyusunan Kontrak Kerja Sama B2B",
    category: "pelatihan",
    categoryLabel: "Pelatihan & Workshop",
    batchName: "Kelas Praktisi Online",
    format: "online",
    city: "Online",
    location: "Zoom / Google Meet",
    date: "Rabu, 26 November 2026",
    time: "19:30 - 21:00 WIB",
    slots: "Terbuka untuk Anggota",
    isMemberOnly: false,
  },
  {
    id: "ev-4",
    title: "Kopdar Pengusaha & Bedah Studi Kasus Penjualan B2B",
    category: "kopdar",
    categoryLabel: "Kopdar Pengusaha",
    batchName: "Chapter Yogyakarta",
    format: "offline",
    city: "Yogyakarta",
    location: "Pendopo Kemitraan Sleman, Yogyakarta",
    date: "Sabtu, 5 Desember 2026",
    time: "10:00 - 13:00 WIB",
    slots: "15 Kuota Tersedia",
    isMemberOnly: true,
  },
];

export default function EventPage() {
  const [selectedCity, setSelectedCity] = useState("Semua Kota");
  const [categoryFilter, setCategoryFilter] = useState<EventCategory>("all");
  const [filterFormat, setFilterFormat] = useState<"all" | "offline" | "online">("all");
  const [showEventModal, setShowEventModal] = useState(false);
  const [rsvpDone, setRsvpDone] = useState<string | null>(null);

  const filteredEvents = UPCOMING_EVENTS.filter((ev) => {
    const matchesCity = selectedCity === "Semua Kota" || ev.city === selectedCity;
    const matchesCategory = categoryFilter === "all" || ev.category === categoryFilter;
    const matchesFormat = filterFormat === "all" || ev.format === filterFormat;
    return matchesCity && matchesCategory && matchesFormat;
  });

  const resetFilters = () => {
    setSelectedCity("Semua Kota");
    setCategoryFilter("all");
    setFilterFormat("all");
  };

  const handleRsvp = (title: string) => {
    setRsvpDone(`Pendaftaran RSVP tercatat untuk: ${title}`);
    setTimeout(() => setRsvpDone(null), 3500);
  };

  return (
    <CommunityLayout>
      <div className="space-y-6">
        {/* Toast */}
        {rsvpDone && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center justify-between animate-slide-up">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {rsvpDone}
            </span>
            <button onClick={() => setRsvpDone(null)} className="text-emerald-600 hover:underline">
              Tutup
            </button>
          </div>
        )}

        {/* ───────── Header & City Dropdown ───────── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              PELATIHAN &amp; TEMU BISNIS
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 mt-0.5">
              Pelatihan &amp; Agenda Temu Bisnis
            </h1>
          </div>

          <div className="relative">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="appearance-none bg-white border border-zinc-200 text-xs font-semibold text-zinc-800 rounded-xl pl-3 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-zinc-950 shadow-2xs cursor-pointer"
            >
              <option value="Semua Kota">Semua Kota</option>
              <option value="Surabaya">Surabaya</option>
              <option value="Jakarta">Jakarta</option>
              <option value="Yogyakarta">Yogyakarta</option>
              <option value="Bandung">Bandung</option>
              <option value="Online">Online</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* ───────── Inisiatif Member Banner ───────── */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0f3d64] to-[#1e5b8d] text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
              USULAN AGENDA KOMUNITAS
            </div>
            <h3 className="text-base font-bold">Ingin Mengadakan Pelatihan atau Sesi Temu Bisnis?</h3>
            <p className="text-xs text-blue-100 mt-1">
              Anggota komunitas dapat mengusulkan topik kelas bisnis atau sesi business matching di kotanya.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowEventModal(!showEventModal)}
              className="bg-white text-[#0f3d64] hover:bg-blue-50 font-bold text-xs px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Usulkan Agenda
            </button>
          </div>
        </div>

        {/* Create Event Modal Form */}
        {showEventModal && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-bold text-zinc-950">Formulir Usulan Pelatihan / Temu Bisnis</h3>
              <button onClick={() => setShowEventModal(false)} className="text-xs text-zinc-400 hover:text-zinc-700">
                Batal
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">Judul Pelatihan / Agenda *</label>
                <input
                  type="text"
                  placeholder="Contoh: Business Matching F&B & Kemasan Bandung"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">Kota / Lokasi *</label>
                <input
                  type="text"
                  placeholder="Contoh: Ruang Pelatihan Mitra, Bandung"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={() => {
                setShowEventModal(false);
                setRsvpDone("Usulan agenda berhasil dikirim untuk ditinjau tim admin.");
              }}
              className="btn-primary !py-2 !px-4 !text-xs"
            >
              Kirim Usulan ke Admin
            </button>
          </div>
        )}

        {/* ───────── Category & Format Filter Switchers ───────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: "Semua Agenda" },
              { key: "pelatihan", label: "Pelatihan & Workshop" },
              { key: "business_matching", label: "Business Matching" },
              { key: "kopdar", label: "Kopdar Pengusaha" },
            ].map((cat) => (
              <button
                key={cat.key}
                onClick={() => setCategoryFilter(cat.key as EventCategory)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  categoryFilter === cat.key
                    ? "bg-[#0f3d64] text-white"
                    : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "offline", "online"] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFilterFormat(fmt)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filterFormat === fmt
                    ? "bg-zinc-950 text-white"
                    : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                {fmt === "all" ? "Semua Format" : fmt === "offline" ? "Offline" : "Online"}
              </button>
            ))}
          </div>
        </div>

        {/* ───────── Event List ───────── */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
            Jadwal Pelatihan &amp; Temu Bisnis ({filteredEvents.length})
          </h2>

          {filteredEvents.length === 0 ? (
            <div className="p-10 text-center bg-white border border-zinc-200 rounded-2xl shadow-2xs">
              <h3 className="text-sm font-bold text-zinc-950 mb-1">
                Belum Ada Agenda untuk Filter Ini
              </h3>
              <p className="text-xs text-zinc-500 mb-4">
                Coba ganti kota, kategori kegiatan, atau format acara untuk melihat jadwal lainnya.
              </p>
              <button onClick={resetFilters} className="btn-secondary !py-2 !px-4 !text-xs">
                Reset Filter Agenda
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0f3d64] border border-blue-100 uppercase">
                        {ev.categoryLabel}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 uppercase">
                        {ev.format}
                      </span>
                      <span className="text-xs text-zinc-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-zinc-400" /> {ev.city}
                      </span>
                      {ev.isMemberOnly && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Khusus Anggota
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-zinc-950">{ev.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 pt-0.5">
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-zinc-400" /> {ev.batchName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" /> {ev.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" /> {ev.time}
                      </span>
                      <span>Lokasi: {ev.location}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-zinc-500 font-medium hidden md:inline">
                      {ev.slots}
                    </span>
                    <button
                      onClick={() => handleRsvp(ev.title)}
                      className="btn-primary !py-2 !px-4 !text-xs w-full sm:w-auto justify-center"
                    >
                      Daftar / RSVP
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ───────── Interaksi B2B Harian ───────── */}
        <div className="rounded-2xl bg-gradient-to-b from-[#0f3d64] to-[#0a2c49] text-white p-6 shadow-sm">
          <h3 className="text-base sm:text-lg font-bold">
            Lanjutkan Perkenalan Bisnis di Luar Jadwal Kelas
          </h3>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl leading-relaxed">
            Sambil menunggu jadwal pelatihan berikutnya di {selectedCity}, Anda tetap bisa menjajaki kerja sama B2B dengan anggota lain secara langsung.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
            <div className="bg-white text-zinc-900 rounded-xl p-4 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#0f3d64] flex items-center justify-center shrink-0">
                  <Handshake className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-950">Matchmaking Pengusaha B2B</h4>
                  <p className="text-[11px] text-zinc-500">Cari supplier, vendor, atau mitra distribusi sesuai sektor usaha.</p>
                </div>
              </div>
              <Link href="/network" className="text-xs font-bold text-blue-700 hover:underline shrink-0 ml-2">
                Buka →
              </Link>
            </div>

            <div className="bg-white text-zinc-900 rounded-xl p-4 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-950">Grup WhatsApp Pengusaha</h4>
                  <p className="text-[11px] text-zinc-500">Info pelatihan terbaru dan peluang kerja sama harian antar anggota.</p>
                </div>
              </div>
              <Link href="/kemitraan" className="text-xs font-bold text-emerald-600 hover:underline shrink-0 ml-2">
                Info →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </CommunityLayout>
  );
}
