import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { RouteIntro } from "@/components/RouteIntro";
import { pageMetadata, person } from "@/lib/seo";

export const metadata = pageMetadata(
  "/profile",
  "Kayode Popoola (Popeblack) | Blockchain Intelligence Analyst",
  "Meet Kayode Popoola, Blockchain Intelligence Analyst at CipherOwl and Head of Sales & Business Development at Secret Network Foundation.",
);

export default function ProfilePage() {
  return (
    <>
      <JsonLd data={{ "@type": "ProfilePage", url: person.url, mainEntity: person }} />
      <Header />
      <main id="main-content" className="page-layer route-main pb-8">
        <RouteIntro
          eyebrow="Profile"
          title="Kayode Popoola, also known as Popeblack."
          intro="I investigate cryptocurrency transactions at CipherOwl. At Secret Network Foundation, I lead global sales and partnerships for privacy-focused blockchain and AI infrastructure."
        />
        <About />
      </main>
      <Footer />
    </>
  );
}
