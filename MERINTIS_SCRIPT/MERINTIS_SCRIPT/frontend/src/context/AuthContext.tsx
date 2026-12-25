"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Role = "member" | "admin" | "super_admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarInitials: string;
  category?: string;
  joinedAt: string;
  status: "active" | "suspended";
}

export const DEMO_ACCOUNTS: Record<Role, User> = {
  super_admin: {
    id: "usr-superadmin",
    name: "Hendri Pratama (Super Admin)",
    email: "superadmin@merintis.id",
    role: "super_admin",
    avatarInitials: "SA",
    category: "Platform Executive",
    joinedAt: "Jan 2026",
    status: "active",
  },
  admin: {
    id: "usr-admin",
    name: "Ratna Sari (Moderator & Kurasi)",
    email: "admin@merintis.id",
    role: "admin",
    avatarInitials: "AD",
    category: "Community Operations",
    joinedAt: "Feb 2026",
    status: "active",
  },
  member: {
    id: "usr-member",
    name: "Budi Santoso (Pengusaha Demo)",
    email: "anggota@merintis.id",
    role: "member",
    avatarInitials: "BS",
    category: "Pemilik Usaha — KargoKita",
    joinedAt: "Mar 2026",
    status: "active",
  },
};

interface AuthContextType {
  user: User | null;
  login: (email: string) => boolean;
  loginAs: (role: Role) => void;
  register: (name: string, email: string, category: string) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
  usersList: User[];
  updateUserRole: (userId: string, newRole: Role) => void;
  toggleUserStatus: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "merintis_session_user";
const USERS_STORAGE_KEY = "merintis_all_users";

const INITIAL_USERS: User[] = [
  DEMO_ACCOUNTS.super_admin,
  DEMO_ACCOUNTS.admin,
  DEMO_ACCOUNTS.member,
  {
    id: "usr-004",
    name: "Ahmad Fauzi",
    email: "ahmad@logistikku.id",
    role: "member",
    avatarInitials: "AF",
    category: "Pemilik Usaha — Logistik B2B",
    joinedAt: "Mar 2026",
    status: "active",
  },
  {
    id: "usr-005",
    name: "Siti Rahmawati",
    email: "siti@edukita.org",
    role: "member",
    avatarInitials: "SR",
    category: "Pemilik Usaha — Pelatihan & Jasa",
    joinedAt: "Mar 2026",
    status: "active",
  },
  {
    id: "usr-006",
    name: "Kevin Pratama",
    email: "kevin@fintechsol.co",
    role: "admin",
    avatarInitials: "KP",
    category: "Fintech Compliance",
    joinedAt: "Feb 2026",
    status: "active",
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>(INITIAL_USERS);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load persisted session
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        setUser(DEMO_ACCOUNTS.member);
      }
    } else {
      // Default initial session for immediate exploration
      setUser(DEMO_ACCOUNTS.member);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_ACCOUNTS.member));
    }

    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (savedUsers) {
      try {
        setUsersList(JSON.parse(savedUsers));
      } catch {
        setUsersList(INITIAL_USERS);
      }
    } else {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
    }
  }, []);

  const saveUserSession = (newUser: User | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = (email: string): boolean => {
    const existing = usersList.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.status === "active"
    );
    if (existing) {
      saveUserSession(existing);
      return true;
    }
    return false;
  };

  const loginAs = (role: Role) => {
    if (process.env.NODE_ENV !== "development") return;
    const demo = DEMO_ACCOUNTS[role];
    saveUserSession(demo);
  };

  const register = (name: string, email: string, category: string) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: "member",
      avatarInitials: name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "MB",
      category,
      joinedAt: "Okt 2026",
      status: "active",
    };
    saveUserSession(newUser);
    const updated = [newUser, ...usersList];
    setUsersList(updated);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
  };

  const logout = () => {
    saveUserSession(null);
  };

  const switchRole = (newRole: Role) => {
    if (process.env.NODE_ENV !== "development") return;
    loginAs(newRole);
  };

  const updateUserRole = (userId: string, newRole: Role) => {
    if (user?.role !== "super_admin") return;
    const updated = usersList.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
    setUsersList(updated);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
    if (user?.id === userId) {
      saveUserSession({ ...user, role: newRole });
    }
  };

  const toggleUserStatus = (userId: string) => {
    if (user?.role !== "super_admin") return;
    const updated: User[] = usersList.map((u) =>
      u.id === userId
        ? { ...u, status: (u.status === "active" ? "suspended" : "active") as "active" | "suspended" }
        : u
    );
    setUsersList(updated);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
    if (user?.id === userId) {
      const current = updated.find((u) => u.id === userId);
      if (current) saveUserSession(current);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginAs,
        register,
        logout,
        switchRole,
        usersList,
        updateUserRole,
        toggleUserStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
