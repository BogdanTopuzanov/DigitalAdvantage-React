import type { Metadata } from 'next';
import { client } from '@/sanity/lib/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Accessibility | Digital Advantage',
  description:
    'Digital Advantage is committed to making our website and our programmes accessible to everyone.',
};

const HEADER_QUERY = `*[_type == "headerSettings"][0]{ phoneNumber }`;
const FOOTER_QUERY = `*[_type == "footerSettings"][0]{ footerQuickLinks, footerContact, footerAbout }`;

export default async function AccessibilityPage() {
  const [headerSettings, footerSettings] = await Promise.all([
    client.fetch(HEADER_QUERY).catch(() => null),
    client.fetch(FOOTER_QUERY).catch(() => null),
  ]);

  return (
    <div className="min-h-screen flex flex-col font-geomanist bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors">
      <Header activePage="" phoneNumber={headerSettings?.phoneNumber} />

      <main id="main-content" className="flex-grow py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-green-700 dark:text-green-400 mb-3">
              Digital Advantage
            </p>
            <h1 className="text-3xl sm:text-4xl font-black font-geomanist text-slate-900 dark:text-white leading-tight tracking-normal">
              Accessibility
            </h1>
          </header>

          {/* Content placeholder — text will be added here */}
          <div className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 space-y-4">
            <p>
              Content coming soon.
            </p>
          </div>
        </div>
      </main>

      <Footer settings={footerSettings} />
    </div>
  );
}
