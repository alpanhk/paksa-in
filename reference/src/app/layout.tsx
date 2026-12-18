import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter/standard.css";
import "@fontsource-variable/inter/standard-italic.css";
import "./globals.css";
import "./ios.css";
import "./dashboard.css";
import "./alarm.css";
import "./camera.css";

export const metadata: Metadata = {
  title: "Paksa-In — Emak-AI",
  description:
    "Pengingat harian yang minta bukti, bukan janji. Pilih level kegalakan Emak-AI dan coba alarm dengan verifikasi misi.",
  icons: { icon: "/paksa-in.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
