/*!
 * Shared locale normalization for family-tree-analysis-oaks plugins
 * Licensed under the MIT License
 */

export const SUPPORTED_LOCALES = [
  'bg',
  'cs',
  'de',
  'en',
  'es',
  'fi',
  'fr',
  'hu',
  'it',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'uk',
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

const SUPPORTED_SET: ReadonlySet<string> = new Set(SUPPORTED_LOCALES);

/** Extracts the primary language subtag from a BCP-47 or POSIX locale, falling back to 'en'. */
export function normalizeLocale(locale?: string | null): SupportedLocale {
  const primary = locale
    ?.trim()
    .split(/[-_.@]/)[0]
    ?.toLowerCase();
  return primary && SUPPORTED_SET.has(primary) ? (primary as SupportedLocale) : 'en';
}
