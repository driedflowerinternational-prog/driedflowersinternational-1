import View from "@/components/View";
import { metadataFor } from "@/lib/seo";

export const metadata = metadataFor("contact");

export default function Page() {
  return <View viewKey="contact" />;
}
