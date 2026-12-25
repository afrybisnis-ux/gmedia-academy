"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CommunityLayout from "@/components/CommunityLayout";
import { useAuth } from "@/context/AuthContext";
import {
  User,
  Edit3,
  Globe,
  Ticket,
  Receipt,
  Gift,
  Building2,
  ShieldCheck,
  ChevronRight,
  HelpCircle,
  MessageCircle,
  Calculator,
  FileText,
  Briefcase,
  BookOpen,
  LogOut,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";

export default function AkunPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <CommunityLayout>
      <div className="space-y-6 max-w-3xl">
        {/* ───────── Top User Profile Card ───────── */}
        <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-7 shadow-xs">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#0088cc] text-white font-bold text-xl flex items-center justify-center shrink-0">
                {user?.avatarInitials?.toLowerCase() || "a"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-zinc-950">
                    {user?.name || "afry nur hidayat"}
                  </h1>
                  <span className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px]">
                    ✓
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Network
                  </span>
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  @{user?.email ? user.email.split("@")[0] : "afrynurhidayat"}
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveModal("Edit Profil Pribadi")}
              className="p-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-500"
              title="Edit Profil"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold mb-6">
            <Globe className="w-3.5 h-3.5 text-emerald-600" /> Website Aktif
          </div>

          {/* 3 Stats Columns */}
          <div className="grid grid-cols-3 gap-3 py-4 border-t border-b border-zinc-100 text-center">
            <div>
              <div className="text-base sm:text-lg font-bold font-mono text-zinc-950">2</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">ACARA</div>
            </div>
            <div>
              <div className="text-base sm:text-lg font-bold text-zinc-950">Kota Yogyakarta</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">KOTA</div>
            </div>
            <div>
              <div className="text-base sm:text-lg font-bold font-mono text-zinc-950">2026</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-0.5">SEJAK</div>
            </div>
          </div>

          <button
            onClick={() => setActiveModal("Profil Publik")}
            className="btn-primary w-full justify-center !py-3 !text-xs mt-6"
          >
            <span>👁️ Lihat Profil Publik</span>
          </button>
        </div>

        {/* ───────── 4 Quick Actions ───────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setActiveModal("Tiket Event")}
            className="bg-white border border-zinc-200/80 rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-zinc-300 shadow-2xs transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Ticket className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <span className="text-xs font-bold text-zinc-800">Tiket</span>
          </button>

          <button
            onClick={() => setActiveModal("Riwayat Transaksi")}
            className="bg-white border border-zinc-200/80 rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-zinc-300 shadow-2xs transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <span className="text-xs font-bold text-zinc-800">Transaksi</span>
          </button>

          <button
            onClick={() => setActiveModal("Program Referral")}
            className="bg-white border border-zinc-200/80 rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-zinc-300 shadow-2xs transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Gift className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <span className="text-xs font-bold text-zinc-800">Referral</span>
          </button>

          <Link
            href="/business"
            className="bg-white border border-zinc-200/80 rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-zinc-300 shadow-2xs transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Building2 className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <span className="text-xs font-bold text-zinc-800">Kelola Bisnis</span>
          </Link>
        </div>

        {/* ───────── Status Banner ───────── */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-emerald-950">Network Member</h3>
              <p className="text-[11px] text-emerald-700">Akses fitur komunitas & partner aktif</p>
            </div>
          </div>
          <button
            onClick={() => alert("Keanggotaan Network Anda aktif hingga Oktober 2027.")}
            className="text-xs font-bold text-emerald-900 hover:underline flex items-center gap-1"
          >
            Lihat Detail →
          </button>
        </div>

        {/* ───────── PENGATURAN & AKUN ───────── */}
        <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 shadow-2xs space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
            PENGATURAN & AKUN
          </div>

          <button
            onClick={() => setActiveModal("Edit Profil Pribadi")}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700">
                <Edit3 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Edit Profil Pribadi</div>
                <div className="text-[11px] text-zinc-500">Update foto profil, kontak, & bio diri</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>

          <button
            onClick={() => setActiveModal("Transaksi Membership")}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Transaksi Membership</div>
                <div className="text-[11px] text-zinc-500">Status langganan & pembayaran paket</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>

          <button
            onClick={() => setActiveModal("Pengaturan Privasi")}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Pengaturan Privasi</div>
                <div className="text-[11px] text-zinc-500">Visibilitas nomor kontak & profil publik</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        {/* ───────── BANTUAN & KOMUNITAS ───────── */}
        <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 shadow-2xs space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
            BANTUAN & TOOLKIT KOMUNITAS
          </div>

          <button
            onClick={() => setActiveModal("Pusat Bantuan & FAQ")}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Pusat Bantuan & FAQ</div>
                <div className="text-[11px] text-zinc-500">Panduan akun, tiket event, refund, & regulasi</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>

          <a
            href="https://wa.me"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Hubungi Admin WhatsApp</div>
                <div className="text-[11px] text-zinc-500">Tanya kendala aplikasi langsung ke tim CS</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </a>

          <button
            onClick={() => setActiveModal("Alat Bisnis Gratis")}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Alat Bisnis Gratis</div>
                <div className="text-[11px] text-zinc-500">Kalkulator gaji, HPP, invoice cepat, & link WA</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>

          <button
            onClick={() => setActiveModal("Dokumen & Legal Toolkit")}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Dokumen & Legal Toolkit</div>
                <div className="text-[11px] text-zinc-500">Draf perjanjian resmi, NDA, MoU, & PKWT</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </button>

          <Link
            href="/kemitraan"
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-950">Kemitraan & Kolaborasi</div>
                <div className="text-[11px] text-zinc-500">Peluang sponsor, mitra venue kafe, & speaker</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </Link>
        </div>

        {/* ───────── Red Logout Button ───────── */}
        <button
          onClick={handleLogout}
          className="w-full py-3.5 rounded-2xl bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-2xs"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar dari Akun</span>
        </button>

        {/* ───────── Modal Dialog ───────── */}
        {activeModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white border border-zinc-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <h3 className="text-sm font-bold text-zinc-950">{activeModal}</h3>
                <button onClick={() => setActiveModal(null)} className="text-xs text-zinc-400 hover:text-zinc-700">
                  Tutup
                </button>
              </div>

              {activeModal === "Dokumen & Legal Toolkit" ? (
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-zinc-950">Perjanjian Kerja Sama B2B &amp; Distribusi.docx</div>
                      <div className="text-zinc-500 text-[10px]">Template MoU supplier, vendor, dan mitra usaha</div>
                    </div>
                    <button onClick={() => alert("Mengunduh template NDA...")} className="font-bold text-blue-600 hover:underline">
                      Unduh
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-zinc-950">Standard Mutual NDA.pdf</div>
                      <div className="text-zinc-500 text-[10px]">Kerahasiaan ide & prototipe</div>
                    </div>
                    <button onClick={() => alert("Mengunduh draf...")} className="font-bold text-blue-600 hover:underline">
                      Unduh
                    </button>
                  </div>
                </div>
              ) : activeModal === "Alat Bisnis Gratis" ? (
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                    <div className="font-bold text-zinc-950">Kalkulator Runway & Burn Rate</div>
                    <div className="text-zinc-500 text-[10px] mt-1">Hitung berapa bulan kas usaha Anda bertahan berdasarkan biaya operasional bulanan.</div>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                    <div className="font-bold text-zinc-950">Generator Invoice Cepat</div>
                    <div className="text-zinc-500 text-[10px] mt-1">Buat tagihan resmi siap kirim dalam format PDF tanpa ribet.</div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Fitur <strong>{activeModal}</strong> aktif dan siap dikonfigurasi untuk profil akun Anda.
                </p>
              )}

              <button
                onClick={() => setActiveModal(null)}
                className="btn-primary w-full justify-center !py-2.5 !text-xs mt-2"
              >
                Selesai
              </button>
            </div>
          </div>
        )}
      </div>
    </CommunityLayout>
  );
}
