import Link from 'next/link';
import ExternalLink from '@/components/ExternalLink';
import { client } from '@/sanity/lib/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const revalidate = 0; // Disable static caching so updates from Sanity appear instantly

interface BlogPost {
  title: string;
  date: string;
  author: string;
  text: string;
  tags: string[];
  image: string;
  slug: string;
  categories?: string[];
  externalUrl?: string;
  isFromSanity?: boolean;
}

function trimExcerpt(text: unknown, limit = 200): string {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit);
  const at = cut.lastIndexOf(' ');
  return `${(at > 0 ? cut.slice(0, at) : cut).replace(/[ ,.;:—–-]+$/, '')}...`;
}

export default async function BlogPage() {
  // 1. Fetch dynamic settings
  const headerSettings = await client.fetch('coalesce(*[_type == "headerSettings"][0], *[_type == "siteSettings"][0])');
  const footerSettings = await client.fetch('coalesce(*[_type == "footerSettings"][0], *[_type == "siteSettings"][0])');

  // 2. Fetch posts from Sanity if any exist
  let sanityPosts: BlogPost[] = [];
  try {
    const rawSanity = await client.fetch(`*[_type == "post"] | order(order asc) {
      _id,
      "title": coalesce(title, "Untitled Post"),
      "slug": coalesce(slug.current, "post"),
      "image": mainImage.asset->url,
      publishedAt,
      "author": author->name,
      "categories": categories[]->title,
      excerpt,
      intro,
      order
    }`);

    const localBlogImages: Record<string, string> = {
      'your-dna': '/images/blog/Celebration-event-County-Hall-2025-2-460x260_c.webp',
      'echoes-of-the-caribbean': '/images/blog/Caribean02-1-scaled-460x260_c.jpg',
      'celebrating-a-decade-of-outreach-programmes-in-lancashire': '/images/blog/john-thompson-460x260_c.png',
      'digital-skills-partners-for-schools-and-colleges': '/images/blog/Screenshot-2024-06-13-at-14.26.45-2-460x260_c.png',
      'discovering-social-media-marketing-a-day-with-ben-simpson': '/images/blog/IMG_6192-scaled-460x260_c.jpg',
      'meetings-that-make-a-difference': '/images/blog/inclusiveJobs-460x260_c.png',
      'dylan-apprenticeship-story': '/images/blog/dylan-460x260_c.png',
      'launch-of-disc': '/images/blog/DISC-logo-with-title-2-460x260_c.png',
      'pupils-with-send-learn-skills-for-digital-careers': '/images/blog/WP_Digital_Advantage_SEND_140219_04-scaled-460x260_c.jpg',
    };

    if (rawSanity && rawSanity.length > 0) {
      sanityPosts = rawSanity.map((p: any) => ({
        title: p.title || 'Untitled Post',
        date: p.publishedAt
          ? new Date(p.publishedAt).toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
          : 'Recent Post',
        author: p.author || 'Digital Advantage',
        text: trimExcerpt(p.intro || p.excerpt, 200) || '',
        tags: p.categories || ['News', 'Digital Advantage'],
        image: p.image || localBlogImages[p.slug] || '/images/blog/Celebration-event-County-Hall-2025-2-460x260_c.webp',
        slug: p.slug || 'post',
        categories: p.categories || ['News'],
        isFromSanity: true,
      }));
    }
  } catch (error) {
    console.error('Failed to fetch posts from Sanity:', error);
  }

  // Posts come from Sanity only
  const allPosts = sanityPosts;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors">
      {/* Skip link */}
      <a
        href="#blog-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-green-600 text-white px-6 py-3 z-[100] rounded-lg shadow-xl focus:ring-4 focus:ring-green-300 outline-none font-bold"
      >
        Skip to blog content
      </a>

      {/* Header with active BLOG indicator */}
      <Header activePage="BLOG" phoneNumber={headerSettings?.phoneNumber} />

      {/* Page Title Banner */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 py-10 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black font-geomanist text-slate-900 dark:text-white tracking-normal">
                Blog
              </h1>
              <p className="mt-2 text-slate-500 dark:text-slate-400 font-medium text-sm">
                Stories, updates, and podcasts from Digital Advantage and DISC
              </p>
            </div>
            
            {/* Breadcrumb indicator */}
            <div className="text-xs font-semibold text-slate-400">
              <Link href="/" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Home</Link>
              <span className="mx-2">/</span>
              <span className="text-slate-800 dark:text-slate-200">Blog</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Blog Listing */}
      <main id="blog-main" className="flex-grow py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {allPosts.map((post, index) => (
              <article
                key={post.slug || index}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all overflow-hidden p-6 sm:p-8"
              >
                {/* Header: Title, Date, Author */}
                <header className="mb-6">
                  <h2 className="text-2xl sm:text-3xl font-black font-geomanist text-slate-900 dark:text-white hover:text-green-600 dark:hover:text-green-400 transition-colors leading-snug tracking-normal">
                    <Link href={`/blog/${post.slug}`}>
                      {post.title}
                    </Link>
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400">
                    <span className="text-slate-500 dark:text-slate-400">{post.date}</span>
                    <span>•</span>
                    <span>by <span className="text-green-700 dark:text-green-400 font-bold">{post.author}</span></span>
                  </div>
                </header>

                {/* Body: Left Image, Right Text */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Image */}
                  <div className="md:col-span-5 lg:col-span-5">
                    <Link 
                      href={`/blog/${post.slug}`} 
                      className="block group overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800 shadow-inner bg-slate-50 dark:bg-slate-800 relative aspect-[16/9]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                  </div>

                  {/* Right Column: Intro Text */}
                  <div className="md:col-span-7 lg:col-span-7 flex flex-col justify-between h-full">
                    <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed font-normal">
                      {post.text}
                    </p>

                    {/* Tags block */}
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        {post.tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-green-50 dark:hover:bg-green-950 text-slate-600 dark:text-slate-300 hover:text-green-700 dark:hover:text-green-400 text-xs font-semibold rounded-full border border-slate-200/80 dark:border-slate-700 transition-colors"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Read More button & No Comments badge */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-2 px-6 py-2.5 bg-green-500 hover:bg-green-600 text-white text-xs font-black uppercase tracking-wider rounded-lg shadow-sm hover:shadow transition-all focus:outline-none focus:ring-4 focus:ring-green-400"
                        >
                          Read more
                                        </Link>

                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                          <svg className="w-4 h-4 text-slate-300 dark:text-slate-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zm-4 0h-2v2h2V9z" clipRule="evenodd" />
                          </svg>
                          <span>No Comments</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer metadata line */}
                {post.categories && post.categories.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 font-medium flex items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Published in:</span>
                    <span>{post.categories.join(', ')}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </main>

      {/* Footer from Home Page */}
      <Footer settings={footerSettings} />
    </div>
  );
}
