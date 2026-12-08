import Link from 'next/link';
import ExternalLink from './ExternalLink';

export interface FooterItem {
  text: string;
  isLink?: boolean;
  url?: string;
}

interface FooterProps {
  settings?: {
    email?: string;
    phoneNumber?: string;
    footerAbout?: string;
    footerQuickLinks?: FooterItem[];
    footerSafeguarding?: FooterItem[];
    footerContact?: FooterItem[];
  };
}

export default function Footer({ settings }: FooterProps) {
  // Routes that do not exist yet — shown as normal text that does nothing when clicked
  // ('/disc' is intentionally NOT here: it is remapped to the real DISC site below)
  const noopRoutes = new Set(['/contact-us', '/popup', '/pop-up']);

  // The Videos page does not exist; it must always point at the Vimeo showcase.
  const VIMEO_SHOWCASE = 'https://vimeo.com/showcase/10827110?share=copy&fl=sm&fe=fs';
  const fixedUrls: Record<string, string> = {
    '/videos': VIMEO_SHOWCASE,
    'videos': VIMEO_SHOWCASE,
  };
  const resolveUrl = (item: FooterItem): string => {
    const key = (item.url || '').trim().replace(/\/$/, '');
    if (item.text.trim().toLowerCase() === 'videos' && !/^https?:\/\//i.test(item.url || '')) return VIMEO_SHOWCASE;
    return fixedUrls[key] || item.url || '';
  };

  const isNoop = (item: FooterItem) =>
    !!item.url && !item.url.startsWith('http') && !item.url.startsWith('mailto:') && !item.url.startsWith('tel:') && noopRoutes.has(item.url);

  // 1. Fallback for Quick Links
  const defaultQuickLinks: FooterItem[] = [
    { text: 'Home', url: '/', isLink: true },
    { text: 'DISC', url: 'https://disc.ac.uk/', isLink: true },
    { text: 'Videos', url: 'https://vimeo.com/showcase/10827110?share=copy&fl=sm&fe=fs', isLink: true },
    { text: 'Blog', url: '/blog', isLink: true },
  ];

  // 2. Fallback for Safeguarding
  // Runs in the browser too: ExternalLink needs a plain http(s) href
  const SAFEGUARDING_PDF = 'https://disc.ac.uk/wp-content/uploads/2026/10/DISC-Safeguarding-Policy-September-2026-v3.pdf';

  const defaultSafeguarding: FooterItem[] = [
    { text: 'Designated Safeguarding Lead: Caroline Dean', isLink: false },
    { 
      text: settings?.email || 'caroline.d@disc.ac.uk', 
      url: `mailto:${settings?.email || 'caroline.d@disc.ac.uk'}`, 
      isLink: true 
    },
    { text: 'Download Safeguarding Policy (PDF)', url: SAFEGUARDING_PDF, isLink: true },
  ];

  // Any Safeguarding entry pointing at a missing/old PDF is redirected to the live one
  const isDeadPdf = (url?: string) =>
    !!url && /\.pdf($|\?)/i.test(url) && !url.startsWith('/') && url !== SAFEGUARDING_PDF;

  // Contact column: CMS entries, otherwise the standard fallback block
  const defaultContact: FooterItem[] = [
    { text: 'info@digitaladvantage.org.uk', url: 'mailto:info@digitaladvantage.org.uk', isLink: true },
    { text: 'Holyoake House, Hanover Street', isLink: false },
    { text: 'Manchester, M4 4AH', isLink: false },
    {
      text: settings?.phoneNumber || '(0161) 410 2040',
      url: `tel:${(settings?.phoneNumber || '01614102040').replace(/[^0-9+]/g, '')}`,
      isLink: true
    },
  ];

  const quickLinksRaw = (settings?.footerQuickLinks && settings.footerQuickLinks.length > 0) 
    ? settings.footerQuickLinks 
    : defaultQuickLinks;

  // Always drop PopUp and Contact from Quick Links (regardless of CMS data)
  const quickLinks = quickLinksRaw
    .filter((item) => !['PopUp', 'Contact'].includes(item.text.trim()))
    // CMS / legacy data still stores a DISC route — point it to the real site, same as the header
    .map((item) => {
      const raw = (item.url || '').trim();
      if (/^\/?disc\/?$/i.test(raw) || /(^|\.)disc\.ac\.uk/i.test(raw)) {
        return { ...item, url: 'https://disc.ac.uk/' };
      }
      return item;
    });

  const safeguarding = ((settings?.footerSafeguarding && settings.footerSafeguarding.length > 0) 
    ? settings.footerSafeguarding 
    : defaultSafeguarding)
    // Never render a safeguarding link that leads to a missing PDF
    .map((item) => (isDeadPdf(item.url) ? { ...item, url: SAFEGUARDING_PDF } : item));

  const contact = (settings?.footerContact && settings.footerContact.length > 0) 
    ? settings.footerContact 
    : defaultContact;
  // A non-empty local array is not enough: an all-blank CMS list would still
  // render the heading. Hide the Contact column whenever it has no text.
  const showContact = contact.some((item) => (item.text || '').trim().length > 0);

  // Helper renderer for a single footer line
  const renderItem = (item: FooterItem, idx: number) => {
    if (item.isLink && item.url) {
      const href = resolveUrl(item);
      // Route that doesn't exist yet: looks identical, but click does nothing
      if (isNoop({ ...item, url: href })) {
        return (
          <li key={idx}>
            <span
              aria-disabled="true"
              className="text-white dark:text-slate-900 font-medium inline-block select-none"
            >
              {item.text}
            </span>
          </li>
        );
      }
      const isExternal = href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:');
      if (isExternal) {
        // External websites get the "You're leaving Digital Advantage" confirmation modal
        // (same behaviour as the DISC button in the header); mail/tel links open directly.
        if (href.startsWith('http')) {
          return (
            <li key={idx}>
              <ExternalLink
                href={href}
                ariaLabel={`${item.text} (external site, opens in a new tab)`}
                className="text-white dark:text-slate-900 font-medium hover:text-green-400 dark:hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-400 focus-visible:ring-offset-[#3A3A3A] dark:focus-visible:ring-offset-[#F7F9F7] rounded transition-colors block"
              >
                {item.text}
              </ExternalLink>
            </li>
          );
        }
        return (
          <li key={idx}>
            <a 
              href={href}
              className="text-white dark:text-slate-900 font-medium hover:text-green-400 dark:hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-400 focus-visible:ring-offset-[#3A3A3A] dark:focus-visible:ring-offset-[#F7F9F7] rounded transition-colors block"
            >
              {item.text}
            </a>
          </li>
        );
      }
      return (
        <li key={idx}>
          <Link 
            href={href}
            className="text-white dark:text-slate-900 font-medium hover:text-green-400 dark:hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-400 focus-visible:ring-offset-[#3A3A3A] dark:focus-visible:ring-offset-[#F7F9F7] rounded transition-colors block"
          >
            {item.text}
          </Link>
        </li>
      );
    }

    return (
      <li key={idx} className="text-white dark:text-slate-900 font-medium leading-relaxed">
        {item.text}
      </li>
    );
  };

  return (
    <footer className="bg-[#3A3A3A] dark:bg-[#F7F9F7] text-white dark:text-slate-900 py-16 transition-colors" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Site Footer</h2>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Column 1: Brand Logo & Mission (4 columns) */}
          <div className="lg:col-span-4 flex flex-col items-start space-y-4">
            <Link href="/" className="inline-block group focus:outline-none focus:ring-4 focus:ring-green-500 rounded p-1">
              {/* Light logo: white text + green symbol on dark bg */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="/images/logo-footer.png" 
                alt="Digital Advantage Logo" 
                className="h-7 sm:h-10 w-auto max-w-full object-contain group-hover:brightness-110 transition-all dark:hidden"
              />
              {/* Dark logo: dark text + green symbol on light bg */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="/images/Logo-Footer-Green+Grey-Fine.svg" 
                alt="Digital Advantage Logo" 
                className="h-7 sm:h-10 w-auto max-w-full object-contain transition-all hidden dark:block"
              />
            </Link>
            <p className="text-sm text-white dark:text-slate-900 leading-relaxed max-w-xs sm:max-w-sm">
              {settings?.footerAbout || 'Digital Advantage is a registered charity in England and Wales. We help young neurodivergent people and individuals with SEND gain creative, digital and employability skills.'}
            </p>
            <p className="text-sm text-white dark:text-slate-900 font-medium">
              Registered Charity No. 1188836
            </p>
          </div>

          {/* Column 2: Quick Links (2 columns) */}
          <nav aria-label="Footer Navigation" className="lg:col-span-2">
            <h3 className="text-sm font-black tracking-widest text-white dark:text-slate-900 uppercase mb-6">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map(renderItem)}
            </ul>
          </nav>

          {/* Column 3: Safeguarding (3 columns) */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-black tracking-widest text-white dark:text-slate-900 uppercase mb-6">
              Safeguarding
            </h3>
            <ul className="space-y-3">
              {safeguarding.map(renderItem)}
            </ul>
          </div>

          {/* Column 4: Contact Us (3 columns) */}
          {showContact && (
            <div className="lg:col-span-3">
              <h3 className="text-sm font-black tracking-widest text-white dark:text-slate-900 uppercase mb-6">
                Contact Us
              </h3>
              <ul className="space-y-3">
                {contact.map(renderItem)}
              </ul>
            </div>
          )}

        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center text-sm font-medium text-white dark:text-slate-900 gap-4">
          <p>© {new Date().getFullYear()} Digital Advantage. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="https://disc.ac.uk/wp-content/uploads/2026/10/DISC-Safeguarding-Policy-September-2026-v3.pdf" target="_blank" rel="noopener noreferrer" className="hover:text-green-400 dark:hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-400 focus-visible:ring-offset-[#3A3A3A] dark:focus-visible:ring-offset-[#F7F9F7] rounded transition-colors">Privacy Policy</a>
            <Link href="/accessibility" className="hover:text-green-400 dark:hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-400 focus-visible:ring-offset-[#3A3A3A] dark:focus-visible:ring-offset-[#F7F9F7] rounded transition-colors">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
