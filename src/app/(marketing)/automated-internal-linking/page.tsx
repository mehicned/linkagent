import { LandingTemplate } from "@/components/marketing/LandingTemplate";
import { pageMetadata } from "@/lib/seo";
import { def } from "@/content/landing/automated-internal-linking";

export const metadata = pageMetadata({ ...def.meta, path: def.path });

export default function Page() {
  return <LandingTemplate def={def} />;
}
