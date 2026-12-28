import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RouteIntro } from "@/components/RouteIntro";
import { WorkEvidence } from "@/components/WorkEvidence";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/impact",
  "Crypto Investigations & Web3 Partnerships | Kayode Popoola",
  "Explore Kayode Popoola's case studies on wallet attribution, crypto investigation training in Abuja, Secret Network partnerships and Cosmos Hub Nigeria.",
);

export default function ImpactPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="page-layer route-main pb-8">
        <RouteIntro
          eyebrow="Work & Evidence"
          title="Crypto investigations and Web3 partnerships."
          intro="How I investigate wallet activity, teach officers to assess blockchain evidence and work with partners to bring confidential AI applications to market."
        />
        <WorkEvidence />
      </main>
      <Footer />
    </>
  );
}
