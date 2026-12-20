"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

/* ─── Types ──────────────────────────────────────────── */
export type UserRole = "super_admin" | "admin" | "member";
export type Role = UserRole;

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatarInitials: string;
  category: string;
  joinedAt: string;
  status: "active" | "suspended";
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: User;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => AuthResponse;
  loginAs?: (role: UserRole) => void;
  register: (
    name: string,
    email: string,
    category: string,
    password?: string
  ) => AuthResponse;
  logout: () => void;
  switchRole?: (role: UserRole) => void;
  usersList: User[];
  updateUserRole: (userId: string, newRole: UserRole) => void;
  toggleUserStatus: (userId: string) => void;
}

/* ─── Real System Accounts ──────────────────────────── */
export const SYSTEM_ACCOUNTS: Record<UserRole, User> = {
  super_admin: {
    id: "usr-superadmin",
    name: "Hendri Pratama",
    email: "superadmin@merintis.id",
    password: "password123",
    role: "super_admin",
    avatarInitials: "HP",
    category: "Platform Executive",
    joinedAt: "Jan 2026",
    status: "active",
  },
  admin: {
    id: "usr-admin",
    name: "Ratna Sari",
    email: "admin@merintis.id",
    password: "password123",
    role: "admin",
    avatarInitials: "RS",
    category: "Community Operations & Kurator",
    joinedAt: "Feb 2026",
    status: "active",
  },
  member: {
    id: "usr-member",
    name: "Budi Santoso",
    email: "founder@merintis.id",
    password: "password123",
    role: "member",
    avatarInitials: "BS",
    category: "Founder & CEO — KargoKita",
    joinedAt: "Mar 2026",
    status: "active",
  },
};

// Alias for backwards compatibility
export const DEMO_ACCOUNTS = SYSTEM_ACCOUNTS;

const STORAGE_KEY_USER = "merintis_session_user";
const STORAGE_KEY_ALL = "merintis_all_users";

const SEED_USERS: User[] = [
  SYSTEM_ACCOUNTS.super_admin,
  SYSTEM_ACCOUNTS.admin,
  SYSTEM_ACCOUNTS.member,
  {
    id: "usr-004",
    name: "Ahmad Fauzi",
    email: "ahmad@logistikku.id",
    password: "password123",
    role: "member",
    avatarInitials: "AF",
    category: "Founder — Tech B2B",
    joinedAt: "Mar 2026",
    status: "active",
  },
  {
    id: "usr-005",
    name: "Siti Rahmawati",
    email: "siti@edukita.org",
    password: "password123",
    role: "member",
    avatarInitials: "SR",
    category: "Co-Founder — EdTech",
    joinedAt: "Mar 2026",
    status: "active",
  },
  {
    id: "usr-006",
    name: "Kevin Pratama",
    email: "kevin@fintechsol.co",
    password: "password123",
    role: "admin",
    avatarInitials: "KP",
    category: "Fintech Compliance",
    joinedAt: "Feb 2026",
    status: "active",
  },
];

/* ─── Context ────────────────────────────────────────── */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>(SEED_USERS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    // Initialize users list from storage or seed
    const storedAll = localStorage.getItem(STORAGE_KEY_ALL);
    let activeUsers = SEED_USERS;
    if (storedAll) {
      try {
        activeUsers = JSON.parse(storedAll);
        setUsersList(activeUsers);
      } catch {
        setUsersList(SEED_USERS);
      }
    } else {
      localStorage.setItem(STORAGE_KEY_ALL, JSON.stringify(SEED_USERS));
    }

    // Check existing active user session
    const storedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        const currentInDb = activeUsers.find((u) => u.id === parsed.id);
        setUserState(currentInDb || parsed);
      } catch {
        setUserState(null);
      }
    } else {
      // By default start as authenticated member (Budi Santoso) for seamless first-time review
      // or allow real login
      setUserState(SYSTEM_ACCOUNTS.member);
      localStorage.setItem(
        STORAGE_KEY_USER,
        JSON.stringify(SYSTEM_ACCOUNTS.member)
      );
    }
  }, []);

  const persistUser = (u: User | null) => {
    setUserState(u);
    if (u) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(u));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  };

  const login = (email: string, password?: string): AuthResponse => {
    const cleanEmail = email.trim().toLowerCase();
    const found = usersList.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!found) {
      return {
        success: false,
        message: "Alamat email ini belum terdaftar di sistem MERINTIS.",
      };
    }

    if (found.status === "suspended") {
      return {
        success: false,
        message:
          "Akun Anda sedang ditangguhkan (suspended). Silakan hubungi admin di support@merintis.id.",
      };
    }

    if (password && found.password && found.password !== password) {
      return {
        success: false,
        message: "Kata sandi yang Anda masukkan tidak sesuai.",
      };
    }

    persistUser(found);
    return {
      success: true,
      user: found,
    };
  };

  const register = (
    name: string,
    email: string,
    category: string,
    password?: string
  ): AuthResponse => {
    const cleanEmail = email.trim().toLowerCase();
    const exists = usersList.some(
      (u) => u.email.toLowerCase() === cleanEmail
    );

    if (exists) {
      return {
        success: false,
        message: "Alamat email ini sudah terdaftar. Silakan masuk.",
      };
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password: password || "password123",
      role: "member",
      avatarInitials:
        name
          .trim()
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join("")
          .toUpperCase() || "MB",
      category: category.trim(),
      joinedAt: "Okt 2026",
      status: "active",
    };

    persistUser(newUser);
    const updated = [newUser, ...usersList];
    setUsersList(updated);
    localStorage.setItem(STORAGE_KEY_ALL, JSON.stringify(updated));

    return {
      success: true,
      user: newUser,
    };
  };

  const logout = () => {
    persistUser(null);
  };

  const switchRole = (role: UserRole) => {
    const target = SYSTEM_ACCOUNTS[role];
    if (target) {
      persistUser(target);
    }
  };

  const loginAs = (role: UserRole) => {
    switchRole(role);
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    const updated = usersList.map((u) =>
      u.id === userId ? { ...u, role: newRole } : u
    );
    setUsersList(updated);
    localStorage.setItem(STORAGE_KEY_ALL, JSON.stringify(updated));
    if (user?.id === userId) {
      persistUser({ ...user, role: newRole });
    }
  };

  const toggleUserStatus = (userId: string) => {
    const updated = usersList.map((u) =>
      u.id === userId
        ? {
            ...u,
            status: (u.status === "active" ? "suspended" : "active") as
              | "active"
              | "suspended",
          }
        : u
    );
    setUsersList(updated);
    localStorage.setItem(STORAGE_KEY_ALL, JSON.stringify(updated));
    if (user?.id === userId) {
      const found = updated.find((u) => u.id === userId);
      if (found) persistUser(found);
    }
  };

  if (!ready) return null;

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
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
