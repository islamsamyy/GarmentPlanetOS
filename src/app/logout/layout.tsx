import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "تسجيل الخروج",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LogoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
