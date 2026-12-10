import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FILMORA — Find Your Next Favorite",
  description: "Discover your next favorite movie or series with FILMORA.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
