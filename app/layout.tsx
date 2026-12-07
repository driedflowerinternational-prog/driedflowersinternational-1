import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import { SiteBottom, SiteTop } from "@/components/SiteShell";
import { DEFAULT_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

/* Self-hosted by Next.js (no render-blocking request to Google); same families as before. */
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-bodoni",
});
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], display: "swap", variable: "--font-jost" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description:
    "Dried Flower International — Kolkata-based producer and exporter of natural dried flowers, exotics, potpourri, shola flowers and handmade décor since 1997.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Dried flowers",
  icons: { icon: { url: "/logo.png", type: "image/png" }, apple: "/logo.png" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", images: [{ url: DEFAULT_IMAGE, alt: SITE_NAME }] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false },
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.GOOGLE_SITE_VERIFICATION,
          other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#141511", // the site opens in dark mode by default
};

/* theme: dark by default, visitor's choice remembered — runs before first paint */
const themeScript = `(function(){
  var t = "dark";
  try { var s = localStorage.getItem("dfi-theme"); if (s === "light" || s === "dark") t = s; } catch(e) {}
  document.documentElement.setAttribute("data-theme", t);
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>
        <SiteTop />
        {children}
        <SiteBottom />
      </body>
    </html>
  );
}
