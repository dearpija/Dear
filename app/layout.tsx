import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Mono, Noto_Sans_Thai, Noto_Serif_Thai } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai"],
  weight: ["400", "500", "600", "700"],
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["thai"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "คลินิกกระดูกและข้อ นพ.พลัฏฐ์ — ระบบนัดหมาย",
  description: "จองคิวออนไลน์ คลินิกกระดูกและข้อ นพ.พลัฏฐ์ (Palad Orthopedic Clinic)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${fraunces.variable} ${inter.variable} ${plexMono.variable} ${notoSansThai.variable} ${notoSerifThai.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
