import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: ["300", "400", "500"], variable: "--font-cormorant" });
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Barber Luka — Konsulenti personal i flokëve",
  description: "Konsultë personale për flokët, mjekrën dhe produktet, nga Barber Luka.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen">
        <header className="no-print mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <Link href="/" className="display text-2xl">Barber Luka</Link>
          <nav className="flex items-center gap-6 text-[12px] uppercase tracking-[0.22em]">
            <Link href="/start">Konsulta</Link>
            <Link href="/account">Llogaria</Link>
          </nav>
        </header>
        {children}
        <footer className="no-print mx-auto mt-24 max-w-6xl border-t hair px-6 py-10 text-[12px] text-stone-3">
          © Barber Luka · Rekomandimet janë këshilla profesionale berberie, jo diagnozë mjekësore. Për probleme të lëkurës së kokës konsultohu me dermatologun.
          · <Link className="underline" href="/privacy">Privatësia</Link>
        </footer>
      </body>
    </html>
  );
}
