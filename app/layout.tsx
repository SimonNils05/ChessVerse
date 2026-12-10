import type { Metadata } from "next";
import { LanguageProvider } from "@/components/language";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChessVerse — Schach, das verbindet",
  description: "Spiele Schach, teile deine Gedanken und finde deine Community.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
