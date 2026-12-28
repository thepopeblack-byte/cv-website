import { Certifications } from "@/components/Certifications";
import { Education } from "@/components/Education";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RouteIntro } from "@/components/RouteIntro";
import { Skills } from "@/components/Skills";
import { SpeakingMedia } from "@/components/SpeakingMedia";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/expertise",
  "Blockchain Intelligence, OSINT & Training | Kayode Popoola",
  "Explore Kayode Popoola's training, talks and credentials in blockchain intelligence, financial crime analysis, digital asset risk and Web3 growth.",
);

export default function ExpertisePage() {
  return (
    <>
      <Header />
      <main id="main-content" className="page-layer route-main pb-8">
        <RouteIntro
          eyebrow="Expertise"
          title="Blockchain intelligence and market adoption."
          intro="I combine transaction tracing with open-source intelligence (OSINT) to assess digital asset risk. In my commercial work, I develop partnerships for blockchain and confidential computing products."
        />
        <Skills />
        <Certifications />
        <Education />
        <SpeakingMedia />
      </main>
      <Footer />
    </>
  );
}
