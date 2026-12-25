"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, ArrowRight, User, Mail, Lock, Briefcase } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [category, setCategory] = useState("Pemilik Usaha / UMKM");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      setError("Silakan isi nama lengkap dan alamat email.");
      return;
    }
    register(name, email, category);
    router.push("/dashboard");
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
          Daftar Anggota Pengusaha
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          Bergabung bersama komunitas pengusaha dan mulai bangun kerja sama B2B.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-zinc-200 rounded-2xl sm:px-10">
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Misal: Dimas Anggoro"
                  required
                  className="w-full text-sm bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                />
              </div>
            </div>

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
                  placeholder="dimas@usahaanda.id"
                  required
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
                  placeholder="Minimal 8 karakter"
                  required
                  className="w-full text-sm bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                Peran Usaha Anda
              </label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-sm bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:bg-white"
                >
                  <option value="Pemilik Usaha / UMKM">Pemilik Usaha / UMKM</option>
                  <option value="Direktur / Owner PT atau CV">Direktur / Owner PT atau CV</option>
                  <option value="Supplier / Manufaktur">Supplier / Manufaktur</option>
                  <option value="Distributor / Reseller">Distributor / Reseller</option>
                  <option value="Penyedia Jasa B2B">Penyedia Jasa B2B</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" className="btn-primary w-full justify-center !py-3">
                <span>Daftar Akun Sekarang</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-zinc-500">
            Sudah memiliki akun?{" "}
            <Link href="/login" className="font-semibold text-zinc-950 hover:underline">
              Masuk di Sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
