import type { Metadata } from "next";
import { Geist } from "next/font/google";
import ServiceWorkerRegistrar from "./components/ServiceWorkerRegistrar";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const BASE_URL = "https://habit-tracker-app.vercel.app";

export const metadata: Metadata = {
  title: "習慣トラッカー | 毎日の習慣を記録・継続",
  description: "毎日の習慣を記録してストリークを伸ばそう。ヒートマップで継続状況を可視化。登録不要・無料で使えるシンプルな習慣管理アプリ。",
  metadataBase: new URL(BASE_URL),
  openGraph: {
    title: "習慣トラッカー | 毎日の習慣を記録・継続",
    description: "毎日の習慣を記録してストリークを伸ばそう。ヒートマップで継続状況を可視化。",
    url: BASE_URL,
    siteName: "習慣トラッカー",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "習慣トラッカー | 毎日の習慣を記録・継続",
    description: "毎日の習慣を記録してストリークを伸ばそう。ヒートマップで継続状況を可視化。",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={`${geistSans.variable} h-full antialiased`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="習慣トラッカー" />
        <meta name="theme-color" content="#6366f1" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1032007530076908"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col bg-gray-50">
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
