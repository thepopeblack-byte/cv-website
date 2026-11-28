import { achievements } from "@/data/achievements";

export type PortfolioLink = {
  label: string;
  href: string;
};

export type PortfolioItem = {
  title: string;
  category: string;
  summary?: string;
  proof?: string;
  description: string;
  image: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  imageObjectPosition?: string;
  posterActionSide?: "left" | "right";
  href?: string;
  ctaLabel?: string;
  videoEmbedUrl?: string;
  videoWatchUrl?: string;
  links?: PortfolioLink[];
};

export const portfolioItems: PortfolioItem[] = [
  {
    title: "Secret Network Commercial Growth & Partnerships",
    category: "Revenue Growth / Strategic Partnerships",
    summary:
      "Global sales strategy, enterprise partnerships, and partner-led go-to-market execution for privacy-first blockchain and confidential computing infrastructure.",
    proof: `${achievements.secretRevenue.claim} ${achievements.deals.claim} ${achievements.mainnetLaunches.claim}`,
    description:
      "Commercial leadership for Secret Network Foundation across global sales strategy, enterprise sales, blockchain partnerships, AI infrastructure partnerships, DeFi partnerships, EVM and Layer-2 partnerships, and partner-led go-to-market execution.",
    image: "/images/popeblack/proof/secret-network-commercial-leadership.jpg",
    imageAlt:
      "Kayode Popoola with Secret Network ecosystem partners during commercial and partnership activity.",
    imageObjectPosition: "center 42%",
    href: "/experience",
    ctaLabel: "View Experience",
  },
  {
    title: "Fina Product Growth & Ecosystem Expansion",
    category: "Product Marketing / Community Growth",
    summary:
      "Community growth, product marketing, user acquisition, campaigns, and ecosystem partnerships supporting Fina's wallet, staking, and crypto card products.",
    proof: `${achievements.finaRevenue.claim} ${achievements.finaStakingGrowth.claim} ${achievements.communityReach.claim}`,
    description:
      "Led and supported community growth, product marketing, social strategy, user acquisition, campaigns, and ecosystem partnerships. Supported product adoption and expansion across Secret Network and the wider Cosmos/IBC ecosystem.",
    image: "/logos/fina.png",
    imageAlt: "Fina logo.",
    imageFit: "contain",
    href: "/experience",
    ctaLabel: "View Experience",
  },
  {
    title: "Secret Network Africa Ecosystem Growth",
    category: "Africa Web3 Ecosystem",
    summary:
      "Regional ecosystem development across Nigeria, Kenya, Ghana, Rwanda, and South Africa through education, partnerships, and developer pathways.",
    proof: `${achievements.ambassadors.claim} ${achievements.events.claim} ${achievements.developers.claim}`,
    description:
      `Ecosystem growth work across Nigeria, Kenya, Ghana, Rwanda, and South Africa. ${achievements.ambassadors.claim} ${achievements.events.claim} ${achievements.developers.claim} The work included regional partnerships with universities, hubs, and Web3 communities.`,
    image: "/images/popeblack/proof/ecosystem-growth-africa.jpg",
    imageAlt:
      "Kayode Popoola speaking on a DeFi panel in front of an African Web3 conference audience.",
    imageObjectPosition: "center 45%",
    href: "/impact#impact",
    ctaLabel: "View Impact",
  },
  {
    title: "Blockchain Intelligence, AML/CFT & OSINT Capability",
    category: "Blockchain Intelligence",
    summary:
      "Crypto investigations, attribution research, AML/CFT risk context, OSINT workflows, and digital-asset typology analysis.",
    proof:
      "Evidence-based intelligence reporting designed for complex crypto-related risks.",
    description:
      "Blockchain Intelligence Analyst capability covering crypto investigations, attribution research, AML/CFT risk context, OSINT workflows, digital asset typologies, and evidence-based reporting for complex crypto-related risks.",
    image: "/images/popeblack/proof/blockchain-intelligence-proof.jpg",
    imageAlt:
      "Verified IMF edX AML/CFT risk-based supervision certificate awarded to Kayode Popoola.",
    imageFit: "contain",
    href: "/experience",
    ctaLabel: "View Experience",
  },
  {
    title: "Speaking & Media Credibility",
    category: "Public Visibility",
    summary:
      "Public speaking and ecosystem visibility across Web3, blockchain adoption, privacy, DeFi, and African market development.",
    proof:
      "Selected conference, broadcast, podcast, and ecosystem appearances are available in the Speaking section.",
    description:
      "Conference participation and ecosystem visibility from Blockchain Africa Summit South Africa 2023, highlighting Web3, blockchain adoption, and African ecosystem engagement.",
    image: "/images/popeblack/events/blockchain-africa-01.webp",
    href: "/expertise#speaking",
    ctaLabel: "View Media",
  },
];

export const speakingMediaItems: PortfolioItem[] = [
  {
    title:
      "Popeblack at Encryption Day in Argentina - Encryption Lab: FHE in Real Life",
    category: "Conference Video",
    description:
      "Conference video from Encryption Day in Argentina covering FHE, encryption, privacy infrastructure, and real-world emerging technology adoption.",
    image: "/images/popeblack/videos/encryption-day-argentina.jpg",
    imageAlt:
      "YouTube thumbnail for Popeblack at Encryption Day in Argentina - Encryption Lab: FHE in Real Life.",
    videoEmbedUrl: "https://www.youtube.com/embed/pTdEnLmJA9Q",
    videoWatchUrl: "https://www.youtube.com/watch?v=pTdEnLmJA9Q",
  },
  {
    title: "DeFi for the Masses at Solana Summit: Stablecoins Africa",
    category: "Conference Panel",
    description:
      "Panel discussion in Abuja on practical DeFi adoption beyond speculation, with Kayode Popoola representing Secret Network.",
    image: "/images/popeblack/videos/solana-summit-stablecoins-africa-event.jpg",
    imageAlt: "Solana Summit Africa: Stablecoins event poster for Abuja, November 2025.",
    videoEmbedUrl: "https://www.youtube.com/embed/agX-dFKvf6M?start=19342",
    videoWatchUrl: "https://www.youtube.com/watch?v=agX-dFKvf6M&t=19342s",
  },
  {
    title: "Tech Talk Episode 4: Web 3.0: The Future of the Internet",
    category: "Media Video",
    description:
      "A public media appearance on Web3, blockchain infrastructure, digital ownership, and the future internet stack.",
    image: "/images/popeblack/videos/tech-talk-episode-4.jpg",
    videoEmbedUrl: "https://www.youtube.com/embed/ZONnY2kfCAQ",
    videoWatchUrl: "https://www.youtube.com/watch?v=ZONnY2kfCAQ",
  },
  {
    title: "Secret Agent Showcase",
    category: "Showcase Video",
    description:
      "A Secret Network ecosystem feature discussing privacy-first blockchain adoption, community growth, and the value of confidential computing infrastructure.",
    image: "/images/popeblack/videos/secret-agent-showcase.webp",
    videoEmbedUrl: "https://www.youtube.com/embed/EUlslDNj-ok?start=114",
    videoWatchUrl: "https://www.youtube.com/watch?v=EUlslDNj-ok&t=114s",
  },
  {
    title: "Daybreak Extra: Web3 Blockchain and DeFi Privacy",
    category: "Broadcast",
    description:
      "Broadcast appearance focused on Web3, blockchain adoption, DeFi privacy, and the need for privacy-preserving technology in digital asset markets.",
    image: "/images/popeblack/videos/daybreak-extra.jpg",
    videoEmbedUrl: "https://www.youtube.com/embed/b9gn2C4DC3M",
    videoWatchUrl: "https://www.youtube.com/watch?v=b9gn2C4DC3M",
  },
  {
    title: "The Alt Kings Episode 111",
    category: "Podcast Video",
    description:
      "Podcast appearance covering Web3 ecosystem growth, blockchain partnerships, digital assets, and adoption across emerging markets.",
    image: "/images/popeblack/videos/alt-kings-episode-111.webp",
    videoEmbedUrl: "https://www.youtube.com/embed/VxAE2QwMdw8?start=166",
    videoWatchUrl: "https://www.youtube.com/watch?v=VxAE2QwMdw8&t=166s",
  },
  {
    title: "Speaker at Web3 Lagos Conference",
    category: "Conference Video",
    description:
      "My Web3 Lagos Conference 2.0 presentation on the design and timeline of Web3 privacy, representing Secret Network Africa.",
    image: "/images/popeblack/videos/web3-lagos-popeblack-speaker.png",
    imageAlt:
      "Web3 Lagos Conference 2.0 speaker poster naming Pope Black as Secret Network Africa Lead and Secret Agent Coordinator.",
    imageFit: "contain",
    imageObjectPosition: "center 90%",
    href: "https://event.web3bridge.com/",
    ctaLabel: "Event",
    videoEmbedUrl: "https://www.youtube.com/embed/nC9zMBwnukU?start=3379",
    videoWatchUrl: "https://www.youtube.com/watch?v=nC9zMBwnukU&t=3379s",
  },
  {
    title: "Cybertech Africa Conference Kigali, Rwanda 2023",
    category: "Conference Video",
    description:
      "Conference appearance in Kigali covering blockchain, cybersecurity, digital trust, and emerging market technology adoption.",
    image: "/images/popeblack/videos/cybertech-africa-2023.webp",
    href: "https://africa.cybertechconference.com/speakers",
    ctaLabel: "Event",
    videoEmbedUrl: "https://www.youtube.com/embed/ktdhwuTZcb0?start=7",
    videoWatchUrl: "https://www.youtube.com/watch?v=ktdhwuTZcb0&t=7s",
  },
  {
    title: "Popeblack's Presentation at CoCreate West Africa Tech Expo",
    category: "Conference Video",
    description:
      "A recorded presentation on blockchain at CoCreate West Africa Tech Expo.",
    image: "/images/popeblack/videos/cocreate-west-africa-tech-expo.jpg",
    imageAlt:
      "Kayode Popoola presenting on blockchain at CoCreate West Africa Tech Expo.",
    videoEmbedUrl: "https://www.youtube.com/embed/ZPtah6a3exU",
    videoWatchUrl: "https://www.youtube.com/watch?v=ZPtah6a3exU",
  },
  {
    title: "SiBAN Digital Assets Summit 2023, Abuja",
    category: "Conference Video",
    description:
      "Day-two recording of the SiBAN Digital Assets Summit. I moderated a panel on finance and emerging technologies and spoke about blockchain privacy and Secret Network's work in Africa.",
    image: "/images/popeblack/videos/siban-popeblack-speaking-announcement.jpg",
    imageAlt:
      "SiBAN Digital Assets Summit 2023 panel graphic naming Kayode Popoola as moderator.",
    imageFit: "contain",
    posterActionSide: "right",
    videoEmbedUrl: "https://www.youtube.com/embed/o-2dpcgb8oA?start=11340",
    videoWatchUrl: "https://www.youtube.com/watch?v=o-2dpcgb8oA&t=11340s",
    links: [
      {
        label: "Speaking announcement",
        href: "https://www.linkedin.com/posts/thepopeblack_digitalassets-blockchain-privacy-activity-7105156219450855424-AAWi",
      },
    ],
  },
];
