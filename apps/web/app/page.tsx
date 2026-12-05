import { LandingPage } from "@/components/home/landing-page";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ path: "/" });

export default function HomePage() {
  return <LandingPage />;
}
