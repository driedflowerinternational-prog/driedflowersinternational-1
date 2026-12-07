import View from "@/components/View";
import { metadataFor } from "@/lib/seo";

export const metadata = metadataFor("pine");

export default function Page() {
  return <View viewKey="pine" />;
}
