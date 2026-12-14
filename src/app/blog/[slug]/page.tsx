import Link from 'next/link';
import { notFound } from 'next/navigation';
import { client } from '@/sanity/lib/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const revalidate = 0;

function formatDate(iso: string | undefined): string {
  if (!iso) return 'Recent Post';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

interface Span {
  _key?: string;
  _type?: string;
  text?: string;
  marks?: string[];
}

interface RichBlock {
  _key?: string;
  _type?: string;
  style?: string;
  listItem?: string;
  children?: Span[];
}

interface SanityImage {
  _key?: string;
  alt?: string;
  url?: string;
}

interface ContentBlock extends SanityImage {
  _key?: string;
  _type?: string;
  children?: RichBlock['children'];
  imagePosition?: 'left' | 'right';
  text?: RichBlock[];
  images?: SanityImage[];
}

interface ContentBlockLegacy {
  kind?: string;
  blocks?: RichBlock[];
  image?: SanityImage;
}

function renderRich(blocks: RichBlock[], startKey: string) {
  return blocks.map((block, i) => {
    const key = block._key || `${startKey}-${i}`;
    const spans = (block.children || []).map((span, j) => {
      const marks = span.marks || [];
      let node: React.ReactNode = span.text || '';
      if (marks.includes('strong')) node = <strong>{node}</strong>;
      if (marks.includes('em')) node = <em>{node}</em>;
      return <span key={span._key || `${key}-s${j}`}>{node}</span>;
    });
    const style = block.style || 'normal';
    const cls =
      style === 'h2' ? 'text-2xl sm:text-3xl font-black mt-8 mb-3 text-slate-900 dark:text-white'
      : style === 'h3' ? 'text-xl sm:text-2xl font-bold mt-6 mb-2 text-slate-900 dark:text-white'
      : style === 'h4' ? 'text-lg font-bold mt-5 mb-2 text-slate-900 dark:text-white'
      : style === 'blockquote' ? 'border-l-4 border-green-500 pl-4 italic text-slate-600 dark:text-slate-300'
      : '';
    const Tag = (style === 'h2' ? 'h2' : style === 'h3' ? 'h3' : style === 'h4' ? 'h4' : style === 'blockquote' ? 'blockquote' : 'p') as 'h2';
    return (
      <Tag key={key} className={`text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 ${cls}`}>
        {spans}
      </Tag>
    );
  });
}


function ImageBlock({ image, alt, className }: { image?: SanityImage; alt: string; className?: string }) {
  if (!image?.url) return null;
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={image.alt || alt}
        className="w-full h-auto bg-slate-100 dark:bg-slate-800"
      />
    </figure>
  );
}

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Render the Article Blocks: text only, image + text, text + image, image + image.
function renderBlocks(blocks: ContentBlock[], title: string) {
  return blocks.map((b, i) => {
    const key = b._key || `b${i}`;

    if (b._type === 'textOnly' && b.text?.length) {
      return <div key={key}>{renderRich(b.text as RichBlock[], key)}</div>;
    }

    if (b._type === 'imageWithText') {
      return (
        <div
          key={key}
          className={`my-8 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start ${
            b.imagePosition === 'right' ? 'sm:[&>figure]:order-2' : ''
          }`}
        >
          <ImageBlock image={b as unknown as SanityImage} alt={b.alt || title} />
          <div>{renderRich((b.text || []) as RichBlock[], key)}</div>
        </div>
      );
    }

    if (b._type === 'imagePair') {
      return (
        <div key={key} className="my-8 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          {(b.images || []).map((im, k) => (
            <ImageBlock key={im._key || `${key}-${k}`} image={im} alt={im.alt || title} />
          ))}
        </div>
      );
    }

    if (b._type === 'image') {
      return <ImageBlock key={key} image={b as unknown as SanityImage} alt={b.alt || title} className="my-8" />;
    }

    // Fallback: a plain portable-text block saved before the block schema existed.
    if (b._type === 'block') {
      return <div key={key}>{renderRich([b as unknown as RichBlock], key)}</div>;
    }

    return null;
  });
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;

  // 1. Fetch post from Sanity
  let post = null;
  try {
    post = await client.fetch(
      `*[_type == "post" && slug.current == $slug][0] {
        title,
        "slug": slug.current,
        "imageUrl": mainImage.asset->url,
        "imageAlt": mainImage.alt,
        publishedAt,
        "dateLabel": dateLabel,
        "authorName": author->name,
        "categoryTitle": categories[0]->title,
        intro,
        content[]{
          _key,
          _type,
          imagePosition,
          "url": asset->url,
          alt,
          "text": text[]{
            ...,
            markDefs[]{...}
          },
          "images": images[]{
            ...,
            "url": asset->url
          }
        }
      }`,
      { slug }
    );
  } catch (err) {
    console.error('Error fetching post:', err);
  }

  // 2. Fetch settings
  const headerSettings = await client.fetch('coalesce(*[_type == "headerSettings"][0], *[_type == "siteSettings"][0])');
  const footerSettings = await client.fetch('coalesce(*[_type == "footerSettings"][0], *[_type == "siteSettings"][0])');

  const article = post;

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors">
      <Header activePage="BLOG" phoneNumber={headerSettings?.phoneNumber} />

      <main className="flex-grow py-12 sm:py-16">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400 mb-8 transition-colors focus:outline-none focus:ring-4 focus:ring-green-500 rounded px-2 py-1"
          >
            ← Back to Blog
          </Link>

          {/* Article Header */}
          <header className="mb-8 transition-colors">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-green-100 dark:bg-green-950/70 text-green-800 dark:text-green-300 font-bold text-xs uppercase tracking-wider rounded-full">
                {article.categoryTitle || 'Article'}
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                {formatDate(article.publishedAt)}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-geomanist-black text-slate-900 dark:text-white tracking-tight leading-tight mb-6">
              {article.title}
            </h1>

            <div className="flex items-center gap-3 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-800 dark:text-green-300 font-bold flex items-center justify-center">
                {(article.authorName || 'DA')[0]}
              </div>
              <div>
                <p className="text-slate-900 dark:text-white font-bold">{article.authorName || 'Digital Advantage'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Author & Contributor</p>
              </div>
            </div>
          </header>

          {/* Hero: main image left, intro text beside it; long text flows full-width below the image */}
          <div className="mb-10">
            {article.imageUrl && (
              <div className="float-left w-full sm:w-1/2 sm:mr-6 sm:mb-4 mb-4 overflow-hidden bg-slate-100 dark:bg-slate-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.imageUrl}
                  alt={article.imageAlt || article.title}
                  className="w-full h-auto object-cover"
                />
              </div>
            )}
            {article.intro ? (
              <p className="text-[15px] sm:text-base leading-relaxed font-medium text-slate-800 dark:text-slate-200">
                {article.intro}
              </p>
            ) : null}
            <div className="clear-both"></div>
          </div>

          {/* Article Body */}
          <div className="py-2 transition-colors">
            <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
              {article.content?.length
                ? renderBlocks(article.content, article.title)
                : null}
            </div>

            {/* Tags */}
            {article.tags && (
              <div className="mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-2">Tags:</span>
                {article.tags.map((tag: string, i: number) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-full border border-slate-200/80 dark:border-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Return CTA */}
          <div className="mt-10 flex justify-between items-center">
            <Link
              href="/blog"
              className="px-6 py-3 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
            >
              ← Back to Blog
            </Link>
            <Link
              href="/#main-content"
              className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-bold"
            >
              Back to Home →
            </Link>
          </div>
        </article>
      </main>

      <Footer settings={footerSettings} />
    </div>
  );
}
