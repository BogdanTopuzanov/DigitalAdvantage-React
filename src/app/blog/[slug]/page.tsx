import Link from 'next/link';
import { notFound } from 'next/navigation';
import { client } from '@/sanity/lib/client';
import { PortableText } from 'next-sanity';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const revalidate = 0;

/**
 * Turns any Sanity image value into a usable URL, asking the CDN for a
 * sensible max width so big camera photos don't load at full resolution.
 */
function imageUrlOf(value: any, width = 1600) {
  if (!value) return null;
  if (typeof value === 'string') return value;
  let url: string | null = value.url || value.asset?.url || null;
  if (!url && value.asset?._ref) {
    const [, id, dims, ext] = value.asset._ref.split('-');
    url = `https://cdn.sanity.io/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'}/${id}-${dims}.${ext}`;
  }
  if (!url) return null;
  return url.includes('cdn.sanity.io') ? `${url}?w=${width}&q=85&auto=format&fit=max` : url;
}

/** Bare asset id of an image value — used to compare the featured image with body images. */
function assetKeyOf(value: any) {
  if (!value) return null;
  const raw = value.asset?._ref || value.asset?._id || value._ref || (typeof value === 'string' ? value : value.url || value.asset?.url);
  if (!raw) return null;
  const s = String(raw);
  const ref = s.match(/image-[^-]+-([0-9a-f]{8,})-(\d+x\d+)-\w+/i);
  if (ref) return ref[1];
  const url = s.match(/images\/[^/]+\/[^/]+\/([0-9a-f]{8,})-\d+x\d+\.\w+/i);
  if (url) return url[1];
  return s;
}

function dimsOf(value: any) {
  const w = Number(value?.w || 0);
  const h = Number(value?.h || 0);
  return w > 0 && h > 0 ? { w, h, portrait: h > w } : null;
}

function SanityFigure({
  value,
  caption,
  className = '',
  imgClassName = '',
  width = 1600,
}: {
  value: any;
  caption?: string;
  className?: string;
  imgClassName?: string;
  width?: number;
}) {
  const src = imageUrlOf(value, width);
  if (!src) return null;
  const d = dimsOf(value);
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={value?.alt || ''}
        data-asset={assetKeyOf(value) || undefined}
        width={d?.w}
        height={d?.h}
        loading="lazy"
        className={`rounded-lg bg-slate-100 dark:bg-slate-800 ${imgClassName}`}
      />
      {(caption || value?.caption) && (
        <figcaption className="mt-2 text-[11px] leading-snug text-black dark:text-white font-medium text-center">
          {caption || value?.caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Portable Text style components. Alignment is NOT handled here: the
 * @portabletext runtime does not forward `value` to these, so alignment is
 * applied per paragraph by `renderInlineBlocks` (see below).
 */
const richTextComponents = {
  types: {
    image: ({ value }: any) => (
      <SanityFigure value={value} className="my-6" imgClassName="w-full h-auto" />
    ),
  },
  block: {
    normal: ({ children }: any) => <p>{children}</p>,
    h1: ({ children }: any) => (
      <h2 className="font-geomanist text-2xl font-black text-slate-900 dark:text-white mb-3">
        {children}
      </h2>
    ),
    h2: ({ children }: any) => (
      <h2 className="font-geomanist text-2xl font-black text-slate-900 dark:text-white mb-3">
        {children}
      </h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="font-geomanist text-xl font-black text-slate-900 dark:text-white mb-2">
        {children}
      </h3>
    ),
    h4: ({ children }: any) => (
      <h4 className="font-geomanist text-lg font-black text-slate-900 dark:text-white mb-2">
        {children}
      </h4>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-[#31E523] pl-4 sm:pl-6 my-6 italic text-slate-600 dark:text-slate-300">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: any) => <ul className="list-disc pl-6 space-y-2">{children}</ul>,
    number: ({ children }: any) => <ol className="list-decimal pl-6 space-y-2">{children}</ol>,
  },
  marks: {
    link: ({ value, children }: any) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold text-green-700 dark:text-green-400 hover:underline"
      >
        {children}
      </a>
    ),
  },
};

/**
 * Sanity lets the editor pick a style per paragraph: normal + Align left /
 * Align center / Align right. Those arrive as `style: 'left' | 'center' | 'right'`.
 * PortableText is therefore rendered one block at a time, each inside a wrapper
 * that carries the matching text-align class; non-block items (images) are
 * rendered as they are.
 */
function renderInlineBlocks(blocks: any[]) {
  return (blocks || []).map((blk, i) => {
    if (!blk || blk._type !== 'block') {
      return <PortableText key={blk?._key || `pt-${i}`} value={[blk]} components={richTextComponents} />;
    }
    const cls = alignClass(blk.style); // '' | text-center | text-right
    const content = (
      <PortableText value={[blk]} components={richTextComponents} />
    );
    return cls ? (
      <div key={blk._key || `pt-${i}`} className={cls}>
        {content}
      </div>
    ) : (
      <div key={blk._key || `pt-${i}`}>{content}</div>
    );
  });
}

/** Alignment picked on a whole block (Text only / Image + text). */
function blockAlignClass(value?: string) {
  if (value === 'center') return 'text-center';
  if (value === 'right') return 'text-right';
  return '';
}

/** Map an alignment value ("left" | "center" | "right") to a CSS class. */
function alignClass(value: any) {
  const v = typeof value === 'string' ? value : value?.style;
  return v === 'center' ? 'text-center' : v === 'right' ? 'text-right' : '';
}

/**
 * Renders the CMS "Article Blocks" array top to bottom:
 * text only, image + text (left/right), image only, two images side by side, rich text.
 * Images keep their real aspect ratio: horizontal ones go wide, vertical ones get taller.
 */
function renderBlocks(blocks: any[], featuredImage?: any) {
  // Article Blocks render exactly in the imported order. No de-dup here: a body
  // image that happens to equal the featured one is a data problem, fixed at import.
  return blocks.flatMap((block, index) => {
    const key = `${block._key || 'blk'}-${index}`;

    // 1. Text only
    if (block._type === 'textSection') {
      const align = blockAlignClass(block.alignment);
      return [
        <div key={key} className={`clear-both py-2 ${align}`}>
          {block.heading && (
            <h2 className="font-geomanist text-2xl font-black text-slate-900 dark:text-white mb-3">
              {block.heading}
            </h2>
          )}
          {block.text && (
            <div className={`text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 space-y-3 ${align}`}>
              {renderInlineBlocks(block.text)}
            </div>
          )}
        </div>
      ];
    }

    // 2. Image + text (floated left/right; longer text wraps under the image)
    if (block._type === 'mediaSection') {
      const onRight = block.imagePosition === 'right';
      const portrait = dimsOf(block.image)?.portrait === true;
      const align = blockAlignClass(block.alignment);
      return [
        <div key={key} className={`clear-both py-2 ${align}`}>
          {block.image && (
            <SanityFigure
              value={block.image}
              caption={block.imageCaption}
              width={1200}
              className={[
                'mb-4',
                portrait ? 'max-w-[280px] sm:max-w-[340px]' : 'max-w-full sm:max-w-[520px]',
                'w-full',
                onRight ? 'sm:float-right sm:ml-8' : 'sm:float-left sm:mr-8',
              ].join(' ')}
              imgClassName="w-full h-auto"
            />
          )}
          {block.heading && (
            <h2 className="font-geomanist text-2xl font-black text-slate-900 dark:text-white mb-3">
              {block.heading}
            </h2>
          )}
          {block.text && (
            <div className={`text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 space-y-3 ${align}`}>
              {renderInlineBlocks(block.text)}
            </div>
          )}
        </div>
      ];
    }

    // 3. Image only — wide images fill the column, portrait and square photos stay
    // at the size the old site gave them (WP "is-resized"/middle column), never stretched
    if (block._type === 'imageOnly') {
      const dm = dimsOf(block.image);
      const portrait = dm?.portrait === true;
      const squarish = dm?.w && dm?.h ? dm.w / dm.h < 1.45 : false;
      const boxed = portrait ? 'w-full max-w-[380px] sm:max-w-[460px]' : squarish ? 'w-full max-w-[500px]' : 'w-full max-w-full';
      return [
        <div key={key} className="clear-both py-2 flex justify-center">
          <SanityFigure
            value={block.image}
            caption={block.imageCaption}
            width={1600}
            className={boxed}
            imgClassName="w-full h-auto"
          />
        </div>
      ];
    }

    // 4. Two images side by side — each keeps its own aspect ratio
    if (block._type === 'imagePair') {
      return [
        <div key={key} className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 items-start">
          <SanityFigure value={block.left} width={900} imgClassName="w-full h-auto" />
          <SanityFigure value={block.right} width={900} imgClassName="w-full h-auto" />
        </div>
      ];
    }

    // 5. Rich text (portable text with inline images)
    if (block._type === 'richtext') {
      return [
        <div key={key} className="clear-both py-2 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 space-y-3">
          {renderInlineBlocks(block.content || [])}
        </div>
      ];
    }
    // Fallback: any other block that carries heading/text
    return [
      <div key={key} className="clear-both py-2">
        {block.heading && (
          <h2 className="font-geomanist text-2xl font-black text-slate-900 dark:text-white mb-3">
            {block.heading}
          </h2>
        )}
        {block.text && (
          <div className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 space-y-3">
            {renderInlineBlocks(block.text)}
          </div>
        )}
      </div>
    ];
  });
}

/** Post dates: show `dateLabel` verbatim (matches the old site), else format publishedAt. */
function formatDate(value: any, label?: string | null) {
  if (label && String(label).trim()) return String(label).trim();
  if (!value) return '';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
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
        mainImage{
          "url": asset->url,
          asset->{_id,url},
          alt,
          caption,
          "w": asset->metadata.dimensions.width,
          "h": asset->metadata.dimensions.height
        },
        excerpt,
        publishedAt,
        dateLabel,
        "authorName": author->name,
        "categoryTitle": categories[0]->title,
        "contentText": body[_type == "block"].children[].text,
        body,
        content[]{
          _type,
          _key,
          alignment,
          imagePosition,
          heading,
          text,
          content[]{
            _type,
            _key,
            style,
            listItem,
            markDefs,
            children,
            "url": asset->url,
            alt,
            caption,
            "w": asset->metadata.dimensions.width,
            "h": asset->metadata.dimensions.height
          },
          image{
            "url": asset->url,
            asset->{_id,url},
            alt,
            caption,
            "w": asset->metadata.dimensions.width,
            "h": asset->metadata.dimensions.height
          },
          "imageUrl": image.asset->url,
          "imageAlt": image.alt,
          "imageCaption": image.caption,
          image{"url": asset->url, asset->{_id,url}, alt, caption, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height},
          left{"url": asset->url, alt, caption, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height},
          right{"url": asset->url, alt, caption, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height}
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

  // 3. Fallback database with all authentic publications
  const fallbackArticles: Record<string, any> = {};

  const article = post || fallbackArticles[slug];

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col font-geomanist bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors">
      <Header activePage="BLOG" phoneNumber={headerSettings?.phoneNumber} />

      <main className="flex-grow py-12 sm:py-16">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-bold text-sm border border-slate-900 dark:border-white px-5 py-2.5 rounded-full text-slate-800 dark:text-slate-200 hover:bg-green-600 hover:text-white hover:border-green-600 focus-visible:bg-green-600 focus-visible:text-white focus-visible:border-green-600 dark:hover:bg-green-500 dark:focus-visible:bg-green-500 focus:outline-none transition-all mb-8"
          >
            ← Back to Blog
          </Link>

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-green-100 dark:bg-green-950/70 text-green-800 dark:text-green-300 font-bold text-xs uppercase tracking-wider rounded-full">
                {article.categoryTitle || 'Article'}
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                {formatDate(article.publishedAt, (article as any).dateLabel)}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-geomanist-black text-slate-900 dark:text-white tracking-tight leading-tight mb-6">
              {article.title}
            </h1>

            <div className="flex items-center gap-3 pt-6 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-800 dark:text-green-300 font-bold flex items-center justify-center">
                {(article.authorName || 'DA')[0]}
              </div>
              <div>
                <p className="text-slate-900 dark:text-white font-bold">{article.authorName || 'Digital Advantage'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Author & Contributor</p>
              </div>
            </div>
          </header>

          {/* Featured Image + Short Excerpt side by side (50/50) */}
          {(article.imageUrl || article.image || article.excerpt) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-10 items-start">
              {(article.imageUrl || article.image) && (
                <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.imageUrl || article.image}
                    alt={article.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}
              {article.excerpt && (
                <div className="border-l-2 border-green-600 dark:border-green-400 pl-5 py-1">
                  <p className="text-xs font-black uppercase tracking-widest text-green-700 dark:text-green-400 mb-2">
                    Short Excerpt
                  </p>
                  <p className="text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                    {article.excerpt}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Article Body */}
          <div>
            <div className="prose prose-slate dark:prose-invert prose-lg max-w-none space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
              {article.content && Array.isArray(article.content) && article.content.length > 0 ? (
                renderBlocks(article.content, article.mainImage)
              ) : article.body ? (
                renderInlineBlocks(article.body)
              ) : (
                article.contentText?.map((para: string, i: number) => (
                  <p key={i} className="text-lg leading-relaxed text-slate-700 dark:text-slate-300">
                    {para}
                  </p>
                ))
              )}
            </div>

            {/* Tags */}
            {article.tags && (
              <div className="mt-10 pt-6 flex flex-wrap gap-2 items-center">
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
          <div className="mt-10 flex flex-wrap justify-between items-center gap-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 font-bold text-sm border border-slate-900 dark:border-white px-5 py-2.5 rounded-full text-slate-800 dark:text-slate-200 hover:bg-green-600 hover:text-white hover:border-green-600 focus-visible:bg-green-600 focus-visible:text-white focus-visible:border-green-600 dark:hover:bg-green-500 dark:focus-visible:bg-green-500 focus:outline-none transition-all"
            >
              ← Back to Blog
            </Link>
            <Link
              href="/#main-content"
              className="inline-flex items-center gap-2 font-bold text-sm border border-slate-900 dark:border-white px-5 py-2.5 rounded-full text-slate-800 dark:text-slate-200 hover:bg-green-600 hover:text-white hover:border-green-600 focus-visible:bg-green-600 focus-visible:text-white focus-visible:border-green-600 dark:hover:bg-green-500 dark:focus-visible:bg-green-500 focus:outline-none transition-all"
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
