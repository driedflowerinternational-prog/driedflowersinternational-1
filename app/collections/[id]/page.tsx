import type { Metadata } from "next";
import { notFound } from "next/navigation";
import View from "@/components/View";
import { COLLECTION_IDS, metadataFor } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COLLECTION_IDS.map((id) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metadataFor("c-" + (await params).id);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!COLLECTION_IDS.includes(id)) notFound();
  return <View viewKey={"c-" + id} />;
}
