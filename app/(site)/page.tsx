import { Instrument_Serif } from 'next/font/google';
import CTA from '@/components/marketing/cta';
import { Faq } from '@/components/marketing/faq';
import Features from '@/components/marketing/features';
import { Footer } from '@/components/marketing/footer';
import Hero from '@/components/marketing/hero';
import Insights from '@/components/marketing/insights';
import Integration from '@/components/marketing/integration';
import { Header } from '@/components/marketing/navbar';
import Responses from '@/components/marketing/responses';
import { SmoothScroll } from '@/components/marketing/smooth-scroll';
import { Ticker } from '@/components/marketing/ticker';
import HowToUse from '@/components/Home/how-to-use';
import PricingSection from '@/components/Home/Pricing';
import { JsonLd } from '@/components/json-ld';
import { pageMetadata, siteConfig } from '@/config/metadata';

export const metadata = pageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: '/',
});

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.url}/#website`,
      name: siteConfig.name,
      url: siteConfig.url,
    },
    {
      '@type': 'WebApplication',
      '@id': `${siteConfig.url}/#app`,
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: {
        '@type': 'Person',
        name: 'Milan Katira',
        url: 'https://milankatira.com',
      },
    },
  ],
};

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-instrument',
});

export default function HomePage() {
  return (
    <div className={`landing ${serif.variable} bg-background text-foreground`}>
      <a
        href='#main'
        className='sr-only z-60 rounded-md bg-background px-4 py-3 text-sm font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-hidden focus:ring-2 focus:ring-ring'
      >
        Skip to content
      </a>
      <JsonLd data={STRUCTURED_DATA} />
      <SmoothScroll />
      <Header />
      <main id='main' tabIndex={-1} className='focus:outline-hidden'>
        <Hero />
        <Ticker />
        <Insights />
        <Responses />
        <Features />
        <HowToUse />
        <Integration />
        <PricingSection />
        <Faq />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
