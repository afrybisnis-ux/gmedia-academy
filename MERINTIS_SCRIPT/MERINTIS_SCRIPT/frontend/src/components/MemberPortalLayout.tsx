"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Home,
  Calendar,
  Building2,
  Users,
  Briefcase,
  User,
  LogOut,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  Menu,
  X,
  LogIn,
} from "lucide-react";

interface MemberPortalLayoutProps {
  children: React.ReactNode;
}

export default function MemberPortalLayout({ children }: MemberPortalLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { label: "Beranda", href: "/dashboard", icon: Home },
    { label: "Event", href: "/event", icon: Calendar },
    { label: "Business", href: "/business", icon: Building2 },
    { label: "Network", href: "/network", icon: Users },
    { label: "Kemitraan", href: "/kemitraan", icon: Briefcase },
    { label: "Akun", href: "/akun", icon: User },
  ];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const isSuperAdmin = user?.role === "super_admin";
  const isAdmin = user?.role === "admin" || isSuperAdmin;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-zinc-900 font-sans flex flex-col">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-zinc-200 px-4 h-14 flex items-center justify-between sticky top-0 z-50">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="font-bold text-lg tracking-tight text-[#0f3d64]">
            merintis
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-zinc-600 hover:text-zinc-950"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-4 py-3 space-y-1.5 fixed top-14 left-0 right-0 z-40 shadow-lg">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.5} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <div className="pt-2 border-t border-zinc-100">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 mb-1">
                Administrasi
              </div>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 rounded-xl"
              >
                <ShieldCheck className="w-4 h-4 text-zinc-600" />
                <span>Admin Panel</span>
              </Link>
              {isSuperAdmin && (
                <Link
                  href="/super-admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 rounded-xl"
                >
                  <ShieldAlert className="w-4 h-4 text-zinc-600" />
                  <span>Super Admin</span>
                </Link>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
            <Link href="/" className="text-xs text-zinc-500 hover:underline">
              Landing Page
            </Link>
            {user ? (
              <button
                onClick={handleLogout}
                className="text-xs text-red-600 font-semibold"
              >
                Keluar
              </button>
            ) : (
              <Link href="/login" className="text-xs text-blue-600 font-semibold">
                Masuk
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col md:flex-row">
        {/* Left Sidebar */}
        <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-zinc-200 bg-white sticky top-0 h-screen overflow-y-auto overscroll-y-auto">
          <div className="p-6 pb-4">
            <Link href="/dashboard" className="flex items-center gap-1.5 group">
              <span className="font-bold text-2xl tracking-tight text-[#0f3d64] group-hover:text-blue-700 transition-colors">
                merintis
              </span>
              <span className="w-2 h-2 rounded-full bg-blue-500 mt-1" />
            </Link>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#eaf3fa] text-[#0f3d64] font-bold shadow-2xs"
                      : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-[#0f3d64]" : "text-zinc-500"
                    }`}
                    strokeWidth={isActive ? 2 : 1.5}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {isAdmin && (
              <div className="pt-6 pb-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3.5 mb-1.5">
                  Panel Khusus
                </div>
                <Link
                  href="/admin"
                  className="flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 rounded-xl"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-500" strokeWidth={1.5} />
                  <span>Admin Panel</span>
                </Link>
                {isSuperAdmin && (
                  <Link
                    href="/super-admin"
                    className="flex items-center gap-3 px-3.5 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 rounded-xl"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-zinc-500" strokeWidth={1.5} />
                    <span>Super Admin</span>
                  </Link>
                )}
              </div>
            )}
          </nav>

          <div className="p-4 border-t border-zinc-100 bg-white">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="w-9 h-9 rounded-full bg-[#0088cc] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {user?.avatarInitials?.toUpperCase() || "MB"}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-zinc-900 truncate">
                      {user?.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate font-mono">
                      {user?.email}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  title="Keluar dari Akun"
                  className="p-1.5 text-zinc-400 hover:text-red-600 rounded-lg transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Masuk ke Akun</span>
              </Link>
            )}
          </div>
        </aside>

        {/* Center Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-7">{children}</main>

        {/* Right Sidebar */}
        <aside className="hidden lg:block w-80 shrink-0 p-6 pl-2 space-y-4 sticky top-0 max-h-screen overflow-y-auto overscroll-y-auto self-start">
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[#0f3d64] text-[11px] font-bold uppercase tracking-wider mb-3">
              <span>KOMUNITAS TERKURASI</span>
            </div>
            <div className="text-xs font-semibold text-zinc-500 mb-1">
              2.800+ Founder Terverifikasi
            </div>
            <h3 className="text-base font-bold text-zinc-950 mb-2 leading-snug">
              Temukan Rekan Founder & Kolaborasi
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed mb-4">
              Jelajahi direktori founder lintas industri: F&B, teknologi, retail,
              agensi, dan manufaktur yang telah terverifikasi.
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
              <div className="flex -space-x-2 overflow-hidden">
                <div className="w-7 h-7 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  HP
                </div>
                <div className="w-7 h-7 rounded-full bg-zinc-700 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  RS
                </div>
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  BS
                </div>
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  +
                </div>
              </div>
              <Link
                href="/network"
                className="text-xs font-bold text-[#0f3d64] hover:text-blue-700 flex items-center gap-1"
              >
                Buka Network <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
              KENAPA MERINTIS?
            </div>
            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-2">
                <span className="text-[#0f3d64] font-bold mt-0.5">✓</span>
                <div>
                  <strong className="text-zinc-900 font-bold">
                    Kurasi Member:
                  </strong>
                  <span className="text-zinc-500 ml-1">
                    Founder & business owner terverifikasi tanpa spam.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#0f3d64] font-bold mt-0.5">✓</span>
                <div>
                  <strong className="text-zinc-900 font-bold">
                    Meetup Rutin:
                  </strong>
                  <span className="text-zinc-500 ml-1">
                    Diskusi mendalam & coworking mingguan di café mitra.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#0f3d64] font-bold mt-0.5">✓</span>
                <div>
                  <strong className="text-zinc-900 font-bold">
                    Olahraga Bareng:
                  </strong>
                  <span className="text-zinc-500 ml-1">
                    Padel, mini soccer, badminton untuk networking santai.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-zinc-400 space-y-2 pt-2 px-1">
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              <Link href="/kemitraan" className="hover:text-zinc-600">
                Kemitraan
              </Link>
              <Link href="/akun" className="hover:text-zinc-600">
                Alat Bisnis
              </Link>
              <Link href="/akun" className="hover:text-zinc-600">
                Dokumen
              </Link>
              <Link href="/event" className="hover:text-zinc-600">
                Blog
              </Link>
              <Link href="/akun" className="hover:text-zinc-600">
                Bantuan
              </Link>
            </div>
            <div>© 2026 MERINTIS Indonesia. All rights reserved.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
