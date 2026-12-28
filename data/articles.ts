import type { PortableTextBlock } from "@portabletext/react";

export const courtroomArticleSlug = "from-blockchain-to-the-courtroom";
export const forumArticleSlug = "from-forum-to-blockchain";

export type BlogPostType = "Original" | "Featured";
export type BlogPostVisibility = "public" | "hidden" | "archived";
export type BlogContentType = "original" | "external";

export type BlogImage = {
  _type?: "image";
  url?: string;
  asset?: {
    _ref?: string;
    _id?: string;
    url?: string;
    metadata?: {
      dimensions?: {
        width: number;
        height: number;
        aspectRatio?: number;
      };
    };
  };
  assetData?: {
    _id?: string;
    url?: string;
    metadata?: {
      dimensions?: {
        width: number;
        height: number;
        aspectRatio?: number;
      };
    };
  };
  crop?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  hotspot?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  alt?: string;
  caption?: string;
};

export type BlogBodyImage = {
  _type: "image";
  _key: string;
  url?: string;
  assetId?: string;
  alt?: string;
  caption?: string;
  dimensions?: {
    width: number;
    height: number;
    aspectRatio?: number;
  };
};

export type BlogPostBody = string | Array<PortableTextBlock | BlogBodyImage>;

export type BlogPost = {
  _id: string;
  title: string;
  searchTitle?: string;
  relatedWork?: { href: string; label: string };
  slug: string;
  date: string;
  publishedAt?: string;
  _createdAt?: string;
  type: BlogPostType;
  contentType: BlogContentType;
  visibility: BlogPostVisibility;
  category?: string;
  source?: string;
  author: string;
  authors?: string[];
  excerpt: string;
  body: BlogPostBody;
  tags: string[];
  coverImage?: BlogImage;
  socialImage?: BlogImage;
  format?: "investigation";
  externalUrl?: string;
  readingTime: string;
  featured: boolean;
};

export function getFeaturedBlogPost(posts: BlogPost[]) {
  return posts.find((post) => post.featured) ?? posts[0];
}

export function getBlogPublicationLabel(post: BlogPost) {
  if (post.contentType !== "external") return "Original analysis";
  if (isKayodeByline(post)) return `Bylined in ${post.source || "external publication"}`;
  return `Independent coverage${post.source ? ` · ${post.source}` : ""}`;
}

export function isKayodeByline(post: BlogPost) {
  return /\b(kayode|popoola)\b/i.test(post.author);
}
