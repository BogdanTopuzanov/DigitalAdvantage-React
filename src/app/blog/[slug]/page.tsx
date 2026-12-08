import Link from 'next/link';
import { notFound } from 'next/navigation';
import { client } from '@/sanity/lib/client';
import { PortableText } from 'next-sanity';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const revalidate = 0;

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
  alt?: string;
  url?: string;
}

interface ContentBlock {
  _key?: string;
  kind?: string;
  blocks?: RichBlock[];
  images?: SanityImage[];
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

function imageList(block: ContentBlock): SanityImage[] {
  const raw = block as unknown as Record<string, unknown>;
  const out: SanityImage[] = [];
  const push = (v: unknown) => {
    if (!v || typeof v !== 'object') return;
    const o = v as SanityImage & { _sanityAsset?: string; _ref?: string };
    if (o.url) out.push(o);
    else if (o._sanityAsset?.startsWith('image@')) out.push({ ...o, url: o._sanityAsset.slice(6) });
  };
  push(block.image);
  (block.images || []).forEach(push);
  ['imagePair', 'first', 'second', 'left', 'right', 'image1', 'image2'].forEach((k) => push(raw[k]));
  return out.filter((im, i) => im.url && out.findIndex((x) => x.url === im.url) === i);
}

function ImageBlock({ image, alt, className }: { image?: SanityImage; alt: string; className?: string }) {
  if (!image?.url) return null;
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={image.alt || alt}
        className="w-full h-auto rounded-xl bg-slate-100 dark:bg-slate-800"
      />
    </figure>
  );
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
        "imageAlt": mainImage.alt,
        publishedAt,
        "dateLabel": dateLabel,
        "authorName": author->name,
        "categoryTitle": categories[0]->title,
        intro,
        content[]{_key, kind, blocks, image{..., "url": asset->url}, images[]{..., "url": asset->url}}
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
                {article.publishedAt}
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

          {/* Featured Image */}
          {article.imageUrl && (
            <div className="mb-8 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.imageAlt || article.title}
                className="w-full h-auto object-cover max-h-[500px]"
              />
            </div>
          )}

          {/* Article Body */}
          <div className="py-2 transition-colors">
            <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
      {article.intro ? (
        <p className="text-[15px] sm:text-base leading-relaxed font-medium text-slate-800 dark:text-slate-200">
          {article.intro}
        </p>
      ) : null}
              {article.body ? (
                <PortableText value={article.body} />
              ) : (
                (article.content || []).map((block: ContentBlock, i: number) => {
                  const key = block._key || `b${i}`;
                  if (block.kind === 'richtext') return <div key={key}>{renderRich(block.blocks || [], key)}</div>;
                  if (block.kind === 'imageOnly') return <ImageBlock key={key} image={block.image} alt={article.title} className="my-8" />;
                  if (block.kind === 'imagePair') {
                    const pair = imageList(block);
                    if (!pair.length) return null;
                    return (
                      <div
                        key={key}
                        className={pair.length > 1 ? 'my-8 grid grid-cols-1 sm:grid-cols-2 gap-4' : 'my-8'}
                      >
                        {pair.map((im, k) => (
                          <ImageBlock key={k} image={im} alt={article.title} />
                        ))}
                      </div>
                    );
                  }
                  return null;
                })
              )}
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
