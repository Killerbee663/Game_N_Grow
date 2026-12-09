import type { Locale } from '../lib/locale';
import { en, type Dictionary } from './en';
import { ar } from './ar';

/**
 * Locale metadata, separate from the copy dictionaries: the document-level
 * facts the layout needs (html `lang`, text direction) plus the switcher
 * label, which shows each language's name for itself.
 */

/** Display and document metadata for one locale. */
export interface LocaleMeta {
  htmlLang: string;
  dir: 'ltr' | 'rtl';
  /** The language's name for itself, shown on the language switcher. */
  nativeName: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  en: { htmlLang: 'en', dir: 'ltr', nativeName: 'English' },
  ar: { htmlLang: 'ar', dir: 'rtl', nativeName: 'العربية' },
};

/** The dictionary for each locale; the Arabic one satisfies the English shape. */
export const dictionaries: Record<Locale, Dictionary> = { en, ar };

/** Returns the copy dictionary for a locale. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
