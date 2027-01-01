import { Metadata } from 'next';
import { generateFavicon } from '@/lib/generate-favicon';

export const siteConfig = {
  name: 'FeedSpark',
  url: 'https://feed-spark.milankatira.com',
  title: 'Free User Feedback Widget for Websites | FeedSpark',
  description:
    'Add a feedback widget to your website with two HTML tags. Collect bug reports, feature requests and NPS, with alerts in Slack, Discord or email. Free in beta.',
};

/** For pages people only reach by signing in, or that have nothing to rank for. */
export const NO_INDEX: Metadata['robots'] = { index: false, follow: true };

/**
 * Title, description, canonical URL and social tags for one public page. The
 * canonical is set page by page, because a layout would pass its own on to
 * every page below it.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const images = [
    { url: '/opengraph-image', width: 1200, height: 630, alt: siteConfig.name },
  ];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images,
      type: 'website',
      siteName: siteConfig.name,
      locale: 'en_US',
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

const favicon = generateFavicon();

/** What every page starts from. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.title,
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: { icon: favicon, shortcut: favicon },
};
