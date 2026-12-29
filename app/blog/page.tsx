import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { GameInvite } from "@/components/GameInvite";
import { Header } from "@/components/Header";
import { SubstackSignup } from "@/components/SubstackSignup";
import {
  getBlogPublicationLabel,
  getFeaturedBlogPost,
  isKayodeByline,
  type BlogPost,
} from "@/data/articles";
import { getBlogPosts } from "@/lib/sanity";
import { pageMetadata } from "@/lib/seo";
import { getSanityImageDimensions, getSanityImageUrl } from "@/sanity/lib/image";
import styles from "./page.module.css";

export const revalidate = 60;

export const metadata = pageMetadata(
  "/blog",
  "Crypto Investigations, Financial Crime & AI | Kayode Popoola",
  "Read Kayode Popoola's work on cryptocurrency tracing, the Bybit theft, blockchain evidence and AI safety, alongside independent coverage of his Web3 work.",
);

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function StoryCard({
  post,
  variant = "standard",
}: {
  post: BlogPost;
  variant?: "standard" | "lead" | "coverage";
}) {
  const lead = variant === "lead";
  const coverage = variant === "coverage";
  const imageUrl = getSanityImageUrl(post.coverImage, {
    width: lead ? 1280 : 960,
    height: lead ? 720 : 540,
    quality: 90,
  });
  const sourceAspectRatio = post.coverImage?.url
    ? getSanityImageDimensions(post.coverImage)?.aspectRatio
    : undefined;
  const titleId = `story-${post.slug}`;

  return (
    <article
      className={`${styles.story} ${lead ? styles.leadStory : ""} ${coverage ? styles.coverageStory : ""} ${imageUrl ? "" : styles.textOnlyStory}`}
    >
      <Link
        href={`/blog/${post.slug}`}
        className={styles.storyLink}
        aria-labelledby={titleId}
      >
        {imageUrl ? (
          <div
            className={styles.imageFrame}
            style={sourceAspectRatio ? { aspectRatio: sourceAspectRatio } : undefined}
          >
            <Image
              src={imageUrl}
              alt={post.coverImage?.alt || `Article cover for ${post.title}`}
              fill
              className={styles.coverImage}
              sizes={
                lead
                  ? "(min-width: 1200px) 568px, (min-width: 900px) 50vw, calc(100vw - 40px)"
                  : coverage
                    ? "(min-width: 700px) 240px, calc(100vw - 40px)"
                    : "(min-width: 1200px) 540px, (min-width: 700px) 46vw, calc(100vw - 40px)"
              }
              priority={lead}
            />
          </div>
        ) : null}
        <div className={styles.storyCopy}>
          <div className={styles.kicker}>
            <span>{coverage ? post.source || "Independent coverage" : getBlogPublicationLabel(post)}</span>
            {!coverage && post.category ? <span>{post.category}</span> : null}
          </div>
          <h3 id={titleId} className={styles.storyTitle}>
            {post.title}
          </h3>
          <p className={styles.excerpt}>{post.excerpt}</p>
          <div className={styles.byline}>
            <span>By {post.author}</span>
            <span>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>
            {post.readingTime ? <span>{post.readingTime}</span> : null}
          </div>
          <span className={styles.readLink}>
            Read article
            <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const authoredPosts = posts.filter(isKayodeByline);
  const independentCoverage = posts.filter((post) => !isKayodeByline(post));
  const featuredArticle =
    authoredPosts.find((post) => post.source?.toLowerCase() === "hacken") ??
    getFeaturedBlogPost(authoredPosts);
  const otherArticles = authoredPosts.filter(
    (post) => post.slug !== featuredArticle?.slug,
  );

  return (
    <>
      <Header />
      <GameInvite placement="floating" />
      <main id="main-content" className={`page-layer ${styles.page}`}>
        <Container className={styles.container}>
          <header className={styles.masthead}>
            <div className="meta-stack">From the desk of Kayode Popoola</div>
            <div className={styles.introduction}>
              <h1 className={styles.title}>Crypto investigations &amp; AI safety.</h1>
              <p className={styles.description}>
                I write about tracing cryptocurrency, assessing financial crime
                risks and building safer AI systems. You’ll also find independent
                coverage of my work in Web3.
              </p>
            </div>
            <nav className={styles.sectionNav} aria-label="On this page">
              {authoredPosts.length ? <Link href="#writing-heading">Writing &amp; analysis</Link> : null}
              {independentCoverage.length ? <Link href="#coverage-heading">Independent coverage</Link> : null}
              <Link href="#speaking-heading">Speaking</Link>
            </nav>
          </header>

          {featuredArticle ? (
            <section className={styles.section} aria-labelledby="writing-heading">
              <div className={styles.sectionHeading}>
                <h2 id="writing-heading" className={styles.sectionTitle}>
                  Writing &amp; analysis
                </h2>
                <p>Original essays and published analysis.</p>
              </div>
              <StoryCard post={featuredArticle} variant="lead" />
              {otherArticles.length ? (
                <div className={styles.writingGrid}>
                  {otherArticles.map((post) => (
                    <StoryCard key={post.slug} post={post} />
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {!featuredArticle ? (
            <section className={styles.emptyState}>
              <h2>New writing is being prepared.</h2>
              <p>Published articles will appear here as they are released.</p>
            </section>
          ) : null}

          {independentCoverage.length ? (
            <section className={styles.section} aria-labelledby="coverage-heading">
              <div className={styles.sectionHeading}>
                <h2 id="coverage-heading" className={styles.sectionTitle}>Independent coverage</h2>
                <p>Profiles, mentions and commentary from other publications.</p>
              </div>
              <div className={styles.coverageList}>
                {independentCoverage.map((post) => (
                  <StoryCard key={post.slug} post={post} variant="coverage" />
                ))}
              </div>
            </section>
          ) : null}

          <section className={`${styles.section} ${styles.speaking}`} aria-labelledby="speaking-heading">
            <div>
              <h2 id="speaking-heading" className={styles.sectionTitle}>Speaking &amp; appearances</h2>
              <p className={styles.description}>Talks, panels and interviews on privacy, digital assets and ecosystem growth.</p>
            </div>
            <Link href="/expertise#speaking" className={styles.sectionLink}>
              Explore speaking
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </section>

          <div className={styles.newsletter}>
            <SubstackSignup variant="compact" location="blog_page" />
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
