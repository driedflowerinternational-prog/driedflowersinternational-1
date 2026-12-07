import type { NextConfig } from "next";
import { PRODUCTS } from "./lib/products";

/* Some products had a second id in the original site; keep those URLs working. */
const aliasRedirects = PRODUCTS.flatMap((p) =>
  (p.aliases || []).map((a) => ({ source: `/products/${a}`, destination: `/products/${p.id}`, permanent: true })),
);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/customisation", destination: "/customisation/pine-cones", permanent: false },
      { source: "/index.html", destination: "/", permanent: true },
      ...aliasRedirects,
    ];
  },
};

export default nextConfig;
