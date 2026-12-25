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
  title: "MERINTIS — Komunitas Pengusaha & Jaringan Kolaborasi B2B Indonesia",
  description:
    "Komunitas pengusaha dan pelatihan bisnis di Indonesia. Temukan supplier, vendor, distributor, klien B2B, dan mitra kerja sama usaha di satu tempat.",
  keywords: [
    "komunitas pengusaha",
    "pelatihan bisnis",
    "kolaborasi B2B",
    "jejaring bisnis",
    "UMKM Indonesia",
    "business matching",
    "merintis",
  ],
  openGraph: {
    title: "MERINTIS — Komunitas Pengusaha & Jaringan Kolaborasi B2B Indonesia",
    description:
      "Temukan mitra bisnis yang tepat, ikut pelatihan praktis, dan bangun kerja sama B2B bersama pengusaha Indonesia.",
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
