/* eslint-disable @next/next/no-page-custom-font */
import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen max-w-[100vw] overflow-x-hidden bg-[#FFFFFF] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
