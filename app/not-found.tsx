import type { Metadata } from "next";
import View from "@/components/View";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return <View viewKey="404" />;
}
