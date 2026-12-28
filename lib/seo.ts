import type { Metadata } from "next";

import type { BlogPost } from "@/data/articles";
import { profile } from "@/data/profile";
import { siteDescription, siteName, siteUrl } from "@/data/site";

const socialImage = {
  url: "/opengraph-image?v=20260930",
  width: 1200,
  height: 630,
  alt: "Kayode Popoola. Blockchain intelligence. Commercial leadership. CipherOwl and Secret Network Foundation.",
};

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = siteUrl + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      locale: "en_US",
      images: [socialImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  };
}

// Use the same publication decision for article metadata and the sitemap.
export function articleCanonical(post: BlogPost) {
  return post.source?.toLowerCase() === "hacken" && post.externalUrl
    ? post.externalUrl
    : `${siteUrl}/blog/${post.slug}`;
}

export const author = {
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: profile.name,
  url: `${siteUrl}/profile`,
};

export const person = {
  ...author,
  alternateName: profile.brandName,
  description: siteDescription,
  jobTitle: ["Blockchain Intelligence Analyst", profile.headline],
  worksFor: [
    { "@type": "Organization", name: "CipherOwl Inc." },
    { "@type": "Organization", name: "Secret Network Foundation" },
  ],
  sameAs: [profile.linkedin, profile.twitter, profile.telegram],
  knowsAbout: [
    "Blockchain intelligence",
    "Cryptocurrency investigations",
    "Open-source intelligence (OSINT)",
    "Financial crime analysis",
    "Web3 business development",
    "Strategic partnerships",
    "Confidential computing",
    "Privacy-preserving AI",
  ],
};

export const website = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: siteName,
  alternateName: profile.brandName,
  description: siteDescription,
  publisher: { "@id": author["@id"] },
};
