import { connection } from "next/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InvestigationLab } from "@/components/InvestigationLab";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/lab", "Interactive Investigation Lab | Kayode Popoola",
  "Follow a fictional payment trail, compare source records and decide what the evidence supports in two short interactive cases.");

export default async function LabPage() {
  await connection();
  return (
    <>
      <Header />
      <main id="main-content" className="page-layer">
        <InvestigationLab enabled={Boolean(process.env.OPENAI_API_KEY?.trim())} />
      </main>
      <Footer />
    </>
  );
}
