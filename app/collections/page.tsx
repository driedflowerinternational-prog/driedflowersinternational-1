import View from "@/components/View";
import { metadataFor } from "@/lib/seo";

export const metadata = metadataFor("collections");

export default function Page() {
  return <View viewKey="collections" />;
}
