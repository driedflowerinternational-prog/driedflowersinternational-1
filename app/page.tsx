import View from "@/components/View";
import { metadataFor } from "@/lib/seo";

export const metadata = metadataFor("home");

export default function Home() {
  return <View viewKey="home" />;
}
