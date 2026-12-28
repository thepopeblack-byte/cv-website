import type {
  BlogContentType,
  BlogPost,
  BlogPostVisibility,
} from "@/data/articles";
import { editorialBlogPosts } from "@/data/editorialArticles";
import { sanityClient } from "@/sanity/lib/client";

const publishedPostFilter = `
  _type == "post" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  (!defined(publishedAt) || publishedAt <= now())
`;

const publicBlogPostFilter = `
  ${publishedPostFilter} &&
  (!defined(visibility) || visibility == "public") &&
  (
    contentType == "original" ||
    (!defined(contentType) && coalesce(type, "Original") != "Featured") ||
    (contentType == "external" && visibility == "public" &&
      featured == true && defined(externalUrl))
  )
`;

const postProjection = `{
  _id,
  title,
  "slug": slug.current,
  publishedAt,
  _createdAt,
  "date": coalesce(publishedAt, _createdAt),
  type,
  contentType,
  visibility,
  category,
  source,
  author,
  excerpt,
  body[]{
    ...,
    markDefs[]{...},
    _type == "image" => {
      "url": asset->url,
      "assetId": asset->_id,
      "dimensions": asset->metadata.dimensions
    }
  },
  tags,
  coverImage{
    ...,
    asset,
    "assetData": asset->{
      _id,
      url,
      metadata{dimensions}
    }
  },
  externalUrl,
  readingTime,
  featured
}`;

function normalizePost(post: Partial<BlogPost>): BlogPost | null {
  if (!post._id || !post.title || !post.slug || !post.excerpt || !post.date) {
    return null;
  }

  const contentType: BlogContentType =
    post.contentType === "external" ||
    (!post.contentType && post.type === "Featured")
      ? "external"
      : "original";
  const visibility: BlogPostVisibility =
    post.visibility === "hidden" || post.visibility === "archived"
      ? post.visibility
      : "public";

  return {
    _id: post._id,
    title: post.title,
    slug: post.slug,
    date: post.date,
    publishedAt: post.publishedAt || undefined,
    _createdAt: post._createdAt || undefined,
    type: contentType === "external" ? "Featured" : "Original",
    contentType,
    visibility,
    category: post.category || undefined,
    source: post.source || undefined,
    author:
      post.author ||
      (contentType === "external"
        ? post.source || "External publication"
        : "Kayode Popoola"),
    excerpt: post.excerpt,
    body: post.body ?? post.excerpt,
    tags: (post.tags || []).map((tag) => tag.trim()).filter(Boolean),
    coverImage: post.coverImage,
    externalUrl: post.externalUrl,
    readingTime: post.readingTime || "3 min read",
    featured: Boolean(post.featured),
  };
}

function includeEditorialPosts(posts: BlogPost[]) {
  const editorialSlugs = new Set(editorialBlogPosts.map((post) => post.slug));

  return [
    ...editorialBlogPosts,
    ...posts.filter((post) => !editorialSlugs.has(post.slug)),
  ].sort((left, right) => right.date.localeCompare(left.date));
}

async function sanityFetch<T>(
  query: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  if (!sanityClient) {
    return null;
  }

  // Let ISR retain the last good page and sitemap on a failed refresh.
  // A failed request is not an empty collection or a deleted article.
  return sanityClient.fetch<T>(query, params, {
    next: {
      revalidate: 60,
      tags: ["sanity:posts"],
    },
  });
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const sanityPosts = await sanityFetch<Array<Partial<BlogPost>>>(
    `*[${publicBlogPostFilter}] | order(coalesce(publishedAt, _createdAt) desc) ${postProjection}`,
  );

  const posts =
    sanityPosts
      ?.map((post) => normalizePost(post))
      .filter((post): post is BlogPost => Boolean(post)) ?? [];

  return includeEditorialPosts(posts);
}

export async function getBlogPostBySlug(
  slug: string,
): Promise<BlogPost | null> {
  const editorialPost = editorialBlogPosts.find((post) => post.slug === slug);

  if (editorialPost) {
    return editorialPost;
  }

  const sanityPost = await sanityFetch<Partial<BlogPost>>(
    `*[${publishedPostFilter} && slug.current == $slug][0] ${postProjection}`,
    { slug },
  );
  const normalizedPost = sanityPost ? normalizePost(sanityPost) : null;

  if (normalizedPost) {
    return normalizedPost;
  }

  // The published index may already include a post missing from a cached lookup.
  const publishedPosts = await getBlogPosts();
  return publishedPosts.find((post) => post.slug === slug) ?? null;
}
