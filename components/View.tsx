import { renderView } from "@/lib/views";
import { breadcrumbJsonLd, collectionJsonLd, organizationJsonLd, productPageJsonLd } from "@/lib/seo";

/** Server-rendered page body for a route key, plus its structured data. */
export default function View({ viewKey }: { viewKey: string }) {
  const html = renderView(viewKey) ?? "";
  const ld = [
    ...(viewKey === "home" ? organizationJsonLd() : []),
    breadcrumbJsonLd(viewKey),
    collectionJsonLd(viewKey),
    productPageJsonLd(viewKey),
  ].filter(Boolean);
  return (
    <>
      <main id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      {ld.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, "\\u003c") }}
        />
      )}
    </>
  );
}
