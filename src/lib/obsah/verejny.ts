import { cache } from "react";
import { isDbConfigured } from "@/lib/admin/db";
import { defaultLocale, isLocale, type Dictionary } from "@/lib/i18n";
import { ChybiMigrace, obsahProWeb, zakladFotek } from "./db";
import { over, slozSlovnik } from "./sloz";
import type { Obsah } from "./typy";

/**
 * Texty a fotky pro veřejný web: výchozí z kódu a přes ně úpravy z adminu.
 *
 * Web na databázi nestojí. Když není nastavená nebo v ní chybí migrace,
 * ukáže se podoba z kódu. Když jen zrovna neodpovídá, použije se poslední
 * podoba z mezipaměti (obsahProWeb). Teprve když není ani ta:
 *   - při buildu se vezme podoba z kódu a stránka se do deseti minut
 *     překreslí sama — výpadek databáze tak nezablokuje nasazení;
 *   - za provozu chyba projde ven a Next nechá viset poslední dobrou
 *     stránku. Podstrčit tady výchozí texty by znamenalo, že úpravy
 *     z webu tiše zmizí.
 */
const nactiObsah = cache(async (): Promise<{ obsah: Obsah; zmeneno: string | null }> => {
  const zKodu = { obsah: {}, zmeneno: null };
  if (!isDbConfigured()) return zKodu;
  try {
    const { obsah, zmeneno } = await obsahProWeb();
    return { obsah: over(obsah).obsah, zmeneno };
  } catch (e) {
    if (e instanceof ChybiMigrace) return zKodu;
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.warn("Redakce webu: databáze při buildu neodpověděla, stránka zatím používá texty z kódu.", e);
    return zKodu;
  }
});

export async function nactiSlovnik(locale: string): Promise<Dictionary> {
  return slozSlovnik(isLocale(locale) ? locale : defaultLocale, (await nactiObsah()).obsah, zakladFotek());
}

/** Kdy se web naposledy změnil v adminu. null = ještě nikdy. */
export const posledniZmena = async () => (await nactiObsah()).zmeneno;
