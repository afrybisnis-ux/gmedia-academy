"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth, Role, User } from "@/context/AuthContext";
import {
  ShieldAlert,
  Users,
  UserCheck,
  Shield,
  Activity,
  Settings,
  Search,
  CheckCircle2,
  Lock,
  Unlock,
  AlertCircle,
  Database,
  Sliders,
  RefreshCw,
} from "lucide-react";

export default function SuperAdminPage() {
  const router = useRouter();
  const { user, usersList, updateUserRole, toggleUserStatus } = useAuth();
  const [filterRole, setFilterRole] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // System settings state
  const [openBatch, setOpenBatch] = useState(true);
  const [dailyQuota, setDailyQuota] = useState(10);

  const isAuthorized = user?.role === "super_admin";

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

  const filteredUsers = usersList.filter((u) => {
    const matchesRole = filterRole === "all" || u.role === filterRole;
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const handleRoleChange = (userId: string, targetRole: Role) => {
    updateUserRole(userId, targetRole);
    setStatusMsg(`Hak akses pengguna berhasil diperbarui ke ${targetRole.toUpperCase()}`);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleStatusToggle = (userId: string) => {
    toggleUserStatus(userId);
    setStatusMsg("Status akun pengguna berhasil diperbarui.");
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleSaveSettings = () => {
    setStatusMsg("Pengaturan sistem global berhasil disimpan.");
    setTimeout(() => setStatusMsg(null), 3000);
  };

  return (
    <DashboardLayout
      title="Super Admin — Kontrol Sistem & Pengguna"
      subtitle="Manajemen perizinan tingkat tinggi, pemantauan seluruh user, dan audit keamanan platform."
    >
      <div className="space-y-6">
        {/* Toast Status */}
        {statusMsg && (
          <div className="p-4 rounded-xl bg-zinc-950 text-white text-xs font-semibold flex items-center justify-between animate-slide-up">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {statusMsg}
            </span>
            <button onClick={() => setStatusMsg(null)} className="text-zinc-400 hover:text-white">
              Tutup
            </button>
          </div>
        )}

        {/* Executive Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Terdaftar</span>
              <Users className="w-4 h-4 text-zinc-700" strokeWidth={1.5} />
            </div>
            <div className="text-2xl font-bold font-mono text-zinc-950">{usersList.length} Akun</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">Data akun aktif di sistem</div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Tim Moderator / Admin</span>
              <Shield className="w-4 h-4 text-zinc-700" strokeWidth={1.5} />
            </div>
            <div className="text-2xl font-bold font-mono text-zinc-950">
              {usersList.filter((u) => u.role === "admin").length} Admin
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">2 Super Admin aktif</div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Database & Server</span>
              <Database className="w-4 h-4 text-zinc-700" strokeWidth={1.5} />
            </div>
            <div className="text-2xl font-bold font-mono text-zinc-950">Sehat (99.98%)</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">Latency 18ms</div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Audit Keamanan</span>
              <ShieldAlert className="w-4 h-4 text-zinc-700" strokeWidth={1.5} />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-700">Level Aman</div>
            <div className="text-[11px] text-zinc-500 mt-1">0 ancaman terdeteksi</div>
          </div>
        </div>

        {/* User Management Section */}
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-zinc-950">Tabel Manajemen Akun & Hak Akses</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Ubah role secara langsung atau suspend akun yang melanggar ketentuan.
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Cari nama atau email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                />
              </div>

              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="text-xs bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 text-zinc-900 focus:outline-none"
              >
                <option value="all">Semua Role</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="member">Member</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-6">Identitas Pengguna</th>
                  <th className="py-3.5 px-6">Peran (Role)</th>
                  <th className="py-3.5 px-6">Status Akun</th>
                  <th className="py-3.5 px-6">Bergabung</th>
                  <th className="py-3.5 px-6 text-right">Aksi Super Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                          {u.avatarInitials}
                        </div>
                        <div>
                          <div className="font-bold text-zinc-950">{u.name}</div>
                          <div className="text-[11px] text-zinc-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          u.role === "super_admin"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : u.role === "admin"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-zinc-100 text-zinc-700 border-zinc-200"
                        }`}
                      >
                        {u.role === "super_admin" ? "Super Admin" : u.role === "admin" ? "Admin" : "Member"}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                          u.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {u.status === "active" ? "Aktif" : "Suspended"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-zinc-500 font-mono text-[11px]">
                      {u.joinedAt}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        {/* Role selection dropdown */}
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="text-[11px] bg-white border border-zinc-200 rounded-md px-2 py-1 text-zinc-800 focus:outline-none"
                        >
                          <option value="member">Ubah: Member</option>
                          <option value="admin">Ubah: Admin</option>
                          <option value="super_admin">Ubah: Super Admin</option>
                        </select>

                        {/* Status toggle */}
                        <button
                          onClick={() => handleStatusToggle(u.id)}
                          className={`p-1.5 rounded-md border text-[11px] transition-colors ${
                            u.status === "active"
                              ? "border-zinc-200 text-zinc-600 hover:bg-zinc-100"
                              : "border-red-200 text-red-600 bg-red-50 hover:bg-red-100"
                          }`}
                          title={u.status === "active" ? "Kunci / Suspend" : "Buka Blokir"}
                        >
                          {u.status === "active" ? (
                            <Unlock className="w-3.5 h-3.5" strokeWidth={1.5} />
                          ) : (
                            <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Global Platform Settings & Audit Log */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Settings Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-zinc-950 mb-1 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-zinc-800" strokeWidth={1.5} />
              Konfigurasi Ekosistem Platform
            </h3>
            <p className="text-xs text-zinc-500 mb-5">
              Parameter operasional yang mempengaruhi seluruh pendaftaran dan kuota match.
            </p>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <div>
                  <div className="text-xs font-bold text-zinc-950">Pendaftaran Batch 2026</div>
                  <div className="text-[11px] text-zinc-500">Membuka formulir pendaftaran founder publik</div>
                </div>
                <button
                  onClick={() => setOpenBatch(!openBatch)}
                  className={`px-3 py-1 rounded-md text-xs font-bold border ${
                    openBatch
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-zinc-200 text-zinc-700 border-zinc-300"
                  }`}
                >
                  {openBatch ? "DIBUKA" : "DITUTUP"}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <div>
                  <div className="text-xs font-bold text-zinc-950">Maksimal Match Per Hari</div>
                  <div className="text-[11px] text-zinc-500">Batas undangan diskusi per akun founder</div>
                </div>
                <input
                  type="number"
                  value={dailyQuota}
                  onChange={(e) => setDailyQuota(Number(e.target.value))}
                  className="w-16 text-center text-xs font-mono font-bold bg-white border border-zinc-300 rounded-md py-1"
                />
              </div>

              <button
                onClick={handleSaveSettings}
                className="btn-primary w-full justify-center !py-2.5 !text-xs mt-2"
              >
                Simpan Perubahan Konfigurasi
              </button>
            </div>
          </div>

          {/* Activity Audit Log */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-zinc-950 mb-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-zinc-800" strokeWidth={1.5} />
              System Audit Activity Log
            </h3>
            <p className="text-xs text-zinc-500 mb-5">
              Pencatatan real-time terhadap perubahan hak akses administratif.
            </p>

            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-zinc-100 bg-zinc-50/50 flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1 shrink-0" />
                <div className="text-xs">
                  <span className="font-semibold text-zinc-950">Super Admin Hendri</span> memperbarui izin peran <span className="font-semibold">Kevin Pratama</span> ke role Admin.
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">Hari ini, 14:22:10 WIB</div>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-zinc-100 bg-zinc-50/50 flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0" />
                <div className="text-xs">
                  <span className="font-semibold text-zinc-950">Admin Ratna Sari</span> menyetujui penayangan showcase produk <span className="font-semibold">TaniMakmur IoT</span>.
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">Hari ini, 13:05:40 WIB</div>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-zinc-100 bg-zinc-50/50 flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-zinc-400 mt-1 shrink-0" />
                <div className="text-xs">
                  <span className="font-semibold text-zinc-950">Sistem Otomatis</span> memverifikasi 32 akun pendaftar baru melalui jalur LinkedIn.
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">Kemarin, 21:00:00 WIB</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
