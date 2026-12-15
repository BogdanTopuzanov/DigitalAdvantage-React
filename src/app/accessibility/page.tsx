import type { Metadata } from 'next';
import Link from 'next/link';
import { client } from '@/sanity/lib/client';
import Header from '@/components/Header';
import ExternalLink from '@/components/ExternalLink';
import Footer from '@/components/Footer';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Accessibility Statement | Digital Advantage',
  description:
    'Accessibility statement for the Digital Advantage website at www.digitaladvantage.org.uk, supporting young people with SEND.',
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-green-600 text-white px-6 py-3 z-[100] rounded-lg shadow-xl focus:ring-4 focus:ring-green-300 outline-none transition-all font-bold"
      >
        Skip to main content
      </a>

      <Header activePage="" phoneNumber={headerSettings?.phoneNumber} />

      <main id="main-content" className="flex-grow py-12 sm:py-16 lg:py-20 focus:outline-none" tabIndex={-1}>
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <header className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-green-700 dark:text-green-400">
              Digital Advantage
            </p>
            <h1 className="text-3xl sm:text-5xl font-black font-geomanist text-slate-900 dark:text-white leading-tight tracking-normal">
              Accessibility statement for Digital Advantage
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              This accessibility statement applies to the Digital Advantage website at{' '}
              <ExternalLink
                href="https://www.digitaladvantage.org.uk"
                className="font-bold text-green-700 dark:text-green-400 hover:underline"
              >
                www.digitaladvantage.org.uk
              </ExternalLink>
              .
            </p>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Digital Advantage is a Manchester charity that supports young people with special educational needs and
              disabilities (SEND). Accessibility is central to what we do, and we want everyone to be able to use this
              website.
            </p>
          </header>

          {/* Hardware and physical spaces */}
          <section aria-labelledby="hardware-spaces-heading" className="space-y-4">
            <h2
              id="hardware-spaces-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              Hardware and physical spaces
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              This statement covers our website only. Physical spaces and hardware are covered by separate standards.
              For buildings in England, this includes the Building Regulations Approved Document M (access to and use of
              buildings). For hardware and other technology, the European standard EN 301 549 sets accessibility
              requirements and includes WCAG for web content.
            </p>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              If you are visiting us at Holyoake House and need information about access, or need support or
              adjustments, please contact us using the details below.
            </p>
          </section>

          {/* Using this website */}
          <section aria-labelledby="using-website-heading" className="space-y-4">
            <h2
              id="using-website-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              Using this website
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              We have designed this website so that you should be able to:
            </p>
            <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-100/60 dark:border-slate-800">
              <ul className="space-y-3 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>zoom in up to 400% without the text spilling off the screen</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>navigate the whole site using just a keyboard, with a visible focus outline</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>skip straight to the main content using the &ldquo;Skip to main content&rdquo; link</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>use the site with a screen reader (such as NVDA, JAWS or VoiceOver)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>change colours, contrast levels and fonts using your browser or device settings</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>read text with good contrast against the background</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-500 mt-2.5 shrink-0" aria-hidden="true" />
                  <span>turn off animation by setting &ldquo;reduce motion&rdquo; on your device</span>
                </li>
              </ul>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              We have also tried to keep the language on the site simple and clear.
            </p>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              AbilityNet has advice on making your device easier to use if you have a disability.
            </p>
          </section>

          {/* How accessible this website is */}
          <section aria-labelledby="how-accessible-heading" className="space-y-4">
            <h2
              id="how-accessible-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              How accessible this website is
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              We know some parts of this website are not fully accessible:
            </p>
            <ul className="space-y-2.5 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
              <li>
                some text and links — including the Designated Safeguarding Lead email link (caroline.d@disc.ac.uk) and
                a visually hidden element — have low contrast or rely primarily on colour to be distinguished
              </li>
              <li>
                links to other websites, such as the YourDNA showcase, take you to sites we do not fully control
              </li>
              <li>[Update this list after testing. Remove anything fixed before launch.]</li>
            </ul>
          </section>

          {/* Feedback and contact information */}
          <section aria-labelledby="feedback-contact-heading" className="space-y-4">
            <h2
              id="feedback-contact-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              Feedback and contact information
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              If you need information on this website in a different format, such as accessible PDF, large print, easy
              read, audio or braille, please contact us:
            </p>
            <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-100/60 dark:border-slate-800 space-y-2 text-[15px] sm:text-base text-slate-700 dark:text-slate-300">
              <p>
                <span className="font-bold text-slate-900 dark:text-white">email:</span>{' '}
                <a
                  href="mailto:info@digitaladvantage.org.uk"
                  className="font-bold text-green-700 dark:text-green-400 hover:underline"
                >
                  info@digitaladvantage.org.uk
                </a>
              </p>
              <p>
                <span className="font-bold text-slate-900 dark:text-white">phone:</span>{' '}
                <a
                  href="tel:01614102040"
                  className="font-bold text-green-700 dark:text-green-400 hover:underline"
                >
                  0161 410 2040
                </a>
              </p>
              <p>
                <span className="font-bold text-slate-900 dark:text-white">post:</span> Digital Advantage, Holyoake
                House, Hanover Street, Manchester, M4 4AH
              </p>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              We will consider your request and get back to you within 5 working days.
            </p>
          </section>

          {/* Reporting accessibility problems */}
          <section aria-labelledby="reporting-problems-heading" className="space-y-4">
            <h2
              id="reporting-problems-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              Reporting accessibility problems with this website
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              We are always looking to improve the accessibility of this website. If you find any problems not listed on
              this page, or think we are not meeting accessibility requirements, please contact us using the details
              above. Tell us the web page address and what the problem was.
            </p>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              If you are not happy with our response, you can use our{' '}
              <Link href="/" className="font-bold text-green-700 dark:text-green-400 hover:underline">
                Complaints Procedure
              </Link>
              .
            </p>
          </section>

          {/* Enforcement procedure */}
          <section aria-labelledby="enforcement-heading" className="space-y-4">
            <h2
              id="enforcement-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              Enforcement procedure
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              The Equality and Human Rights Commission (EHRC) is responsible for enforcing the Equality Act 2010 in
              England, Scotland and Wales. If you are not happy with how we respond to your complaint, you can contact
              the Equality Advisory and Support Service (EASS) for free advice.
            </p>
          </section>

          {/* Technical information */}
          <section aria-labelledby="technical-info-heading" className="space-y-6">
            <div className="space-y-4">
              <h2
                id="technical-info-heading"
                className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
              >
                Technical information about this website&apos;s accessibility
              </h2>
              <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                Digital Advantage is committed to making its website accessible, in line with the Equality Act 2010 and
                the Web Content Accessibility Guidelines (WCAG) version 2.2 AA standard.
              </p>
            </div>

           <div className="space-y-3">
              <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 tracking-wide">
                Compliance status
              </h3>
              <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                This website is partially compliant with WCAG 2.2 AA, due to the non-compliances listed below.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 tracking-wide">
                Non-accessible content
              </h3>
              <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                The content listed below is not accessible for the following reasons.
              </p>
              <h4 className="text-sm font-normal uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Non-compliance with the accessibility regulations
              </h4>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
                      <th scope="col" className="py-3.5 px-4 font-bold">
                        Issue
                      </th>
                      <th scope="col" className="py-3.5 px-4 font-bold">
                        WCAG 2.2 criterion
                      </th>
                      <th scope="col" className="py-3.5 px-4 font-bold">
                        Planned fix
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    <tr>
                      <td className="py-3.5 px-4">
                        Low-contrast text and link discernibility on the Designated Safeguarding Lead contact line
                        (caroline.d@disc.ac.uk)
                      </td>
                      <td className="py-3.5 px-4 font-medium whitespace-nowrap">1.4.3 Contrast (Minimum)</td>
                      <td className="py-3.5 px-4">[Month Year]</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-4">
                        Visually hidden element flagged with a contrast issue during automated testing
                      </td>
                      <td className="py-3.5 px-4 font-medium whitespace-nowrap">1.4.3 Contrast (Minimum)</td>
                      <td className="py-3.5 px-4">[Month Year]</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 tracking-wide">
                Policies and other documents
              </h3>
              <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                We publish our policies, including our safeguarding policies, as web pages rather than PDFs, so they work
                with screen readers and can be resized. If you need a document in a different format, please contact us.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 tracking-wide">
                Content on other websites
              </h3>
              <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                This website links to other websites, including disc.ac.uk, the YourDNA showcase and the Charity
                Commission register. We are not responsible for the accessibility of those websites.
              </p>
            </div>
          </section>

          {/* What we're doing to improve accessibility */}
          <section aria-labelledby="improving-accessibility-heading" className="space-y-4">
            <h2
              id="improving-accessibility-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              What we&apos;re doing to improve accessibility
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">We will:</p>
            <ul className="space-y-2.5 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
              <li>fix the issues listed above by [Month Year]</li>
              <li>check new pages and documents for accessibility before we publish them</li>
              <li>publish new documents as accessible web pages where possible, instead of PDFs</li>
              <li>test the website at least once a year and update this statement</li>
              <li>involve young people with SEND, including DISC interns, in testing the site</li>
            </ul>
          </section>

          {/* Preparation of this statement */}
          <section aria-labelledby="preparation-heading" className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h2
              id="preparation-heading"
              className="text-2xl font-black text-slate-900 dark:text-white tracking-normal"
            >
              Preparation of this statement
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              This statement was prepared on 8/12/26.
            </p>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              This website was last tested on 15/12/26. The test was carried out by Digital Advantage, using WAVE and
              automated accessibility checks alongside manual checks with keyboard and screen reader.
            </p>
          </section>
        </article>
      </main>

      <Footer settings={footerSettings} />
    </div>
  );
}