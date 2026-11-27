import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AirAware AI — Breathe Smarter. Live Healthier. Build Cleaner Communities.",
  description:
    "Intelligent companion for cleaner air and healthier living: India CPCB NAQI monitoring, personalized AI lifestyle guidance, smart daily routines, indoor air optimization, and community action.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
