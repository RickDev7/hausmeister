import type { Locale } from "@/types";

/** Atributo `lang` do documento HTML para o locale da app. */
export function localeToHtmlLang(locale: Locale): string {
  return locale;
}