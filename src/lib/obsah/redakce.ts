"use client";

import { useSyncExternalStore } from "react";
import { ChybaApi, nactiRozpracovane, odlozRozpracovane, pripravFotku, webApi } from "./klient";
import { nazvySekci, type Pole, type PoleFotek } from "./sekce";
import { fotkyPole, kolize, kPrekladu, ocisti, pocet, sHodnotou, sluc, sPreklady, zmeny } from "./sloz";
import type { Dvoj, FotkaObsahu, Hodnota, Obsah, StavWebu } from "./typy";

/**
 * Rozepsané změny webu. Žijí mimo stránku: fotky se nahrávají dál, i když
 * se mezitím přejde do Objednávek, a po návratu je všechno na svém místě.
 * Každá změna se hned odkládá i do prohlížeče.
 */

export type Hlaska = { ton: "ok" | "warn" | "danger"; text: string };

type Stav = {
  /** Co je teď na webu. null = ještě se nenačetlo. */
  web: StavWebu | null;
  /** Co tam bude po zveřejnění. */
  obsah: Obsah;
  chybaNacteni: string | null;
  hlaska: Hlaska | null;
  /** Běží zveřejňování: „Překládám…". Okno se do konce nedá zavřít. */
  zverejnuji: string | null;
  /** Proč se to naposledy nezveřejnilo. */
  chybaZverejneni: string | null;
  /** Běžící nahrávání: klíč pole → „Nahrávám 2. z 5…". */
  nahravani: Record<string, string>;
  /** Co se nenahrálo, i s názvem části webu. */
  chybyFotek: { klic: string; text: string }[];
  /** Fotky odebrané od otevření adminu, ať jdou vrátit z nabídky fotek. */
  odebrane: FotkaObsahu[];
};

const PRAZDNY: Stav = {
  web: null,
  obsah: {},
  chybaNacteni: null,
  hlaska: null,
  zverejnuji: null,
  chybaZverejneni: null,
  nahravani: {},
  chybyFotek: [],
  odebrane: [],
};

let stav = PRAZDNY;
const posluchaci = new Set<() => void>();

function nastav(zmena: Partial<Stav>) {
  stav = { ...stav, ...zmena };
  if (stav.web && ("obsah" in zmena || "web" in zmena)) {
    odlozRozpracovane({ verze: stav.web.verze, zaklad: stav.web.obsah, obsah: stav.obsah });
  }
  posluchaci.forEach((p) => p());
}

const prihlas = (p: () => void) => {
  posluchaci.add(p);
  return () => void posluchaci.delete(p);
};

export const useRedakce = () => useSyncExternalStore(prihlas, () => stav, () => PRAZDNY);

export const ukazHlasku = (hlaska: Hlaska | null) => nastav({ hlaska });
export const zavriChybuZverejneni = () => nastav({ chybaZverejneni: null });
export const zavriChybyFotek = () => nastav({ chybyFotek: [] });

/* ── Načtení a sloučení ────────────────────────────────────────────── */

type Vychozi = { verze: number; zaklad: Obsah; obsah: Obsah };

/** Přenese rozepsané změny na podobu, která je na webu teď. */
function prenes(r: Vychozi, web: StavWebu): { obsah: Obsah; zbyva: boolean; jinaVerze: boolean; spolecna: string } {
  const moje = ocisti(r.obsah);
  const obsah = sluc(r.zaklad, moje, web.obsah);
  const mista = nazvySekci(kolize(r.zaklad, moje, web.obsah));
  return {
    obsah,
    zbyva: zmeny(web.obsah, obsah).length > 0,
    jinaVerze: r.verze !== web.verze,
    spolecna: mista.length ? ` Na stejném místě jste měnili oba: ${mista.join(", ")}. Tam platí vaše znění, zkontrolujte ho.` : "",
  };
}

let nacitani: Promise<void> | null = null;

/** Zjistí, co je na webu. Rozepsané změny přitom zůstanou. */
export function nacti(): Promise<void> {
  nacitani ??= (async () => {
    const poprve = stav.web === null;
    nastav({ chybaNacteni: null });
    try {
      const web = await webApi.nacti();
      const tady = stav.web && zmeny(stav.web.obsah, stav.obsah).length > 0;
      const r = tady && stav.web ? { verze: stav.web.verze, zaklad: stav.web.obsah, obsah: stav.obsah } : nactiRozpracovane();
      if (!r || !zmeny(r.zaklad, r.obsah).length) return nastav({ web, obsah: web.obsah });
      const p = prenes(r, web);
      nastav({
        web,
        obsah: p.jinaVerze ? p.obsah : r.obsah,
        ...(p.zbyva && p.jinaVerze
          ? { hlaska: { ton: "warn", text: `Máte tu rozepsané změny a web mezitím upravil někdo jiný. Spojily se dohromady, před zveřejněním se podívejte na náhled.${p.spolecna}` } }
          : p.zbyva && poprve
            ? { hlaska: { ton: "warn", text: "Pokračujete v rozepsaných změnách z minula. Na webu ještě nejsou." } }
            : {}),
      });
    } catch (e) {
      // Když už je co ukázat, kvůli výpadku to neschováváme.
      if (poprve) nastav({ chybaNacteni: (e as Error).message });
    } finally {
      nacitani = null;
    }
  })();
  return nacitani;
}

/* ── Úpravy ────────────────────────────────────────────────────────── */

export function zmen(uprav: (o: Obsah) => Obsah) {
  // Po další úpravě už „Zveřejněno" neplatí.
  nastav({ obsah: uprav(stav.obsah), ...(stav.hlaska?.ton === "ok" ? { hlaska: null } : {}) });
}

export const zmenPole = (pole: Pole, hodnota: Hodnota) => zmen((o) => sHodnotou(o, pole, hodnota));

export const zmenFotky = (pole: PoleFotek, uprav: (f: FotkaObsahu[]) => FotkaObsahu[]) =>
  zmen((o) => sHodnotou(o, pole, uprav(fotkyPole(o, pole))));

export function odeberFotku(pole: PoleFotek, fotka: FotkaObsahu) {
  nastav({ odebrane: [fotka, ...stav.odebrane.filter((f) => f.src !== fotka.src)] });
  zmenFotky(pole, (ted) => ted.filter((f) => f.src !== fotka.src));
}

export function zahod() {
  if (stav.web) nastav({ obsah: stav.web.obsah, hlaska: null, chybyFotek: [] });
}

/** Podoba, ke které se jde vrátit. Na web půjde až zveřejněním. */
export function nactiVerzi(obsah: Obsah, nazev: string) {
  // Nahrávané fotky by jinak dopadly do načtené verze.
  if (!stav.web || Object.keys(stav.nahravani).length) return;
  const stejna = !zmeny(stav.web.obsah, obsah).length;
  nastav({
    obsah,
    hlaska: stejna
      ? { ton: "warn", text: `${nazev}: tahle podoba je stejná jako to, co je na webu teď.` }
      : { ton: "warn", text: `Načteno: ${nazev}. Na webu to zatím není. Podívejte se na náhled a zveřejněte to.` },
  });
}

/* ── Fotky ─────────────────────────────────────────────────────────── */

const BEZ_POPISKU: Dvoj = { cs: "", en: "" };

/** Nová fotka jde dopředu, u jediné fotky nahradí tu starou. */
export function pridejFotku(pole: PoleFotek, fotka: FotkaObsahu, za?: string) {
  zmenFotky(pole, (ted) => {
    if (pole.max === 1) return [fotka];
    if (ted.some((f) => f.src === fotka.src)) return ted;
    const kam = ted.findIndex((f) => f.src === za) + 1;
    return [...ted.slice(0, kam), fotka, ...ted.slice(kam)];
  });
}

/**
 * Nahraje fotky jednu po druhé a každou hotovou hned přidá, takže přerušené
 * nahrávání nepřijde o ty, které už prošly. Vrací jména přidaných.
 */
export async function nahrajFotky(pole: PoleFotek, soubory: File[]): Promise<string[]> {
  const { klic } = pole;
  const chyba = (text: string) => nastav({ chybyFotek: [...stav.chybyFotek, { klic, text: `${nazvySekci([klic])[0]}: ${text}` }] });
  const prubeh = (text: string | null) => {
    const { [klic]: _stary, ...zbytek } = stav.nahravani;
    nastav({ nahravani: text ? { ...zbytek, [klic]: text } : zbytek });
  };
  nastav({ chybyFotek: stav.chybyFotek.filter((c) => c.klic !== klic) });

  const volno = pole.max === 1 ? 1 : pole.max - fotkyPole(stav.obsah, pole).length;
  if (soubory.length > volno) chyba(`vejde se už jen ${pocet(volno, "fotka", "fotky", "fotek")}, ostatní se nenahrály.`);

  const hotove: string[] = [];
  const beru = soubory.slice(0, volno);
  for (const [i, soubor] of beru.entries()) {
    prubeh(beru.length > 1 ? `Nahrávám ${i + 1}. z ${beru.length}…` : "Nahrávám…");
    try {
      const src = await webApi.nahrajFotku(await pripravFotku(soubor));
      pridejFotku(pole, { src, alt: BEZ_POPISKU, ...(pole.popisek === "caption" ? { caption: BEZ_POPISKU } : {}) }, hotove.at(-1));
      hotove.push(src);
    } catch (e) {
      if ((e as ChybaApi).status === 401) {
        // U dalších fotek by to dopadlo stejně.
        nastav({ chybyFotek: [...stav.chybyFotek, { klic, text: (e as Error).message }] });
        break;
      }
      chyba(`${soubor.name} — ${(e as Error).message}`);
    }
  }
  prubeh(null);
  return hotove;
}

/* ── Překlad a zveřejnění ──────────────────────────────────────────── */

/** Po kolika textech se překládá. Celý web najednou by překladač nestihl. */
const DAVKA = 40;

/** Přeloží, co angličtině chybí. Vrací, u kolika textů se to nepovedlo. */
export async function preloz(): Promise<number> {
  const texty = kPrekladu(stav.obsah);
  for (let i = 0; i < texty.length; i += DAVKA) {
    const davka = texty.slice(i, i + DAVKA);
    const hotove = await webApi.preloz(davka);
    zmen((o) => sPreklady(o, davka, hotove));
  }
  return kPrekladu(stav.obsah).length;
}

/**
 * Pošle změny na web. Průběh i případná chyba jsou v úložišti, takže se
 * neztratí, ani když se mezitím na telefonu odejde krokem zpět. Vrací,
 * jestli je hotovo (a okno se může zavřít).
 */
export async function zverejni(prelozit: boolean): Promise<boolean> {
  if (stav.zverejnuji) return false;
  nastav({ zverejnuji: prelozit ? "Překládám…" : "Zveřejňuji…", chybaZverejneni: null });
  const chybaZverejneni = await posli(prelozit).catch((e: Error) => e.message);
  nastav({ zverejnuji: null, chybaZverejneni });
  return chybaZverejneni === null;
}

/** Vrací chybu k ukázání, nebo null. */
async function posli(prelozit: boolean): Promise<string | null> {
  if (!stav.web) return null;
  let neprelozeno = 0;
  if (prelozit) {
    try {
      neprelozeno = await preloz();
    } catch (e) {
      return `${(e as Error).message} Můžete zaškrtnutí zrušit a zveřejnit jen češtinu. Angličtina zatím zůstane stará a přeložit půjde později.`;
    }
    nastav({ zverejnuji: "Zveřejňuji…" });
  }

  const { web, obsah } = stav;
  const hotovo = (novy: StavWebu) => {
    nastav({
      web: novy,
      // Kdyby se mezitím něco změnilo, zůstane to jako další rozepsaná změna.
      obsah: sluc(obsah, stav.obsah, novy.obsah),
      chybyFotek: [],
      hlaska: {
        ton: "ok",
        text: `Zveřejněno. Na webu to bude během pár vteřin, kdyby ne, obnovte ho.${
          neprelozeno ? ` U ${pocet(neprelozeno, "textu", "textů", "textů")} se překlad nepovedl, tam zůstala stará angličtina.` : ""
        }`,
      },
    });
    // Web se překreslí při první návštěvě. Ať je to hned teď, dokud databáze
    // prokazatelně odpovídá, a ne až někdo přijde.
    for (const stranka of ["/", "/en"]) void fetch(stranka, { cache: "no-store" }).catch(() => undefined);
    return null;
  };

  try {
    return hotovo({ ...web, ...(await webApi.zverejni(web.verze, obsah)) });
  } catch (e) {
    const chyba = e as ChybaApi;
    if (chyba.status !== 409) {
      const kde = nazvySekci(Object.keys(chyba.chyby ?? {}));
      return `${chyba.message}${kde.length ? ` Kde: ${kde.join(", ")}.` : ""}`;
    }
  }

  // Web mezitím změnil někdo jiný (nebo náš předchozí pokus prošel a jen se
  // ztratila odpověď). Úpravy přeneseme na to, co je na webu teď.
  try {
    const novy = await webApi.nacti();
    const p = prenes({ verze: web.verze, zaklad: web.obsah, obsah }, novy);
    if (!p.zbyva) return hotovo(novy);
    nastav({
      web: novy,
      obsah: p.obsah,
      hlaska: { ton: "warn", text: `Na web to ještě nešlo: mezitím ho upravil někdo jiný. Vaše změny se spojily s jeho. Podívejte se na náhled a zveřejněte je znovu.${p.spolecna}` },
    });
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
