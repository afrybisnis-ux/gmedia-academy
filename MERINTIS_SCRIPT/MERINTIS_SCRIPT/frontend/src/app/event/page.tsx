"use client";

import { useState } from "react";
import Link from "next/link";
import CommunityLayout from "@/components/CommunityLayout";
import {
  Calendar,
  Coffee,
  MessageCircle,
  MapPin,
  Clock,
  Plus,
  Users,
  ChevronDown,
  Sparkles,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";

export default function EventPage() {
  const [selectedCity, setSelectedCity] = useState("Semua Kota");
  const [filterType, setFilterType] = useState<"all" | "offline" | "online">("all");
  const [showEventModal, setShowEventModal] = useState(false);
  const [rsvpDone, setRsvpDone] = useState<string | null>(null);

  const upcomingEvents = [
    {
      id: "ev-1",
      title: "Founders Coffee & Coworking: Validasi Ide & Tech Stack",
      type: "offline",
      city: "Surabaya",
      location: "Titik Temu Coffee, Surabaya Barat",
      date: "Sabtu, 14 November 2026",
      time: "10:00 - 13:00 WIB",
      slots: "15 Peserta Terdaftar",
      isMemberOnly: true,
    },
    {
      id: "ev-2",
      title: "Padel & Networking Santai: Founder Matchmaking",
      type: "offline",
      city: "Jakarta",
      location: "Padel Pro Kemang, Jakarta Selatan",
      date: "Minggu, 22 November 2026",
      time: "16:00 - 18:00 WIB",
      slots: "8 Slot Tersedia",
      isMemberOnly: false,
    },
    {
      id: "ev-3",
      title: "Webinar: Menyiapkan Legalitas PT & Vesting Shares Founder",
      type: "online",
      city: "Online",
      location: "Google Meet / Zoom",
      date: "Rabu, 26 November 2026",
      time: "19:30 - 21:00 WIB",
      slots: "120 Peserta",
      isMemberOnly: false,
    },
  ];

  const filteredEvents = upcomingEvents.filter((ev) => {
    const matchesCity = selectedCity === "Semua Kota" || ev.city === selectedCity;
    const matchesType = filterType === "all" || ev.type === filterType;
    return matchesCity && matchesType;
  });

  const handleRsvp = (title: string) => {
    setRsvpDone(`Berhasil mendaftar di event: ${title}`);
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
              AGENDA & MEETUP
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 mt-0.5">
              Event Komunitas
            </h1>
          </div>

          <div className="relative">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="appearance-none bg-white border border-zinc-200 text-xs font-semibold text-zinc-800 rounded-xl pl-3 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-zinc-950 shadow-2xs cursor-pointer"
            >
              <option value="Semua Kota">📍 Semua Kota</option>
              <option value="Surabaya">Surabaya</option>
              <option value="Jakarta">Jakarta</option>
              <option value="Yogyakarta">Yogyakarta</option>
              <option value="Bandung">Bandung</option>
              <option value="Malang">Malang</option>
              <option value="Online">Online Webinar</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* ───────── Inisiatif Member Banner ───────── */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0f3d64] to-[#1e5b8d] text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
              INISIATIF MEMBER
            </div>
            <h3 className="text-base font-bold">Punya Ide Kopdar atau Meetup?</h3>
            <p className="text-xs text-blue-100 mt-1">
              Khusus anggota Network & Circle, ajukan event komunitasmu untuk berjejaring.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => alert("Menampilkan event yang pernah Anda ikuti.")}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors"
            >
              Event Saya
            </button>
            <button
              onClick={() => setShowEventModal(!showEventModal)}
              className="bg-white text-[#0f3d64] hover:bg-blue-50 font-bold text-xs px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Buat Event
            </button>
          </div>
        </div>

        {/* Create Event Modal Form */}
        {showEventModal && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-bold text-zinc-950">Formulir Inisiatif Event Komunitas</h3>
              <button onClick={() => setShowEventModal(false)} className="text-xs text-zinc-400 hover:text-zinc-700">
                Batal
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">Judul Acara *</label>
                <input
                  type="text"
                  placeholder="Contoh: Coffee & Pitching Surabaya Barat"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">Kota / Lokasi *</label>
                <input
                  type="text"
                  placeholder="Contoh: Kafe Titik Temu, Surabaya"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={() => {
                setShowEventModal(false);
                setRsvpDone("Pengajuan event berhasil dikirim untuk kurasi admin!");
              }}
              className="btn-primary !py-2 !px-4 !text-xs"
            >
              Kirim untuk Kurasi Admin
            </button>
          </div>
        )}

        {/* ───────── Filter Switcher (Semua / Offline / Online) ───────── */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filterType === "all"
                ? "bg-[#0f3d64] text-white"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilterType("offline")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filterType === "offline"
                ? "bg-[#0f3d64] text-white"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            Offline
          </button>
          <button
            onClick={() => setFilterType("online")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filterType === "online"
                ? "bg-[#0f3d64] text-white"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            Online
          </button>
        </div>

        {/* ───────── Notification Box: Aktivitas Komunitas Harian ───────── */}
        <div className="rounded-2xl bg-gradient-to-b from-[#0f3d64] to-[#0a2c49] text-white p-6 shadow-sm">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-2">
            <span>⭐ Aktivitas Komunitas Harian</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold">
            Belum ada jadwal event di {selectedCity}?
          </h3>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl leading-relaxed">
            Event formal hanya berkala, tapi interaksi antar founder jalan terus setiap hari. Mulai kolaborasi santai sekarang!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
            {/* Card 1: Ajak Ngopi */}
            <div className="bg-white text-zinc-900 rounded-xl p-4 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Coffee className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-950">Ajak Ngopi & Coworking Santai</h4>
                  <p className="text-[11px] text-zinc-500">Temukan teman diskusi di café & coworking sekitarmu.</p>
                </div>
              </div>
              <Link href="/network" className="text-xs font-bold text-blue-600 hover:underline shrink-0 ml-2">
                Buka Profil →
              </Link>
            </div>

            {/* Card 2: Gabung WhatsApp Circle */}
            <div className="bg-white text-zinc-900 rounded-xl p-4 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-zinc-950">Gabung WhatsApp Circle</h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded">MEMBER</span>
                  </div>
                  <p className="text-[11px] text-zinc-500">Diskusi bisnis harian & info meetup dadakan.</p>
                </div>
              </div>
              <a
                href="https://wa.me"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-emerald-600 hover:underline shrink-0 ml-2"
              >
                Gabung →
              </a>
            </div>
          </div>
        </div>

        {/* ───────── Event List ───────── */}
        <div>
          <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider text-zinc-400 mb-3">
            Daftar Event Mendatang ({filteredEvents.length})
          </h2>

          <div className="space-y-3.5">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0f3d64] border border-blue-100 uppercase">
                      {ev.type}
                    </span>
                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-zinc-400" /> {ev.city}
                    </span>
                    {ev.isMemberOnly && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        Khusus Member
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-zinc-950">{ev.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 pt-0.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" /> {ev.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" /> {ev.time}
                    </span>
                    <span>📍 {ev.location}</span>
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
                    RSVP / Ikut Acara
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CommunityLayout>
  );
}
