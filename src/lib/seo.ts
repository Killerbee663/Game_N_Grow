import type { Metadata, MetadataRoute } from 'next'
import { localizePath, type Locale } from './locale'

export const siteName = 'GameNGrow'

const locales = ['en', 'ar'] as const satisfies readonly Locale[]

/** Open Graph uses language_TERRITORY codes, unlike the `lang` and hreflang values. */
const openGraphLocales = {
  en: 'en_US',
  ar: 'ar_AR',
} as const satisfies Record<Locale, string>

/**
 * Every static page, as an English pathname with an explicit trailing slash.
 * The Arabic URL of each page comes from `localizePath`. The sitemap lists
 * exactly these routes, so add a path here in the same change that adds its page.
 */
export const routes = [
  '/',
  '/services/',
  '/about/',
  '/faq/',
  '/contact/',
  '/book/',
  '/privacy/',
  '/terms/',
  '/crisis/',
] as const

export type AlternateUrls = Record<Locale | 'x-default', string>

/**
 * The production origin, read from the `SITE_URL` build variable.
 *
 * Returns undefined when the variable is unset. Every helper then omits
 * canonical, hreflang, Open Graph URL and sitemap data, and page metadata
 * asks search engines not to index the page. Only the production build sets
 * the variable, so a preview build never claims a canonical address.
 *
 * Throws on a value that is not a bare https origin, or that points at
 * `pages.dev`, so a branch preview address cannot become the canonical origin.
 */
export function getSiteOrigin(): string | undefined {
  const raw = process.env.SITE_URL?.trim()
  if (!raw) return undefined

  const url = URL.canParse(raw) ? new URL(raw) : undefined
  if (
    !url ||
    url.protocol !== 'https:' ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      `SITE_URL must be a bare https origin such as https://example.com, got "${raw}".`,
    )
  }
  if (url.hostname.endsWith('.pages.dev')) {
    throw new Error(
      `SITE_URL must be the production domain, not the preview address "${url.hostname}".`,
    )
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

/** Absolute canonical URL of a page in one language, or undefined without an origin. */
export function canonicalUrl(
  pathname: string,
  locale: Locale,
): string | undefined {
  return alternateUrls(pathname)?.[locale]
}

/** Absolute en, ar and x-default (English) URLs of a page, or undefined without an origin. */
export function alternateUrls(pathname: string): AlternateUrls | undefined {
  const origin = getSiteOrigin()
  return origin ? alternatesFor(origin, toEnglishPath(pathname)) : undefined
}

/**
 * Page title. The home page uses the title as given. Other pages get the
 * site name appended.
 */
export function formatTitle(title: string, pathname: string): string {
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
  const urls = alternateUrls(pathname)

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
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((other) => other !== locale)
        .map((other) => openGraphLocales[other]),
    },
  }
}

/**
 * Sitemap entries for `app/sitemap.ts`: one entry per route and language,
 * each carrying the hreflang alternates. Empty without an origin. The
 * sitemap file needs `export const dynamic = 'force-static'` under
 * `output: 'export'`.
 */
export function sitemapEntries(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin()
  if (!origin) return []

  return routes.flatMap((route) => {
    const languages = alternatesFor(origin, route)
    return locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }))
  })
}
