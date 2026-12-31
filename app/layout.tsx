import type { Metadata } from "next";
import { EB_Garamond, Great_Vibes } from "next/font/google";
import "./globals.css";

/* ──────────────────────────────────────────────
   Font Configuration (self-hosted via next/font)
   ────────────────────────────────────────────── */

/** The hand of the shop: its name, headings and accents, through the class `heading`. */
const vibes = Great_Vibes({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-hand",
  display: "swap",
});

/**
 * Everything that has to be read quickly: prices, menus, buttons, text, forms. The italic, because it has the slant and
 * the thick and thin of the script, with letters and figures that stand apart.
 * The TV board has faces of its own, see app/bang-gia-vang/layout.tsx
 */
const garamond = EB_Garamond({
  subsets: ["latin", "vietnamese"],
  style: "italic",
  variable: "--font-body",
  display: "swap",
});

/* ──────────────────────────────────────────────
   Metadata
   ────────────────────────────────────────────── */

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  // Not VERCEL_URL: that is the address of one deployment, which visitors may not be allowed to open
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
};

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: "Bảng Giá Vàng - Vàng Bạc Hồng Hằng",
  description: "Trang cập nhật giá vàng bạc 9999, vàng tây, vàng ý, trang sức trực tuyến mỗi ngày tại Vàng Bạc Hồng Hằng - Hải Lựu, Sông Lô, Vĩnh Phúc.",
  keywords: ["Giá vàng", "Vàng bạc Hồng Hằng", "Giá vàng 9999", "Giá vàng hôm nay", "Trang sức vàng", "Tiệm vàng Hồng Hằng", "Sông Lô", "Vĩnh Phúc"],
  authors: [{ name: "Vàng Bạc Hồng Hằng" }],
  openGraph: {
    title: "Bảng Giá Vàng - Vàng Bạc Hồng Hằng",
    description: "Cập nhật bảng giá vàng 9999, nữ trang, nhẫn tròn trơn trực tuyến nhanh nhất và chính xác nhất tại Vàng Bạc Hồng Hằng.",
    url: "/",
    siteName: "Vàng Bạc Hồng Hằng",
    locale: "vi_VN",
    type: "website",
  },
  alternates: {
    canonical: "/",
  },
};

/* ──────────────────────────────────────────────
   Root Layout
   ────────────────────────────────────────────── */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${vibes.variable} ${garamond.variable} dark`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

