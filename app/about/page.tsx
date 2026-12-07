import View from "@/components/View";
import { metadataFor } from "@/lib/seo";

export const metadata = metadataFor("about");

export default function Page() {
  return <View viewKey="about" />;
}
