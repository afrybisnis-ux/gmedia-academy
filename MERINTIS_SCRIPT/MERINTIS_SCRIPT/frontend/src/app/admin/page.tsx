"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Eye,
  Check,
  X,
  AlertTriangle,
  Building2,
  ExternalLink,
} from "lucide-react";

interface PendingSubmission {
  id: string;
  founderName: string;
  startupName: string;
  category: string;
  stage: string;
  submittedAt: string;
  description: string;
  status: "pending" | "approved" | "rejected";
}

const INITIAL_SUBMISSIONS: PendingSubmission[] = [
  {
    id: "sub-1",
    founderName: "Bambang Sudirman",
    startupName: "TaniMakmur Agribisnis",
    category: "Agribisnis & Pangan",
    stage: "Usaha Aktif (UMKM)",
    submittedAt: "10 menit yang lalu",
    description: "Pemasok hasil panen dan nutrisi pertanian untuk distributor pangan di Jawa Tengah. Mencari mitra logistik berpendingin.",
    status: "pending",
  },
  {
    id: "sub-2",
    founderName: "Clarissa Dewi",
    startupName: "Lembaga Vokasi Nusantara",
    category: "Pelatihan & Jasa B2B",
    stage: "Berkembang (CV/PT)",
    submittedAt: "1 jam yang lalu",
    description: "Penyedia pelatihan komunikasi kerja dan sertifikasi administrasi untuk tim operasional perusahaan.",
    status: "pending",
  },
  {
    id: "sub-3",
    founderName: "Rendra Pratama",
    startupName: "DaurUlang Industri",
    category: "Manufaktur & Pengolahan",
    stage: "Usaha Aktif (CV)",
    submittedAt: "3 jam yang lalu",
    description: "Layanan pengumpulan dan pengolahan limbah kemasan pabrik plastik untuk bahan baku daur ulang industri.",
    status: "pending",
  },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<PendingSubmission[]>(INITIAL_SUBMISSIONS);
  const [notification, setNotification] = useState<string | null>(null);

  const isAuthorized = user?.role === "admin" || user?.role === "super_admin";

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    } else if (!isAuthorized) {
      router.replace("/dashboard");
    }
  }, [user, isAuthorized, router]);

  if (!user || !isAuthorized) {
    return null;
  }

  const handleAction = (id: string, action: "approved" | "rejected") => {
    setSubmissions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: action } : item))
    );
    const target = submissions.find((s) => s.id === id);
    const msg = action === "approved"
      ? `Pengajuan "${target?.startupName}" berhasil disetujui dan ditayangkan ke direktori!`
      : `Pengajuan "${target?.startupName}" ditolak dengan catatan evaluasi.`;
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const pendingCount = submissions.filter((s) => s.status === "pending").length;
  const approvedCount = submissions.filter((s) => s.status === "approved").length;

  return (
    <DashboardLayout
      title="Admin Panel — Moderasi & Kurasi Usaha"
      subtitle="Verifikasi identitas pemilik usaha, kurasi direktori bisnis, dan pantau standar komunitas pengusaha."
    >
      <div className="space-y-6">
        {/* Notification Alert */}
        {notification && (
          <div className="p-4 rounded-xl bg-zinc-950 text-white text-xs font-semibold flex items-center justify-between animate-slide-up">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {notification}
            </span>
            <button onClick={() => setNotification(null)} className="text-zinc-400 hover:text-white">
              Tutup
            </button>
          </div>
        )}

        {/* Admin Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Antrean Verifikasi</div>
            <div className="text-2xl font-bold font-mono text-zinc-950 mt-1">{pendingCount} Pengajuan</div>
            <div className="text-[11px] text-amber-600 mt-0.5 font-medium">Perlu tindakan admin</div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Usaha Disetujui</div>
            <div className="text-2xl font-bold font-mono text-zinc-950 mt-1">{approvedCount} Usaha</div>
            <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Disetujui pada sesi ini</div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Laporan Komunitas</div>
            <div className="text-2xl font-bold font-mono text-zinc-950 mt-1">0 Laporan</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Semua tiket terselesaikan</div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Waktu Respons Rata-rata</div>
            <div className="text-2xl font-bold font-mono text-zinc-950 mt-1">42 Menit</div>
            <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Standar SLA &lt; 2 jam</div>
          </div>
        </div>

        {/* Queue Card */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-5 border-b border-zinc-100 gap-3">
            <div>
              <h3 className="text-base font-bold text-zinc-950">Antrean Verifikasi Profil &amp; Usaha Baru</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Evaluasi keaslian profil pemilik usaha, kejelasan penawaran B2B, dan kelengkapan informasi bisnis.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700 border border-zinc-200">
                Filter: Semua Kategori
              </span>
            </div>
          </div>

          <div className="divide-y divide-zinc-100 mt-2">
            {submissions.map((sub) => (
              <div key={sub.id} className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-sm font-bold text-zinc-950">{sub.startupName}</h4>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                      {sub.category}
                    </span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {sub.submittedAt}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Pemilik Usaha: <strong className="text-zinc-800">{sub.founderName}</strong> • Skala: {sub.stage}
                  </p>
                  <p className="text-xs text-zinc-600 leading-relaxed pt-1">
                    "{sub.description}"
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {sub.status === "pending" ? (
                    <>
                      <button
                        onClick={() => handleAction(sub.id, "rejected")}
                        className="btn-secondary !py-2 !px-3.5 !text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-3.5 h-3.5 mr-1" strokeWidth={1.5} />
                        Tolak
                      </button>
                      <button
                        onClick={() => handleAction(sub.id, "approved")}
                        className="btn-primary !py-2 !px-3.5 !text-xs"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" strokeWidth={1.75} />
                        Setujui Publikasi
                      </button>
                    </>
                  ) : sub.status === "approved" ? (
                    <span className="text-xs font-bold text-emerald-700 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Telah Disetujui
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-red-700 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-red-600" />
                      Ditolak
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Guidelines Checklist */}
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5">
          <div className="text-xs font-bold text-zinc-950 mb-2">Panduan Moderasi MERINTIS:</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-zinc-600">
            <div>✓ Pastikan pemilik usaha menyertakan informasi bisnis atau legalitas yang jelas.</div>
            <div>✓ Tolak pengajuan berbasis skema cepat kaya, judi, atau penipuan.</div>
            <div>✓ Berikan catatan konstruktif apabila profil usaha masih perlu dilengkapi.</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
