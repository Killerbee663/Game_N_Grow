import { englishPaths } from '../lib/routes';
import { sitemapEntries } from '../lib/seo';

export const dynamic = 'force-static';

export default function sitemap() {
  return sitemapEntries(englishPaths);
}
