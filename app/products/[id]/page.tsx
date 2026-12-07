import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/View";
import { metadataFor } from "@/lib/seo";
import { PRODUCTS } from "@/lib/products";

type Props = { params: Promise<{ id: string }> };

const IDS = new Set(PRODUCTS.map((p) => p.id));

/* Every product is pre-rendered; old alias ids redirect to the canonical id (see next.config.ts). */
export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metadataFor("p-" + (await params).id);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!IDS.has(id)) notFound();
  return <View viewKey={"p-" + id} />;
}
