import type { Metadata } from "next";
import { Inter, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "EcoCampus AI — Sustainability Platform for Indian Colleges",
  description:
    "AI-powered campus sustainability management using IBM Granite RAG. Track energy, water, waste, carbon footprint, and SDG progress for your college.",
  keywords: ["sustainability", "AI", "campus", "IBM Granite", "SDG", "Chennai", "green campus"],
  authors: [{ name: "EcoCampus AI Team" }],
  openGraph: {
    title: "EcoCampus AI",
    description: "Making Indian college campuses greener with AI",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${dmSans.variable} font-sans antialiased`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
