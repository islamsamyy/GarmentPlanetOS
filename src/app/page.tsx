import type { Metadata } from "next";
import { HomePageClient } from "@/components/HomePageClient";
import { HOME_FAQS } from "@/lib/home-faqs";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title: "Garment Planet OS | نظام تشغيل وإدارة مصانع الملابس الجاهزة (MES + ERP)",
  description:
    "نظام تشغيل وإدارة مصانع الملابس الجاهزة (MES + ERP): عزل لوط الصباغة، كفاءة الماركر، خطوط الحياكة SAM/SMV، فحص الجودة AQL وإعادة توزيع تكلفة المرفوض، وهامش التصدير.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Garment Planet OS | نظام تشغيل وإدارة مصانع الملابس الجاهزة",
    description:
      "تحكم في كل جنيه وكل متر داخل مصنعك من القماش حتى التصدير — عزل لوط الصباغة، كفاءة الماركر، 80 ماكينة حياكة بالبصمة، وفحص الجودة AQL مع العمل أوفلاين.",
    url: "/",
  },
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Garment Planet OS",
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Garment Planet OS",
        url: SITE_URL,
        inLanguage: "ar-EG",
      },
      {
        "@type": "SoftwareApplication",
        name: "Garment Planet OS",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web / PWA",
        inLanguage: "ar-EG",
        publisher: { "@id": `${SITE_URL}/#organization` },
        featureList: [
          "عزل لوط الصباغة Shade Lot",
          "كفاءة الماركر Marker Efficiency",
          "خطوط الحياكة SAM/SMV",
          "فحص الجودة AQL وإعادة توزيع تكلفة المرفوض",
          "التعبئة والتصدير Ratio Pack",
          "هامش التصدير FOB/CM",
          "المحاسبة العامة والتكاليف COGM",
          "إدارة العملاء والصفقات CRM",
          "تخصيص White-Label لكل مصنع",
          "تشغيل أرضية المصنع بدون إنترنت Offline PWA",
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((f) => ({
          "@type": "Question",
          name: f.qAr,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.aAr,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageClient />
    </>
  );
}
