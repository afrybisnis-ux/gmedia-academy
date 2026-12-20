"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, Role } from "@/context/AuthContext";
import {
  Users,
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  Compass,
  Briefcase,
  FileText,
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ExternalLink,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function DashboardLayout({ children, title, subtitle }: DashboardLayoutProps) {
  const { user, logout, switchRole } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  const handleRoleChange = (targetRole: Role) => {
    switchRole(targetRole);
    setRoleSwitcherOpen(false);
    if (targetRole === "super_admin") router.push("/super-admin");
    else if (targetRole === "admin") router.push("/admin");
    else router.push("/dashboard");
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const currentRole = user?.role || "member";

  const navLinks = [
    {
      label: "Portal Member",
      href: "/dashboard",
      icon: LayoutDashboard,
      badge: "Founder",
      visible: true,
    },
    {
      label: "Admin Panel",
      href: "/admin",
      icon: ShieldCheck,
      badge: "Moderasi",
      visible: currentRole === "admin" || currentRole === "super_admin",
    },
    {
      label: "Super Admin",
      href: "/super-admin",
      icon: ShieldAlert,
      badge: "Sistem",
      visible: currentRole === "super_admin",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col md:flex-row text-zinc-950">
      {/* ───────── Sidebar Desktop ───────── */}
      <aside className="hidden md:flex w-64 flex-col border-r border-zinc-200 bg-white">
        {/* Logo / Header */}
        <div className="h-16 px-6 border-b border-zinc-200 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center text-white font-semibold text-sm">
              M
            </div>
            <span className="font-bold text-lg tracking-tight text-zinc-950">MERINTIS</span>
          </Link>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200 uppercase tracking-wider">
            {currentRole === "super_admin" ? "Super" : currentRole === "admin" ? "Admin" : "Member"}
          </span>
        </div>

        {/* Navigation list */}
        <div className="flex-1 py-6 px-4 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 mb-2">
            Panel Navigasi
          </div>
          {navLinks.filter((link) => link.visible).map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-zinc-950 text-white font-semibold"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      isActive
                        ? "bg-zinc-800 text-zinc-300"
                        : "bg-zinc-100 text-zinc-500 border border-zinc-200"
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-6 pb-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 mb-2">
              Tautan Cepat
            </div>
            <Link
              href="/"
              className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-xl transition-colors"
            >
              <Compass className="w-4 h-4" strokeWidth={1.5} />
              <span>Lihat Landing Page</span>
              <ExternalLink className="w-3 h-3 ml-auto text-zinc-400" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* Current User Card in Sidebar */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {user?.avatarInitials || "US"}
              </div>
              <div className="truncate">
                <div className="text-xs font-bold text-zinc-950 truncate">
                  {user?.name || "Pengguna Demo"}
                </div>
                <div className="text-[11px] text-zinc-500 truncate">
                  {user?.email || "demo@merintis.id"}
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Keluar"
              className="p-1.5 text-zinc-400 hover:text-zinc-950 hover:bg-zinc-200/50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </aside>

      {/* ───────── Main Content Area ───────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-zinc-200 px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 text-zinc-700 hover:text-zinc-950 -ml-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-zinc-950">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-zinc-500 hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Universal Demo Role Switcher in Topbar (Development Only) */}
          <div className="flex items-center gap-3">
            {process.env.NODE_ENV === "development" && (
            <div className="relative">
              <button
                onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-semibold text-zinc-900 transition-colors shadow-2xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-zinc-500 hidden sm:inline">Role:</span>
                <span className="font-bold">
                  {currentRole === "super_admin"
                    ? "Super Admin"
                    : currentRole === "admin"
                    ? "Admin"
                    : "Member"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.5} />
              </button>

              {roleSwitcherOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-zinc-200 rounded-xl shadow-lg py-2 z-50 animate-slide-up">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-100">
                    Ganti Peran Demo (1-Klik)
                  </div>
                  <button
                    onClick={() => handleRoleChange("super_admin")}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-50 transition-colors ${
                      currentRole === "super_admin" ? "font-bold text-zinc-950 bg-zinc-50" : "text-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-3.5 h-3.5 text-zinc-900" strokeWidth={1.5} />
                      <span>Super Admin</span>
                    </div>
                    {currentRole === "super_admin" && (
                      <span className="text-[10px] bg-zinc-950 text-white px-1.5 py-0.5 rounded">Aktif</span>
                    )}
                  </button>
                  <button
                    onClick={() => handleRoleChange("admin")}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-50 transition-colors ${
                      currentRole === "admin" ? "font-bold text-zinc-950 bg-zinc-50" : "text-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-zinc-700" strokeWidth={1.5} />
                      <span>Admin Panel</span>
                    </div>
                    {currentRole === "admin" && (
                      <span className="text-[10px] bg-zinc-950 text-white px-1.5 py-0.5 rounded">Aktif</span>
                    )}
                  </button>
                  <button
                    onClick={() => handleRoleChange("member")}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-50 transition-colors ${
                      currentRole === "member" ? "font-bold text-zinc-950 bg-zinc-50" : "text-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <LayoutDashboard className="w-3.5 h-3.5 text-zinc-700" strokeWidth={1.5} />
                      <span>Member (Founder)</span>
                    </div>
                    {currentRole === "member" && (
                      <span className="text-[10px] bg-zinc-950 text-white px-1.5 py-0.5 rounded">Aktif</span>
                    )}
                  </button>
                </div>
              )}
            </div>
            )}

            <Link
              href="/"
              className="text-xs font-medium text-zinc-600 hover:text-zinc-950 hidden sm:inline-flex items-center gap-1"
            >
              Beranda <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-zinc-200 px-6 py-4 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
              Menu Navigasi
            </div>
            {navLinks.filter((link) => link.visible).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-2 text-sm font-medium ${
                  pathname === link.href ? "text-zinc-950 font-bold" : "text-zinc-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs text-zinc-500">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Keluar
              </button>
            </div>
          </div>
        )}

        {/* Main Content Body */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
