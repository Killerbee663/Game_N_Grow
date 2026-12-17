import type { Metadata, MetadataRoute } from 'next'
import { getDictionary } from '../content'
import { localizePath, type Locale } from './locale'

const siteName = 'GameNGrow'

const locales = ['en', 'ar'] as const satisfies readonly Locale[]

/** Open Graph uses language_TERRITORY codes, unlike the `lang` and hreflang values. */
const openGraphLocales = {
  en: 'en_US',
  ar: 'ar_AR',
} as const satisfies Record<Locale, string>

type AlternateUrls = Record<Locale | 'x-default', string>

const siteUrlError =
  'SITE_URL must be a bare https origin such as https://example.com, with no credentials, path, query or fragment, and not a pages.dev address.'

/**
 * The production origin, read from the `SITE_URL` build variable.
 *
 * Returns undefined when the variable is unset. Every helper then omits
 * canonical, hreflang, Open Graph URL and sitemap data, and page metadata
 * asks search engines not to index the page. Only the production build sets
 * the variable, so a preview build never claims a canonical address.
 *
 * Throws a fixed message, never the value, on anything that is not a bare
 * https origin without credentials, or that is `pages.dev` or one of its
 * subdomains, so a branch preview address cannot become the canonical origin.
 */
function getSiteOrigin(): string | undefined {
  const raw = process.env.SITE_URL?.trim()
  if (!raw) return undefined

  const url = URL.canParse(raw) ? new URL(raw) : undefined
  const host = url?.hostname.replace(/\.$/, '')
  if (
    !url ||
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    host === 'pages.dev' ||
    host?.endsWith('.pages.dev')
  ) {
    throw new Error(siteUrlError)
  }
  return url.origin
}

/** Accepts a pathname in either language, with or without a trailing slash. */
function toEnglishPath(pathname: string): string {
  if (!pathname.startsWith('/')) {
    throw new Error(`Pathname must start with "/", got "${pathname}".`)
  }
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`
  return localizePath(withSlash, 'en')
}

function alternatesFor(
  origin: string,
  englishPath: string,
): AlternateUrls {
  const url = (locale: Locale) => origin + localizePath(englishPath, locale)
  // Written out, not looped, so adding a Locale fails the type check here.
  return { en: url('en'), ar: url('ar'), 'x-default': url('en') }
}

/**
 * Page title. The home page uses the title as given. Other pages get the
 * site name appended.
 */
function formatTitle(title: string, pathname: string): string {
  return toEnglishPath(pathname) === '/' ? title : `${title} | ${siteName}`
}

/**
 * Metadata for one page in one language, to return from `generateMetadata`
 * or export as `metadata`. `title` and `description` come from the page's
 * dictionary for `locale`. `pathname` is the page's route, for example
 * `/about/` or `/ar/about/`.
 */
export function pageMetadata({
  locale,
  pathname,
  title,
  description,
}: {
  locale: Locale
  pathname: string
  title: string
  description: string
}): Metadata {
  const fullTitle = formatTitle(title, pathname)
  const origin = getSiteOrigin()
  const urls = origin ? alternatesFor(origin, toEnglishPath(pathname)) : undefined
  const images = origin ? [{
    url: `${origin}/arcade/share-${locale}.jpg`,
    width: 1200,
    height: 630,
    type: 'image/jpeg',
    alt: getDictionary(locale).seo.imageAlt,
  }] : undefined

  return {
    title: fullTitle,
    description,
    ...(urls
      ? { alternates: { canonical: urls[locale], languages: urls } }
      : { robots: { index: false, follow: false } }),
    openGraph: {
      type: 'website',
      siteName,
      title: fullTitle,
      description,
      url: urls?.[locale],
      images,
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((other) => other !== locale)
        .map((other) => openGraphLocales[other]),
    },
    twitter: images ? { card: 'summary_large_image', images } : undefined,
  }
}

/**
 * Sitemap entries for `app/sitemap.ts`: one entry per path and language,
 * each carrying the hreflang alternates. `englishPaths` are the English
 * pathnames the site's route registry exports, such as `/` and `/about/`.
 * The function lists exactly those paths and invents none. Empty without an
 * origin. The sitemap file needs `export const dynamic = 'force-static'`
 * under `output: 'export'`.
 */
export function sitemapEntries(
  englishPaths: readonly string[],
): MetadataRoute.Sitemap {
  const origin = getSiteOrigin()
  if (!origin) return []

  return englishPaths.flatMap((path) => {
    const languages = alternatesFor(origin, toEnglishPath(path))
    return locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }))
  })
}
