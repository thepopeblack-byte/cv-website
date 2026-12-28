import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import {
  HomeExperiencePreview,
  HomeExpertisePreview,
  HomeImpactPreview,
} from "@/components/HomeOverview";
import { LatestWriting } from "@/components/LatestWriting";
import { JsonLd } from "@/components/JsonLd";
import { SubstackSignup } from "@/components/SubstackSignup";
import { siteDescription } from "@/data/site";
import { pageMetadata, person, website } from "@/lib/seo";

export const metadata = pageMetadata(
  "",
  "Kayode Popoola | Blockchain Intelligence & Web3 Partnerships",
  siteDescription,
);

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@graph": [website, person] }} />
      <Header />
      <main id="main-content" className="page-layer home-overview pb-6">
        <Hero />
        <HomeImpactPreview />
        <HomeExpertisePreview />
        <HomeExperiencePreview />
        <LatestWriting />
        <section className="page-layer py-8 md:py-10">
          <div className="container-shell">
            <SubstackSignup variant="compact" location="homepage" />
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
