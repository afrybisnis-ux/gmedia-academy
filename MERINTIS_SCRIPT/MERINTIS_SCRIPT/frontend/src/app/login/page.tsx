"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, Role, DEMO_ACCOUNTS } from "@/context/AuthContext";
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  Lock,
  Mail,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, loginAs } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const isDev = process.env.NODE_ENV === "development";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Silakan masukkan email dan kata sandi Anda.");
      return;
    }
    const ok = login(email);
    if (!ok) {
      setError("Akun tidak ditemukan atau sedang dinonaktifkan.");
      return;
    }
    router.push("/dashboard");
  };

  const handleQuickDemo = (role: Role) => {
    if (!isDev) return;
    loginAs(role);
    if (role === "super_admin") router.push("/super-admin");
    else if (role === "admin") router.push("/admin");
    else router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-subtle-grid">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-950 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center text-white font-semibold text-sm">
            M
          </div>
          <span className="font-bold text-xl tracking-tight text-zinc-950">MERINTIS</span>
        </div>

        <h2 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950">
          Masuk ke Akun Anda
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          Akses direktori bisnis, jejaring pengusaha B2B, dan jadwal pelatihan.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        {/* Regular Login Card */}
        <div className="bg-white py-8 px-6 shadow-sm border border-zinc-200 rounded-2xl sm:px-10">
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@usahaanda.id"
                  className="w-full text-sm bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-sm bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                />
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" className="btn-primary w-full justify-center !py-3">
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-zinc-500">
            Belum memiliki akun?{" "}
            <Link href="/register" className="font-semibold text-zinc-950 hover:underline">
              Daftar Founder Baru
            </Link>
          </div>
        </div>

        {/* 1-Click Demo Access Card (Development Only) */}
        {isDev && (
          <div className="bg-white p-6 border border-zinc-200 rounded-2xl shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              Demo Quick Access (1-Klik Tanpa Password)
            </h3>
          </div>
          <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
            Pilih peran di bawah ini untuk langsung menguji dan meninjau hak akses masing-masing panel:
          </p>

          <div className="space-y-2.5">
            <button
              onClick={() => handleQuickDemo("super_admin")}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-950 hover:bg-zinc-50 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-950 group-hover:underline">
                    Super Admin
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {DEMO_ACCOUNTS.super_admin.email} • Kontrol Penuh
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-all" strokeWidth={1.5} />
            </button>

            <button
              onClick={() => handleQuickDemo("admin")}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-950 hover:bg-zinc-50 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 text-white flex items-center justify-center">
                  <Shield className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-950 group-hover:underline">
                    Admin / Moderator
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {DEMO_ACCOUNTS.admin.email} • Kurasi & Verifikasi
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-all" strokeWidth={1.5} />
            </button>

            <button
              onClick={() => handleQuickDemo("member")}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 hover:border-zinc-950 hover:bg-zinc-50 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-900 flex items-center justify-center">
                  <UserCheck className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-950 group-hover:underline">
                    Demo Member (Founder)
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {DEMO_ACCOUNTS.member.email} • KargoKita Portal
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 group-hover:translate-x-0.5 transition-all" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
