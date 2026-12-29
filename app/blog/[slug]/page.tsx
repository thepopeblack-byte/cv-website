import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { GameInvite } from "@/components/GameInvite";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { PortableArticle } from "@/components/PortableArticle";
import { SubstackSignup } from "@/components/SubstackSignup";
import {
  getBlogPublicationLabel,
  isKayodeByline,
  type BlogBodyImage,
  type BlogPostBody,
} from "@/data/articles";
import { siteName, siteUrl } from "@/data/site";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/sanity";
import { articleCanonical, author } from "@/lib/seo";
import { getSanityImageDimensions, getSanityImageUrl } from "@/sanity/lib/image";
import { InvestigationBody } from "./InvestigationBody";
import styles from "./investigation.module.css";

export const revalidate = 60;

type BlogPostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function withoutDuplicateCoverImage(
  body: BlogPostBody,
  coverAssetId: string | undefined,
): BlogPostBody {
  if (!Array.isArray(body) || !coverAssetId) {
    return body;
  }

  return body.filter((block) => {
    const image = block as BlogBodyImage;
    return image._type !== "image" || image.assetId !== coverAssetId;
  });
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Article | Kayode Popoola",
    };
  }

  const preview = post.socialImage ?? post.coverImage;
  const socialImage = getSanityImageUrl(preview, {
    width: 1200,
    height: 630,
    quality: 90,
  });
  const sourceDimensions = preview?.url
    ? getSanityImageDimensions(preview)
    : undefined;
  const canonical = articleCanonical(post);

  return {
    title: post.searchTitle ?? `${post.title} | ${isKayodeByline(post) ? author.name : post.source || siteName}`,
    description: post.excerpt,
    ...(post.visibility !== "public" && { robots: { index: false } }),
    alternates: {
      canonical,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: canonical,
      siteName,
      type: "article",
      publishedTime: post.date,
      authors: post.authors ?? [post.author],
      tags: post.tags,
      images: [
        {
          url: socialImage ?? `${siteUrl}/opengraph-image`,
          width: sourceDimensions?.width ?? 1200,
          height: sourceDimensions?.height ?? 630,
          alt: preview?.alt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [socialImage ?? `${siteUrl}/opengraph-image`],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const coverImageUrl = getSanityImageUrl(post.coverImage, {
    width: 1600,
    height: 900,
    quality: 90,
  });
  const sourceAspectRatio = post.coverImage?.url
    ? getSanityImageDimensions(post.coverImage)?.aspectRatio
    : undefined;
  const articleBody = withoutDuplicateCoverImage(
    post.body,
    post.coverImage?.assetData?._id ??
      post.coverImage?.asset?._id ??
      post.coverImage?.asset?._ref,
  );

  const canonical = articleCanonical(post);
  const isHackenRepost = canonical === post.externalUrl;
  const articleJsonLd = post.contentType === "external" && !isKayodeByline(post) ? {
    "@type": "WebPage",
    name: post.title,
    description: post.excerpt,
    url: canonical,
    about: author,
    citation: {
      "@type": "Article",
      headline: post.title,
      url: post.externalUrl,
      author: { "@type": "Person", name: post.author },
      publisher: { "@type": "Organization", name: post.source },
      datePublished: post.date,
    },
    publisher: author,
  } : {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: (post.authors ?? [post.author]).map((name) =>
      name === author.name ? author : { "@type": "Person", name },
    ),
    publisher: isHackenRepost
      ? { "@type": "Organization", name: "Hacken", url: "https://hacken.io/" }
      : author,
    mainEntityOfPage: canonical,
    articleSection: post.category,
    image: coverImageUrl ? new URL(coverImageUrl, siteUrl).href : undefined,
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <Header />
      <GameInvite placement="floating" />
      <main id="main-content" className="page-layer blog-page pb-10">
        <article className="page-layer py-14 md:py-16 lg:py-14">
          <Container>
            <div className={`article-detail ${post.format === "investigation" ? styles.feature : ""}`}>
              <Link href="/blog" className="text-link inline-flex gap-2">
                <ArrowLeft size={13} />
                All posts
              </Link>

              <div className="article-eyebrow mt-8">
                <span>{getBlogPublicationLabel(post)}</span>
                {post.category ? <span>{post.category}</span> : null}
                <span>
                  By {post.author === author.name ? (
                    <Link href="/profile" rel="author">{post.author}</Link>
                  ) : post.author}
                </span>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span>{post.readingTime}</span>
              </div>

              <h1>{post.title}</h1>
              <p className="article-standfirst">{post.excerpt}</p>

              <div className="article-tag-row">
                {post.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              {coverImageUrl ? (
                <figure className="article-cover-figure">
                  <div
                    className="article-cover-frame"
                    style={sourceAspectRatio ? { aspectRatio: sourceAspectRatio } : undefined}
                  >
                    <Image
                      src={coverImageUrl}
                      alt={
                        post.coverImage?.alt ||
                        `Article cover for ${post.title}`
                      }
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 767px) 100vw, 880px"
                    />
                  </div>
                  {post.coverImage?.caption ? (
                    <figcaption>{post.coverImage.caption}</figcaption>
                  ) : null}
                </figure>
              ) : null}

              {post.format === "investigation" && Array.isArray(articleBody) ? (
                <InvestigationBody body={articleBody} />
              ) : (
                <div className="article-body">
                  <PortableArticle body={articleBody} />
                </div>
              )}

              {post.contentType === "original" ? (
                <SubstackSignup
                  variant="compact"
                  location="article_footer"
                  className="article-substack-signup"
                />
              ) : null}

              <div className="article-action-row article-detail-actions">
                {post.externalUrl ? (
                  <Link
                    href={post.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button-primary"
                  >
                    Read on {post.source || "the original publication"}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                ) : null}
                <Link href="/blog" className="button-secondary">
                  More writing
                </Link>
                {post.relatedWork ? (
                  <Link href={post.relatedWork.href} className="text-link">
                    {post.relatedWork.label}
                  </Link>
                ) : null}
                {post.tags.includes("Newsletter") ? (
                  <Link href="/newsletter" className="text-link">
                    The Popeblack Brief archive
                  </Link>
                ) : null}
              </div>
            </div>
          </Container>
        </article>
      </main>
      <JsonLd data={articleJsonLd} />
      <Footer />
    </>
  );
}
