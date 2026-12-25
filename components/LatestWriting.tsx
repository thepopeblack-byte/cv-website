import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/Container";
import { MobileSwipeRegion } from "@/components/MobileSwipeRegion";
import { SectionReveal } from "@/components/SectionReveal";
import {
  courtroomArticleSlug,
  forumArticleSlug,
  getBlogPublicationLabel,
  isKayodeByline,
} from "@/data/articles";
import { getBlogPosts } from "@/lib/sanity";

// Keep the homepage curated even when new posts or external coverage arrive.
const writingPicks = [
  {
    slug: forumArticleSlug,
    label: "Investigation · Sponsored by CipherOwl",
  },
  {
    slug: courtroomArticleSlug,
    label: "RCMP training · Abuja",
    summary: "If I send you a wallet address, does that prove I control it? I put that question to Nigerian investigators in a simulated fraud case.",
  },
  {
    slug: "tracing-bybit-billion",
    label: "Hacken · Financial crime",
    summary: "For Hacken, I examined how investigators traced funds stolen from Bybit and why a wallet that received those funds might not belong to the thieves.",
  },
  { slug: "ai-agent-security" },
  { slug: "your-ai-agent-knows-too-much" },
];

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export async function LatestWriting() {
  const posts = await getBlogPosts();
  const featuredPosts = writingPicks.flatMap((pick) => {
    const post = posts.find((item) => item.slug === pick.slug && isKayodeByline(item));
    return post ? [{ post, pick }] : [];
  }).slice(0, 2);

  if (!featuredPosts.length) {
    return null;
  }

  return (
    <section
      id="writing"
      data-nav-group="blog"
      data-scene-label="Writing"
      className="page-layer py-14 md:py-16 lg:py-12"
    >
      <Container>
        <SectionReveal className="section-frame writing-preview">
          <div className="meta-stack">Writing</div>
          <div className="mt-4 grid gap-8 lg:grid-cols-[0.34fr_0.66fr] lg:items-start">
            <div>
              <h2 className="section-title">Selected writing</h2>
              <p className="section-copy">
                Field notes and published analysis on financial crime,
                digital evidence and AI security.
              </p>
              <Link
                href="/blog"
                className="text-link mt-6 inline-flex items-center gap-2"
              >
                View all posts
                <ArrowUpRight size={13} />
              </Link>
            </div>

            <MobileSwipeRegion
              className="writing-preview-list"
              label="Featured writing"
            >
              {featuredPosts.map(({ post, pick }) => (
                <article key={post.slug} className="writing-preview-item">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="article-card-link writing-preview-link"
                    aria-label={`Read ${post.title}`}
                  >
                    <div className="article-eyebrow">
                      <span>{pick.label ?? getBlogPublicationLabel(post)}</span>
                      <span>
                        {formatDate(post.date)}
                      </span>
                      <span>{post.readingTime}</span>
                    </div>
                    <h3 className="text-balance">{post.title}</h3>
                    <p>{pick.summary ?? post.excerpt}</p>
                    <span className="article-read-indicator text-link">
                      Read article
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </Link>
                </article>
              ))}
            </MobileSwipeRegion>
          </div>
        </SectionReveal>
      </Container>
    </section>
  );
}
