import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/products";
import { COLLECTION_IDS, abs } from "@/lib/seo";
import { keyToPath } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (key: string, priority: number, changeFrequency: "weekly" | "monthly" = "monthly", images?: string[]) => ({
    url: abs(keyToPath(key)!),
    lastModified: now,
    changeFrequency,
    priority,
    ...(images ? { images } : {}),
  });
  return [
    page("home", 1, "weekly"),
    page("collections", 0.9, "weekly"),
    ...COLLECTION_IDS.map((id) => page("c-" + id, 0.8, "weekly")),
    page("pine", 0.8),
    page("bleaching", 0.7),
    page("flocking", 0.7),
    page("process", 0.6),
    page("about", 0.6),
    page("contact", 0.7),
    ...PRODUCTS.map((p) =>
      page("p-" + p.id, p.featured ? 0.8 : 0.6, "monthly", [...p.imgs, ...(p.extra || []).map((e) => e.f)].map((f) => abs(`/img/${f}.webp`))),
    ),
  ];
}
