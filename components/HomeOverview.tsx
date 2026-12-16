import { ArrowUpRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/Container";
import { MobileSwipeRegion } from "@/components/MobileSwipeRegion";
import { SectionReveal } from "@/components/SectionReveal";
import { certifications } from "@/data/certifications";
import { experience } from "@/data/experience";
import { portfolioItems, speakingMediaItems } from "@/data/portfolio";
import { profile } from "@/data/profile";

const capabilities = [
  {
    title: "Blockchain intelligence",
    items: ["Transaction tracing", "Wallet attribution", "Entity research", "Open-source intelligence"],
  },
  {
    title: "Commercial leadership",
    items: ["Enterprise sales", "Lead sourcing", "Commercial proposals", "Deal negotiation"],
  },
  {
    title: "Financial crime",
    items: ["Fraud investigations", "Digital evidence", "Transaction monitoring", "AML/CFT"],
  },
  {
    title: "Partnerships",
    items: ["Partner development", "Go-to-market strategy", "Product adoption", "Developer programmes"],
  },
];

const featuredCredentials = certifications.filter(({ title }) =>
  title === "AML/CFT Risk-Based Supervision of Financial Institutions" ||
  title === "Operational Analysis of Suspicious Transaction Reports",
);

const roleHighlights = [
  {
    company: "Secret Network Foundation",
    caseHref: "/impact#secret-africa",
    caseLabel: "Explore my developer workshops",
    bullets: [
      "Source opportunities with AI and blockchain teams and negotiate commercial terms with colleagues.",
      "Work with engineers and partners to move from a proposed use case to integration and paid usage.",
    ],
  },
  {
    company: "CipherOwl Inc.",
    caseHref: "/impact#cipherowl",
    caseLabel: "Read the CipherOwl case",
    bullets: [
      "Research wallet addresses linked to OTC desks, marketplaces and escrow services.",
      "Document the sources, transaction patterns and limits of each attribution so another analyst can review it.",
    ],
  },
];

function PreviewLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="button-secondary home-preview-link">
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
    </Link>
  );
}

export function HomeImpactPreview() {
  const cases = [
    {
      href: "/impact#secret-foundation",
      image: portfolioItems[0].image,
      alt: "Kayode Popoola with the Secret Network team",
      label: "Secret Network · Partnerships",
      title: "Taking confidential AI to market",
      summary:
        "I helped develop Secret Network’s partnerships with Morpheus and AITECH Cloud Network, working with their teams and our engineers to protect sensitive data in AI applications.",
      link: "Read the Secret case",
    },
    {
      href: "/impact#crypto-investigations-training",
      image: "/images/popeblack/proof/rcmp-training-abuja.jpg",
      alt: "Kayode Popoola guiding officers through a blockchain transaction during the RCMP course in Abuja",
      label: "RCMP · Guest instructor",
      title: "Teaching crypto investigations in Abuja",
      summary:
        "I designed a simulated fraud case and led a full day of training for Nigerian law enforcement officers. Using CipherOwl, they traced the funds and examined what they could prove in court.",
      link: "Explore the training case",
    },
  ];

  return (
    <section
      id="impact-preview"
      data-nav-group="impact"
      className="page-layer home-preview-section py-14 md:py-16"
    >
      <Container>
        <SectionReveal className="section-frame home-preview">
          <div className="home-preview-heading">
            <div>
              <div className="meta-stack">Work &amp; Evidence</div>
              <h2 className="section-title">
                Selected work
              </h2>
            </div>
            <PreviewLink href="/impact">Explore Work & Evidence</PreviewLink>
          </div>

          <div className="home-impact-features">
            {cases.map((item) => (
              <article key={item.href} className="home-feature">
                <div className="home-project-image">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1152px) 540px, (min-width: 768px) 48vw, 100vw"
                  />
                </div>
                <div className="meta-stack">{item.label}</div>
                <h3>
                  <Link href={item.href}>{item.title}</Link>
                </h3>
                <p>{item.summary}</p>
                <span className="text-link" aria-hidden="true">
                  {item.link}
                  <ArrowUpRight size={14} />
                </span>
              </article>
            ))}
          </div>
          <p className="home-secondary-proof">
            I led the <Link href="/impact#cosmos-hub-africa" className="text-link">Cosmos Hub Nigeria</Link> developer
            programme. ATOM Accelerator approved $27,250 in funding, and our
            Naija HackATOM programme received 50+ project submissions.
          </p>
        </SectionReveal>
      </Container>
    </section>
  );
}

export function HomeExpertisePreview() {
  const featuredSpeaking = speakingMediaItems.find((item) => item.videoWatchUrl === profile.youtube);

  return (
    <section
      id="expertise-preview"
      data-nav-group="expertise"
      className="page-layer home-preview-section py-14 md:py-16"
    >
      <Container>
        <SectionReveal className="section-frame home-preview">
          <div className="home-preview-heading">
            <div>
              <div className="meta-stack">Expertise</div>
              <h2 className="section-title">
                Capabilities in practice
              </h2>
            </div>
            <PreviewLink href="/expertise">Explore Full Expertise</PreviewLink>
          </div>

          <MobileSwipeRegion
            className="home-expertise-row"
            label="Featured capability areas"
          >
            {capabilities.map((group) => (
              <article key={group.title} className="home-expertise-group">
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </MobileSwipeRegion>

          <div className="home-credential-summary">
            <div>
              <div className="meta-stack bronze-label">Featured credentials</div>
              {featuredCredentials.map((credential) => (
                <p key={credential.title}>
                  <strong>{credential.title}</strong>
                  <span>{credential.issuer}</span>
                </p>
              ))}
            </div>
            <div>
              <div className="meta-stack">Education</div>
              <p>
                <strong>{profile.education.degree}</strong>
                <span>{profile.education.school}</span>
              </p>
            </div>
          </div>

          <div className="home-speaking-proof">
            {featuredSpeaking ? (
              <Link
                href={profile.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="home-speaking-preview"
                aria-label={`Watch ${featuredSpeaking.title}`}
              >
                <div className="home-speaking-image">
                  <Image
                    src={featuredSpeaking.image}
                    alt={featuredSpeaking.imageAlt ?? featuredSpeaking.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 34vw, 100vw"
                  />
                  <span className="home-speaking-play" aria-hidden="true">
                    <Play size={18} fill="currentColor" />
                  </span>
                </div>
                <div className="home-speaking-copy">
                  <div className="meta-stack bronze-label">
                    Encryption Day · Argentina
                  </div>
                  <h3>Encryption Lab: FHE in Real Life</h3>
                  <p>
                    How can an application use sensitive data without seeing it?
                    I joined the discussion on practical uses of fully homomorphic encryption.
                  </p>
                  <span className="text-link home-speaking-watch">
                    Watch featured talk
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ) : null}

            <Link
              href="/expertise#speaking"
              className="text-link home-speaking-more"
            >
              View all speaking &amp; media
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </SectionReveal>
      </Container>
    </section>
  );
}

export function HomeExperiencePreview() {
  return (
    <section
      id="experience-preview"
      data-nav-group="experience"
      className="page-layer home-preview-section py-14 md:py-16"
    >
      <Container>
        <SectionReveal className="section-frame home-preview">
          <div className="home-preview-heading">
            <div>
              <div className="meta-stack">Experience</div>
              <h2 className="section-title">
                Current roles
              </h2>
            </div>
            <PreviewLink href="/experience">View Full Experience</PreviewLink>
          </div>

          <MobileSwipeRegion
            className="home-role-row"
            label="Current professional roles"
          >
            {roleHighlights.map(({ company, bullets, caseHref, caseLabel }) => {
              const role = experience.find((entry) => entry.company === company)?.roles[0];
              if (!role) return null;

              return (
                <article key={company} className="home-role-preview">
                  <div className="meta-stack">Current role</div>
                  <h3>{role.title}</h3>
                  <p className="home-role-company">{company}</p>
                  <ul>
                    {bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                  <Link href={caseHref} className="text-link mt-3">{caseLabel}</Link>
                </article>
              );
            })}
          </MobileSwipeRegion>

          <div className="home-proof-strip" aria-label="Career progression">
            <span>Secret Network Africa</span>
            <span>Business Development Associate</span>
            <span>Business Development Manager</span>
            <span>Head of Sales &amp; Business Development</span>
          </div>
        </SectionReveal>
      </Container>
    </section>
  );
}
