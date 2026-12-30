import { connection } from "next/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AskPortfolio } from "@/components/AskPortfolio";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/ask", "Ask Popeblack AI | Kayode Popoola",
  "Explore Kayode Popoola’s public work in blockchain intelligence, partnerships and AI safety through questions and linked sources.");

export default async function AskPage() {
  await connection();
  return (
    <>
      <Header />
      <main id="main-content" className="page-layer">
        <AskPortfolio enabled={Boolean(process.env.OPENAI_API_KEY?.trim())} />
      </main>
      <Footer />
    </>
  );
}
