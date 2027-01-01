import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/metadata';

/** Public pages only. Add new ones here. */
const PATHS = ['/', '/docs/install-widget'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: new URL(path, siteConfig.url).href }));
}
