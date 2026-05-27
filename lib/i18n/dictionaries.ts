/**
 * i18n dictionary loader.
 *
 * Supported locales are defined here. To add a new language:
 *   1. Create `dictionaries/<code>.json` following the structure of `en.json`.
 *   2. Add the new code to the `dictionaries` map below.
 *   3. Add it to the `LOCALES` array and the proxy.ts LOCALES list.
 *   4. Add the language to the LanguageSelector component.
 */

const dictionaries = {
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
  es: () => import("@/dictionaries/es.json").then((m) => m.default),
  pt: () => import("@/dictionaries/pt.json").then((m) => m.default),
  it: () => import("@/dictionaries/it.json").then((m) => m.default),
} as const;

export type Locale = keyof typeof dictionaries;

export const LOCALES: Locale[] = ["en", "es", "pt", "it"];
export const DEFAULT_LOCALE: Locale = "en";

/** Narrows an unknown string to a valid Locale. */
export const hasLocale = (locale: string): locale is Locale =>
  locale in dictionaries;

/** Loads the full dictionary for the given locale. */
export const getDictionary = async (locale: Locale) =>
  dictionaries[locale]();

/** Infer the Dictionary type from the English source of truth. */
export type Dictionary = Awaited<ReturnType<typeof dictionaries.en>>;
