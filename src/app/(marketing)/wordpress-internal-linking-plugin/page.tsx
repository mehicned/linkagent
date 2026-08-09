import { LandingTemplate } from "@/components/marketing/LandingTemplate";
import { pageMetadata } from "@/lib/seo";
import { def } from "@/content/landing/wordpress-internal-linking-plugin";

export const metadata = pageMetadata({ ...def.meta, path: def.path });

export default function Page() {
  return <LandingTemplate def={def} />;
}
