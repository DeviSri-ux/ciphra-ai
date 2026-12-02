import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Ciphra AI — Optical Pre-Tap Security & Receipt Forensics Lab",
  description:
    "Stop untouchable fake .gov links, deceptive UPI traps, malicious QRishing codes, and forged payment receipts before your finger taps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen max-w-[100vw] overflow-x-hidden bg-[#FFFFFF] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
