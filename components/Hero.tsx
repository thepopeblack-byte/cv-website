"use client";

import { ArrowUpRight, Fingerprint, MessageCircleQuestion } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/Container";
import { GameInvite } from "@/components/GameInvite";
import { LiveClock } from "@/components/LiveClock";
import { profile } from "@/data/profile";
import interactive from "./Interactive.module.css";

type HeroAction = {
  label: string;
  href: string;
  variant: string;
  external?: boolean;
  download?: boolean;
};

const heroActions: HeroAction[] = [
  {
    label: "Discuss a role",
    href: `mailto:${profile.email}?subject=Senior%20commercial%20opportunity`,
    variant: "button-primary",
  },
  { label: "Selected Work", href: "/impact", variant: "button-secondary" },
  {
    label: "Download CV",
    href: profile.cvUrl,
    variant: "button-ghost",
    download: true,
  },
  {
    label: "Book a Call",
    href: profile.bookCallUrl,
    variant: "button-ghost",
    external: true,
  },
];

const proofLinks = [
  {
    label: "RCMP training in Abuja",
    href: "https://www.linkedin.com/posts/markrysanek_cryptofraud-financialcrime-cybercrime-ugcPost-7535579658076090370-rrsA/",
  },
  {
    label: "Secret Network partnerships",
    href: "https://blockleaders.io/kayode-popoola-commercial-achievements-and-international-partnerships/",
  },
  {
    label: "Bybit analysis on Hacken",
    href: "https://hacken.io/discover/tracing-bybit-billion/",
  },
];

export function Hero() {
  return (
    <section
      id="profile"
      data-nav-group="profile"
      data-scene-label="Profile"
      className="page-layer pt-8"
    >
      <span id="top" className="anchor-alias" aria-hidden="true" />
      <span id="home" className="anchor-alias" aria-hidden="true" />
      <Container>
        <div className="section-frame">
          <div className="grid gap-10 lg:grid-cols-[0.34fr_0.66fr]">
            <div className="space-y-8">
              <div className="meta-stack space-y-2">
                <LiveClock />
                <div>BLOCKCHAIN INTELLIGENCE / FINANCIAL CRIME</div>
                <div>GLOBAL COMMERCIAL LEADERSHIP</div>
              </div>

              <div className="hero-actions">
                {heroActions.map((link) => (
                  <div key={link.label} className="hero-action-item">
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      download={link.download}
                      className={`${link.variant} text-sm`}
                    >
                      {link.label}
                      {link.external ? <ArrowUpRight size={13} /> : null}
                    </Link>
                  </div>
                ))}
              </div>
              <nav aria-label="Interactive portfolio" className={interactive.entry}>
                <Link href="/ask"><MessageCircleQuestion size={17} aria-hidden="true" />Ask Popeblack AI</Link>
                <Link href="/lab"><Fingerprint size={18} aria-hidden="true" />Investigation Lab</Link>
              </nav>
              <GameInvite />
            </div>

            <div>
              <div className="meta-stack">Secret Network Foundation · CipherOwl</div>
              <h1 className="mt-4 font-['Sora'] text-[4rem] leading-none text-[var(--foreground)] sm:text-[5rem] lg:text-[6rem]">
                Kayode Popoola
              </h1>
              <div className="hero-pillar-stack mt-5">
                <p>Blockchain intelligence. Commercial leadership.</p>
              </div>
              <nav className="hero-evidence-links mt-7" aria-label="Public evidence">
                <span className="meta-stack">Public evidence</span>
                {proofLinks.map((link) => (
                  <Link key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                    {link.label}<ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                ))}
              </nav>
              <div className="mt-6 max-w-4xl space-y-5 text-[1.08rem] leading-9 text-[var(--muted-strong)]">
                <p>
                  As a Blockchain Intelligence Analyst at CipherOwl, I trace
                  cryptocurrency transactions and use open-source evidence to
                  assess who controls a wallet.
                </p>
                <p>
                  As Head of Sales &amp; Business Development at Secret Network
                  Foundation, I lead global sales and partnerships for blockchain
                  and AI infrastructure that keeps sensitive data private.
                </p>
              </div>

            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
