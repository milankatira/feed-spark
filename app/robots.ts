import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/metadata';

/**
 * Signed-in pages are not listed here. They carry a noindex tag, and a crawler
 * has to be allowed to open a page to see it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
