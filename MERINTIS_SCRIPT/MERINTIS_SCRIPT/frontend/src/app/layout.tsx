import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { MatchmakingProvider } from "@/context/MatchmakingContext";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "MERINTIS — Bangun Relasi. Kembangkan Bisnis. Wujudkan Impian.",
  description:
    "Platform kolaborasi bisnis untuk founder Indonesia. Temukan co-founder, mentor, investor, dan peluang bisnis di satu tempat.",
  keywords: ["startup", "founder", "bisnis", "Indonesia", "kolaborasi", "networking", "merintis"],
  openGraph: {
    title: "MERINTIS — Platform Kolaborasi Bisnis Indonesia",
    description: "Bangun Relasi. Kembangkan Bisnis. Wujudkan Impian.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} min-h-full antialiased`}>
      <body className="min-h-screen flex flex-col bg-[#fafafa] text-[#09090b] overflow-x-clip">
        <AuthProvider>
          <MatchmakingProvider>{children}</MatchmakingProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
