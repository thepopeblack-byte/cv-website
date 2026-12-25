import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/Container";
import { courtroomArticleSlug, forumArticleSlug } from "@/data/articles";
import styles from "./About.module.css";

const proof = [
  {
    label: "Commercial leadership",
    title: "Secret Network",
    description: "A progression from regional ecosystem building to global sales and business-development leadership.",
    links: [{ href: "/impact#secret-foundation", action: "View workstream" }],
  },
  {
    label: "Blockchain intelligence",
    title: "CipherOwl",
    description: "Two shops sent me the same payment address. Their messages revealed a connection I couldn’t see on the blockchain alone.",
    links: [
      { href: `/blog/${forumArticleSlug}`, action: "From Forum to Blockchain" },
      { href: "/impact#cipherowl", action: "View case" },
    ],
  },
  {
    label: "Published analysis",
    title: "Hacken",
    description: "My Hacken writing covers stolen-asset tracing and, in a piece co-authored with Dmytro Zap, AI agent security.",
    links: [
      { href: "https://hacken.io/discover/tracing-bybit-billion/", action: "Bybit analysis", external: true },
      { href: "/blog/ai-agent-security", action: "AI agent security" },
    ],
  },
];

export function About() {
  return (
    <section id="about" data-nav-group="profile" className={styles.section}>
      <Container>
        <div className={styles.narrative}>
          <div>
            <p className="meta-stack">Career narrative</p>
            <h2>Commercial execution and investigative discipline.</h2>
          </div>
          <div className={styles.body}>
            <p>I began in digital-commerce sales and community-led technology work. At Secret Network I moved from an ambassadorial and regional ecosystem role into Business Development Associate and Manager positions, then Head of Sales &amp; Business Development. Jillian Godsil&apos;s independent Blockleaders profile traces that progression.</p>
            <p>From 2024 onward I sourced leads, introduced prospective partners and developed opportunities with colleagues. Today I lead global commercial work for privacy-focused blockchain and confidential-computing infrastructure: connecting founders, enterprises and technical teams, negotiating pathways and helping partnerships reach implementation. The engineers build the technology; I help bring it to market. My experience in African markets is a proof point of execution, not a limit on my international remit.</p>
            <p>Fina was a project I supported while working with Secret, not an unrelated employer or a Foundation revenue line. I worked on its community, product and social marketing and adoption. I also led the separately funded Cosmos Hub Nigeria programme.</p>
            <p>At CipherOwl, I combine transaction analysis with open-source research to establish links between wallet addresses and real-world services. A question I keep coming back to is what the evidence actually tells us about who controls a wallet.</p>
            <p>
              I put that question to Nigerian law enforcement officers in Abuja as a guest instructor on a Royal Canadian Mounted Police (RCMP) course. In{" "}
              <Link href={`/blog/${courtroomArticleSlug}`} className="text-link">
                From Blockchain to the Courtroom
              </Link>
              , I share how I designed a simulated investigation and asked officers to explain what they could prove in court.
            </p>
          </div>
        </div>
        <div className={styles.proof} aria-label="Career evidence">
          {proof.map((item) => (
            <article key={item.title}>
              <p className="meta-stack">{item.label}</p>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className={styles.proofLinks}>
                {item.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    target={"external" in link && link.external ? "_blank" : undefined}
                    rel={"external" in link && link.external ? "noopener noreferrer" : undefined}
                    className="text-link inline-flex items-center gap-1"
                  >
                    {link.action} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
