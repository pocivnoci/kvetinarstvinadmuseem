import type { Hodiny } from "../hours";

/**
 * Obsah webu upravený v adminu.
 *
 * Výchozí texty a fotky jsou v kódu (src/lib/i18n/cs.ts a en.ts). Databáze
 * drží jen to, co se od nich liší — klíč je cesta ve slovníku, třeba
 * „ABOUT.title". Co v databázi není, platí z kódu. Prázdný obsah = původní web.
 */
export type Obsah = Record<string, Hodnota>;

export type Hodnota = Dvoj | FotkaObsahu[] | Hodiny;

/** Text v obou jazycích. */
export type Dvoj = {
  cs: string;
  en: string;
  /** Česky se text změnil a angličtina zůstala podle starého znění. */
  stare?: true;
};

export type FotkaObsahu = {
  /** „/images/…" = fotka z kódu webu, „<otisk>.jpg" = nahraná v adminu. */
  src: string;
  alt: Dvoj;
  caption?: Dvoj;
  /** Co má zůstat vidět při ořezu, v procentech od levého horního rohu. */
  pozice?: [number, number];
};

/** Jedna zveřejněná podoba webu. Verze se jen přidávají, nic se nepřepisuje. */
export type Verze = { verze: number; ulozenoAt: string; popis: string };

/** Co dostane admin při otevření redakce. */
export type StavWebu = {
  /** 0 = web zatím nikdo neupravil. */
  verze: number;
  ulozenoAt: string | null;
  obsah: Obsah;
  /** Veřejná adresa, pod kterou jsou nahrané fotky. */
  zakladFotek: string;
  /** Jde překládat do angličtiny? (GEMINI_API_KEY) */
  preklad: boolean;
};
