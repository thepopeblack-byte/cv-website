import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RouteIntro } from "@/components/RouteIntro";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/experience",
  "Web3 Sales & Business Development | Kayode Popoola",
  "Kayode Popoola's progression to global sales leadership at Secret Network Foundation, alongside his blockchain intelligence work at CipherOwl.",
);

export default function ExperiencePage() {
  return (
    <>
      <Header />
      <main id="main-content" className="page-layer route-main pb-8">
        <RouteIntro
          eyebrow="Experience"
          title="Commercial and intelligence work, side by side."
          intro="Complete professional experience across sales leadership, strategic partnerships, ecosystem development, digital commerce, and blockchain intelligence."
        />
        <ExperienceTimeline />
      </main>
      <Footer />
    </>
  );
}
