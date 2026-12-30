import { profile } from "./profile";

export type Passage = {
  id: string;
  keywords: string[];
  text: string;
  label: string;
  href: string;
};

// Only approved public passages and their own links can be returned by Ask.
export const passages: Passage[] = [
  {
    id: "profile", keywords: ["who is kayode", "who is popeblack", "who is he", "who are you", "background", "overview", "about kayode", "about yourself", "about popeblack", "current roles", "what does he do", "what does kayode do", "what do you do", "introduce", "career"],
    text: "Kayode Popoola, also known as Popeblack, works in blockchain intelligence at CipherOwl and leads sales and business development at Secret Network Foundation. His work spans how digital assets reach users and what happens when those assets are misused.",
    label: "Professional profile", href: "/profile",
  },
  {
    id: "intelligence", keywords: ["cipherowl", "intelligence", "analyst", "investigations", "tracing", "trace", "financial crime", "osint", "attribution", "wallet", "aml", "monitoring", "fraud"],
    text: "As a Blockchain Intelligence Analyst at CipherOwl, Kayode combines transaction analysis with open-source research. He checks whether evidence links a wallet to a service, documents the sources and spells out what they cannot prove about the person behind it.",
    label: "CipherOwl case study", href: "/impact#cipherowl",
  },
  {
    id: "forum", keywords: ["forum", "payment", "investigation example", "investigative work", "transfers", "transaction research", "trace", "tracing"],
    text: "In a CipherOwl-sponsored investigation, Kayode matched payment requests from a forum to blockchain records. The wider network showed $10.3 million across 30,582 transfers. That is money moving in and out, not the vendor’s revenue.",
    label: "From Forum to Blockchain", href: "/blog/from-forum-to-blockchain",
  },
  {
    id: "rcmp", keywords: ["rcmp", "law enforcement", "guest instructor", "abuja", "course", "training", "police", "efcc", "teach", "taught", "courtroom"],
    text: "The Royal Canadian Mounted Police invited Kayode to teach a full day on its Crypto-Enabled Fraud Investigations Course in Abuja. He designed a simulated fraud case where officers traced funds and assessed what they could establish about wallet control in court.",
    label: "RCMP training in Abuja", href: "/impact#crypto-investigations-training",
  },
  {
    id: "courtroom", keywords: ["presenting evidence", "courtroom", "rcmp", "court", "wallet control"],
    text: "His write-up explains a distinction at the heart of the exercise: a transfer can establish where funds went without establishing who controlled the receiving address.",
    label: "From Blockchain to the Courtroom", href: "/blog/from-blockchain-to-the-courtroom",
  },
  {
    id: "commercial", keywords: ["secret network", "secret", "sales", "commercial", "partnerships", "business development", "enterprise", "leadership", "confidential", "go to market", "partners", "gtm", "morpheus", "aitech"],
    text: "As Head of Sales & Business Development at Secret Network Foundation, Kayode leads global sales and partnerships for privacy-focused blockchain and AI infrastructure. He sourced leads and worked with colleagues to advance partnerships. He helped develop the Foundation’s work with Morpheus and AITECH Cloud Network.",
    label: "Secret Network partnerships", href: "/impact#secret-foundation",
  },
  {
    id: "progression", keywords: ["progression", "promotion", "experience", "roles", "career", "sales", "management"],
    text: "Kayode progressed from Secret Network Africa Lead to Business Development Associate, then Manager, before becoming Head of Sales & Business Development. His partnership work began before the promotion.",
    label: "Role history", href: "/experience",
  },
  {
    id: "africa", keywords: ["kenya", "africa lead", "secret network africa", "education partnership", "workshops", "zero to hero", "developer education"],
    text: "As Secret Network Africa Lead, Kayode developed the partnership with Cryptocurrency Academy Kenya, coordinated university relationships and led 12 weeks of Zero-to-Hero developer workshops.",
    label: "Secret Network Africa", href: "/impact#secret-africa",
  },
  {
    id: "fina", keywords: ["fina", "fina cash", "card", "product marketing", "staking", "user acquisition"],
    text: "From June 2023 to April 2025, Kayode worked on community growth, product marketing, campaigns and partnerships for Fina alongside his Secret Network work. The $60,000 grant documented in the Foundation report went to Fina P2P.",
    label: "Fina ecosystem project", href: "/impact#fina",
  },
  {
    id: "cosmos", keywords: ["cosmos", "hackatom", "naija", "developer programme", "community", "ecosystem", "funding", "hackathon", "grants"],
    text: "Kayode founded and led Cosmos Hub Africa. ATOM Accelerator approved $27,250 for the initiative, and the Naija HackATOM programme reported more than 50 project submissions.",
    label: "Cosmos Hub Africa", href: "/impact#cosmos-hub-africa",
  },
  {
    id: "bybit", keywords: ["bybit", "theft", "stolen", "hacken", "published", "writing", "articles", "publications"],
    text: "Kayode wrote Hacken’s analysis of the Bybit theft. It is public research, separate from his earlier affiliate marketing for Bybit, not an investigation commissioned by the exchange.",
    label: "Bybit analysis on Hacken", href: "https://hacken.io/discover/tracing-bybit-billion/",
  },
  {
    id: "agents", keywords: ["ai agent", "agent security", "hacken", "publications", "writing", "articles"],
    text: "Kayode co-authored Hacken’s guide to five types of AI agent security attacks.",
    label: "AI Agent Security on Hacken", href: "https://hacken.io/discover/ai-agent-security/",
  },
  {
    id: "research", keywords: ["evidenceguard", "ai safety", "research", "safety", "ai research", "invoices", "permission"],
    text: "In EvidenceGuard, Kayode tested whether an AI assistant changed its recommendation when spending permission changed but the invoice stayed the same. Both prompts got all eight fictional cases right, so the pilot did not show a benefit from adding a checklist.",
    label: "EvidenceGuard research", href: "/research/evidenceguard",
  },
  {
    id: "speaking", keywords: ["speaking", "speaker", "talks", "panel", "conference", "events", "videos", "summit"],
    text: "Kayode has spoken at Cybertech Africa in Kigali, Web3 Lagos and the SiBAN Digital Assets Summit in Abuja. The speaking collection includes recordings and event details.",
    label: "Talks and appearances", href: "/expertise#speaking",
  },
  {
    id: "credentials", keywords: ["certified", "credentials", "certificates", "certifications", "qualifications", "education"],
    text: "Kayode lists his education and professional training on the Expertise page, with links to verify individual credentials where available.",
    label: "Education and credentials", href: "/expertise#education",
  },
  {
    id: "relationships", keywords: ["whispernode", "consulting", "affiliate", "advisor", "advisory", "jumia", "archway", "fhenix"],
    text: "Kayode’s earlier work includes ecosystem outreach and partner support at WhisperNode, affiliate marketing for Bybit and community work for Archway Nigeria. His work page lists the relationship behind each project.",
    label: "Selected relationships", href: "/impact#relationships",
  },
  {
    id: "contact", keywords: ["contact", "email", "hire", "recruit", "book", "call", "available", "reach him", "get in touch", "availability"],
    text: "For a role, speaking invitation or collaboration, send Kayode a short description of what you need. You can also book a call directly.",
    label: "Contact Kayode", href: "/#contact",
  },
  {
    id: "cv", keywords: ["cv", "resume", "hire", "recruiter"],
    text: "Kayode’s public CV covers his commercial and blockchain intelligence experience.",
    label: "Download CV", href: profile.cvUrl,
  },
];

export function matchPassages(question: string) {
  const words = " " + question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  return passages.map(({ id, keywords }) => ({
    id,
    score: keywords.reduce((sum, term) => sum + (words.includes(" " + term + " ") ? term.length : 0), 0),
  })).filter(row => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2).map(row => row.id);
}
