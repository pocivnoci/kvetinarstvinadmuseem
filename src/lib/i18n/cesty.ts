import type { Locale } from "./index";

/**
 * Cesta na druhý jazyk pro přepínač (web má jen jednu stránku).
 * Samostatný soubor, ať si menu na webu nestahuje oba slovníky.
 */
export function altLocalePath(locale: Locale): string {
  return locale === "cs" ? "/en" : "/";
}
