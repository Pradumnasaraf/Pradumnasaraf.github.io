import { cache } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  getPostBySlug as loadPost,
  getAllPostSlugs,
  getAllPosts,
} from '@/lib/blog';
import { formatPostDate, getThumbnailUrl } from '@/lib/blog-utils';
import { OG_IMAGE_URL, SITE_URL, TWITTER_HANDLE } from '@/lib/constants';
import BlogShareButtons from '@/components/BlogShareButtons';
import CodeBlockCopy from '@/components/CodeBlockCopy';
import ReadingProgress from '@/components/ReadingProgress';
import BlogBackButton from '@/components/BlogBackButton';
import BlogThemeToggle from '@/components/BlogThemeToggle';
import ImageLightbox from '@/components/ImageLightbox';
import TableOfContents from '@/components/TableOfContents';
import BackToTopButton from '@/components/BackToTopButton';
import '../style.css';

// Metadata and the page both need the post; render its markdown once.
const getPostBySlug = cache(loadPost);

const MAX_SEARCH_TITLE_LENGTH = 60;

export async function generateStaticParams() {
  const slugs = getAllPostSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  const thumbnailUrl = getThumbnailUrl(post.thumbnail);

  // Cross-posted articles keep the original as canonical.
  const canonicalUrl = post.canonical || `${SITE_URL}/blog/${slug}`;

  // Search results cut titles at about 60 characters. Keep the site suffix
  // only when it fits, and let long posts set a shorter `seoTitle`.
  const searchTitle = post.seoTitle || post.title;
  const suffixedTitle = `${searchTitle} | Pradumna Saraf Blog`;
  const pageTitle =
    suffixedTitle.length <= MAX_SEARCH_TITLE_LENGTH
      ? suffixedTitle
      : searchTitle;

  return {
    title: pageTitle,
    description: post.excerpt || post.title,
    keywords: post.tags ? post.tags.join(', ') : '',
    authors: [{ name: post.author || 'Pradumna Saraf' }],
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      url: canonicalUrl,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author || 'Pradumna Saraf'],
      tags: post.tags || [],
      images: [
        {
          url: thumbnailUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt || post.title,
      creator: TWITTER_HANDLE,
      images: [thumbnailUrl],
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const postUrl = `${SITE_URL}/blog/${slug}`;
  const thumbnailUrl = getThumbnailUrl(post.thumbnail);
  const allPosts = getAllPosts();

  // allPosts is sorted newest first: "previous" is the older post.
  const postIndex = allPosts.findIndex((item) => item.slug === post.slug);
  const olderPost = postIndex >= 0 ? allPosts[postIndex + 1] : null;
  const newerPost = postIndex > 0 ? allPosts[postIndex - 1] : null;

  const currentTags = Array.isArray(post.tags) ? post.tags : [];
  const normalizedCurrentTags = currentTags.map((tag) => tag.toLowerCase());

  let relatedPosts = allPosts
    .filter((item) => item.slug !== post.slug)
    .map((item) => {
      const itemTags = Array.isArray(item.tags) ? item.tags : [];
      const overlapCount = itemTags.filter((tag) =>
        normalizedCurrentTags.includes(tag.toLowerCase())
      ).length;
      const dateValue = item.date ? new Date(item.date).getTime() : 0;

      return {
        ...item,
        overlapCount,
        dateValue: Number.isNaN(dateValue) ? 0 : dateValue,
      };
    })
    .filter((item) => (currentTags.length > 0 ? item.overlapCount > 0 : true))
    .sort((a, b) => {
      if (b.overlapCount !== a.overlapCount) {
        return b.overlapCount - a.overlapCount;
      }
      return b.dateValue - a.dateValue;
    })
    .slice(0, 3);

  if (relatedPosts.length === 0) {
    relatedPosts = allPosts
      .filter((item) => item.slug !== post.slug)
      .slice(0, 3);
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || post.title,
    image: thumbnailUrl,
    datePublished: post.date,
    dateModified: post.date,
    author: {
      '@type': 'Person',
      ...(!post.author || post.author === 'Pradumna Saraf'
        ? { '@id': `${SITE_URL}/#person` }
        : {}),
      name: post.author || 'Pradumna Saraf',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Pradumna Saraf',
      logo: {
        '@type': 'ImageObject',
        url: OG_IMAGE_URL,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    ...(post.wordCount ? { wordCount: post.wordCount } : {}),
    ...(Array.isArray(post.tags) && post.tags.length
      ? { keywords: post.tags.join(', ') }
      : {}),
    ...(post.category ? { articleSection: post.category } : {}),
    inLanguage: 'en',
    isAccessibleForFree: true,
  };

  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${SITE_URL}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: postUrl,
      },
    ],
  };

  return (
    <>
      <ReadingProgress />
      <BackToTopButton />
      <div className="blog-topbar">
        <div className="blog-topbar-inner">
          <BlogBackButton />
          <BlogThemeToggle />
        </div>
      </div>
      <div className="blog-post-container">
        <ImageLightbox />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <article className="blog-post">
          <header className="blog-post-header">
            <h1 className="blog-post-title">{post.title}</h1>
            <div className="blog-post-meta">
              <time className="blog-post-date" dateTime={post.date || ''}>
                {formatPostDate(post.date)}
              </time>
              {post.readingTime && (
                <span className="blog-post-reading-time">
                  {post.readingTime} min read
                </span>
              )}
              {post.wordCount && (
                <span className="blog-post-word-count">
                  {post.wordCount.toLocaleString()} words
                </span>
              )}
            </div>
          </header>

          {post.thumbnail && (
            <div className="blog-post-featured-image">
              <Image
                src={post.thumbnail}
                alt={post.title}
                width={1200}
                height={900}
                className="blog-featured-image"
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 800px"
              />
            </div>
          )}

          <TableOfContents />

          <div
            className="blog-post-content"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />
          <CodeBlockCopy />

          <footer className="blog-post-footer">
            <div className="blog-post-footer-content">
              <BlogShareButtons url={postUrl} title={post.title} />

              {(olderPost || newerPost) && (
                <nav className="post-pager" aria-label="More posts">
                  {olderPost ? (
                    <Link
                      href={`/blog/${olderPost.slug}`}
                      className="post-pager-link"
                    >
                      <span className="post-pager-label">← Previous post</span>
                      <span className="post-pager-title">
                        {olderPost.title}
                      </span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {newerPost && (
                    <Link
                      href={`/blog/${newerPost.slug}`}
                      className="post-pager-link post-pager-next"
                    >
                      <span className="post-pager-label">Next post →</span>
                      <span className="post-pager-title">
                        {newerPost.title}
                      </span>
                    </Link>
                  )}
                </nav>
              )}

              {relatedPosts.length > 0 && (
                <section className="related-posts" aria-label="Related posts">
                  <h2 className="related-posts-title">Continue Reading</h2>
                  <div className="related-posts-grid">
                    {relatedPosts.map((relatedPost) => (
                      <article
                        key={relatedPost.slug}
                        className="related-post-card"
                      >
                        <Link
                          href={`/blog/${relatedPost.slug}`}
                          className="related-post-link"
                        >
                          <h3 className="related-post-card-title">
                            {relatedPost.title}
                          </h3>
                          {relatedPost.excerpt && (
                            <p className="related-post-card-excerpt">
                              {relatedPost.excerpt}
                            </p>
                          )}
                          <div className="related-post-card-meta">
                            {relatedPost.date && (
                              <time dateTime={relatedPost.date}>
                                {formatPostDate(relatedPost.date)}
                              </time>
                            )}
                            {relatedPost.readingTime && (
                              <span>{relatedPost.readingTime} min read</span>
                            )}
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </footer>
        </article>
      </div>
    </>
  );
}
