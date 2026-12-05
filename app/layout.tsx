import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dried Flower International",
  description:
    "Dried Flower International — Kolkata-based producer and exporter of natural dried flowers, exotics, potpourri, shola flowers and handmade décor since 1997.",
  icons: { icon: { url: "/logo.png", type: "image/png" } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/* theme: dark by default, visitor's choice remembered — runs before first paint */
const themeScript = `(function(){
  var t = "dark";
  try { var s = localStorage.getItem("dfi-theme"); if (s === "light" || s === "dark") t = s; } catch(e) {}
  document.documentElement.setAttribute("data-theme", t);
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400;1,6..96,500&family=Jost:wght@300;400;500&display=swap"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
