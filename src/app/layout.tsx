import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";

const fontArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-arabic",
});

const fontLatin = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-latin",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-mono",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Garment Planet OS | نظام تشغيل وإدارة مصانع الملابس الجاهزة (MES + ERP)",
    template: "%s | Garment Planet OS",
  },
  description:
    "نظام تشغيل وإدارة مصانع الملابس الجاهزة (MES + ERP): عزل لوط الصباغة، كفاءة الماركر، خطوط الحياكة SAM/SMV، فحص الجودة AQL وإعادة توزيع تكلفة المرفوض، وهامش التصدير.",
  applicationName: "Garment Planet OS",
  keywords: [
    "نظام تشغيل مصانع الملابس",
    "برنامج إدارة مصانع الملابس",
    "نظام MES ERP للملابس",
    "Garment MES",
    "Garment ERP",
    "Shade Lot",
    "Marker Efficiency",
    "SAM/SMV",
    "AQL",
    "FOB/CM",
  ],
  authors: [{ name: "Garment Planet OS" }],
  creator: "Garment Planet OS",
  publisher: "Garment Planet OS",
  category: "BusinessApplication",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Garment Planet OS",
    locale: "ar_EG",
    title: "Garment Planet OS | نظام تشغيل وإدارة مصانع الملابس الجاهزة",
    description:
      "تحكم في كل جنيه وكل متر داخل مصنعك من القماش حتى التصدير — عزل لوط الصباغة، كفاءة الماركر، 80 ماكينة حياكة بالبصمة، وفحص الجودة AQL مع العمل أوفلاين.",
    url: "/",
    images: [
      {
        url: "/og/og-home.png",
        width: 1200,
        height: 630,
        alt: "Garment Planet OS — نظام تشغيل وإدارة مصانع الملابس الجاهزة",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Garment Planet OS | نظام تشغيل وإدارة مصانع الملابس الجاهزة",
    description:
      "نظام تشغيل وإدارة مصانع الملابس الجاهزة (MES + ERP): عزل لوط الصباغة، كفاءة الماركر، خطوط الحياكة SAM/SMV، وفحص الجودة AQL.",
    images: ["/og/og-home.png"],
  },
  icons: {
    icon: [
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${fontArabic.variable} ${fontLatin.variable} ${fontMono.variable}`}
    >
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
