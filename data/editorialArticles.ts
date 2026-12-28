import type { BlogPost } from "@/data/articles";
import aiSafetyArticle from "@/data/ai-safety-article.json";
import forumArticle from "@/data/from-forum-to-blockchain.json";

const hackenAiAgentSecurity: BlogPost = {
  _id: "local.ai-agent-security",
  title: "AI Agent Security: 5 Attack Types Explained",
  slug: "ai-agent-security",
  date: "2026-11-25T00:00:00.000Z",
  publishedAt: "2026-11-25T00:00:00.000Z",
  _createdAt: "2026-11-25T00:00:00.000Z",
  type: "Featured",
  contentType: "external",
  visibility: "public",
  category: "AI Security",
  source: "Hacken",
  author: "Dmytro Zap and Kayode Popoola",
  authors: ["Dmytro Zap", "Kayode Popoola"],
  excerpt:
    "A practical look at five ways attackers can manipulate AI agents, from data exposure and tool misuse to unauthorized payments and poisoned memory, with controls that limit the damage.",
  body:
    "Co-authored with Dmytro Zap for Hacken, this guide explains why an AI agent's access to data, tools, payments and memory creates risks beyond those of a chatbot. It examines five attack outcomes and practical safeguards, including scoped permissions, independent policy checks and human approval for sensitive actions. Read the complete article on Hacken.",
  tags: ["AI Security", "AI Agents", "Prompt Injection", "Digital Asset Risk"],
  coverImage: {
    url: "https://storage.ghost.io/c/d1/14/d114cb3d-6b95-4710-8c36-fdcbff0ed991/content/images/2026/11/AI-Penetration-Testing.png",
    alt: "Hacken cover artwork for the AI agent security article.",
    assetData: {
      metadata: {
        dimensions: { width: 1920, height: 900, aspectRatio: 32 / 15 },
      },
    },
  },
  externalUrl: "https://hacken.io/discover/ai-agent-security/",
  readingTime: "18 min read",
  featured: true,
};

const hackerNoonBybitCoverage: BlogPost = {
  _id: "local.the-bybit-hack-tracing-is-only-half-the-battle",
  title: "The Bybit $1.46 Billion Hack Shows Why Tracing Stolen Crypto Is Only Half the Battle",
  slug: "the-bybit-hack-tracing-is-only-half-the-battle",
  searchTitle: "Can a Bybit Wallet Be Traced? | HackerNoon Coverage",
  relatedWork: { href: "/blog/tracing-bybit-billion", label: "My Bybit theft analysis for Hacken" },
  date: "2026-10-13T00:00:00.000Z",
  publishedAt: "2026-10-13T00:00:00.000Z",
  _createdAt: "2026-10-13T00:00:00.000Z",
  type: "Featured",
  contentType: "external",
  visibility: "public",
  category: "Blockchain Intelligence",
  source: "HackerNoon",
  author: "Harry Hood",
  excerpt:
    "Harry Hood draws on my Hacken analysis of the Bybit theft to examine why tracing stolen funds is different from establishing attribution or recovering assets.",
  body: [
    {
      _type: "block", _key: "coverage", style: "normal",
      children: [{
        _type: "span", _key: "summary",
        text: "In HackerNoon, Harry Hood draws on my analysis for Hacken and reporting from blockchain investigation firms to explain why stolen funds can be difficult to recover even when their movements are visible.",
      }],
    },
    {
      _type: "block", _key: "question", style: "h2",
      children: [{ _type: "span", _key: "title", text: "Can a Bybit wallet be traced?" }],
    },
    {
      _type: "block", _key: "perspective", style: "normal",
      children: [{
        _type: "span", _key: "answer",
        text: "Yes, if you have an address or transaction hash, you can follow transfers recorded on a public blockchain. But a transfer to an exchange address does not tell you which customer received the funds. In my analysis of the Bybit theft, I distinguish tracing, which shows where funds moved, from attribution, which requires evidence of who controlled an address.",
      }],
    },
  ],
  tags: ["Blockchain Intelligence", "Financial Crime", "Bybit", "Crypto Investigations"],
  coverImage: {
    url: "/images/blog/hackernoon-bybit-coverage.svg",
    alt: "Editorial graphic for HackerNoon coverage of the Bybit theft analysis.",
  },
  externalUrl:
    "https://hackernoon.com/the-bybit-$146-billion-hack-shows-why-tracing-stolen-crypto-is-only-half-the-battle",
  readingTime: "4 min read",
  featured: true,
};

const blockleadersCommercialFeature: BlogPost = {
  _id: "local.kayode-popoola-commercial-achievements-and-international-partnerships",
  title: "Kayode Popoola: Commercial Achievements and International Partnerships",
  slug: "kayode-popoola-commercial-achievements-and-international-partnerships",
  searchTitle: "Secret Network Partnerships: Kayode Popoola in Blockleaders",
  relatedWork: { href: "/impact#secret-foundation", label: "Secret Network partnerships case study" },
  date: "2026-10-08T06:24:00.000Z",
  publishedAt: "2026-10-08T06:24:00.000Z",
  _createdAt: "2026-10-08T06:24:00.000Z",
  type: "Featured",
  contentType: "external",
  visibility: "public",
  category: "Commercial Leadership",
  source: "Blockleaders",
  author: "Jillian Godsil",
  excerpt:
    "Jillian Godsil profiles Kayode Popoola's progression from Secret Network Africa to international sales leadership, commercial adoption and strategic partnerships.",
  body:
    "In this independent Blockleaders profile, Jillian Godsil examines Kayode Popoola's commercial work at Secret Network Foundation, from regional ecosystem development to international partnerships and revenue. Read the original publication for the full reporting and attributed comments.",
  tags: ["Commercial Leadership", "Strategic Partnerships", "Secret Network"],
  coverImage: {
    url: "/images/popeblack/proof/secret-network-commercial-leadership.jpg",
    alt: "Kayode Popoola with Secret Network colleagues.",
    caption: "Kayode Popoola with the Secret Network team; portfolio archive photo.",
  },
  externalUrl:
    "https://blockleaders.io/kayode-popoola-commercial-achievements-and-international-partnerships/",
  readingTime: "4 min read",
  featured: true,
};

const blockleadersFeature: BlogPost = {
  _id: "local.popeblacks-web3-journey",
  title:
    "From Community Builder to Blockchain Investigator: Popeblack’s Web3 Journey",
  slug: "popeblacks-web3-journey",
  date: "2026-09-25T06:45:00.000Z",
  publishedAt: "2026-09-25T06:45:00.000Z",
  _createdAt: "2026-09-25T06:45:00.000Z",
  type: "Featured",
  contentType: "external",
  visibility: "public",
  category: "Leadership & Web3",
  source: "Blockleaders",
  author: "Jillian Godsil",
  excerpt:
    "Blockleaders profiles Kayode Popoola’s path from community building and privacy advocacy to commercial leadership and blockchain intelligence.",
  body:
    "A Blockleaders profile tracing Kayode Popoola’s journey from university community building and African Web3 ecosystem development to privacy technology, commercial leadership and blockchain intelligence.",
  tags: ["Web3", "Privacy", "Leadership", "Blockchain Intelligence"],
  coverImage: {
    url: "/images/blog/popeblacks-web3-journey.jpg",
    alt: "Kayode Popoola speaking on a conference panel.",
  },
  externalUrl: "https://blockleaders.io/popeblacks-web3-journey/",
  readingTime: "6 min read",
  featured: true,
};

// Locally authored editorial entries are merged with published Sanity posts.
export const editorialBlogPosts = [
  {
    ...forumArticle as BlogPost,
    searchTitle: "From Forum to Blockchain: Tracing Crypto Payments | Kayode Popoola",
    relatedWork: { href: "/impact#cipherowl", label: "How I assess wallet attribution" },
  },
  hackenAiAgentSecurity,
  aiSafetyArticle as BlogPost,
  hackerNoonBybitCoverage,
  blockleadersCommercialFeature,
  blockleadersFeature,
];
