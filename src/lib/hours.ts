/**
 * Otevírací doba — jediný zdroj pro celý web.
 *
 * Z jedné tabulky po dnech se skládá všechno ostatní: řádky v Kontaktu,
 * proužek pod úvodem, stránka /odkazy, odpověď v častých dotazech, data pro
 * Google i tečka „právě otevřeno". Mění se v adminu (Web → Otevírací doba);
 * hodnoty tady platí, dokud je tam nikdo neupravil.
 */

export const DNY = ["po", "ut", "st", "ct", "pa", "so", "ne"] as const;
export type Den = (typeof DNY)[number];

/** Od–do ve tvaru "08:00", null = zavřeno. */
export type Hodiny = Record<Den, [string, string] | null>;

export const HODINY: Hodiny = {
  po: ["08:00", "18:00"],
  ut: ["08:00", "18:00"],
  st: ["08:00", "18:00"],
  ct: ["08:00", "18:00"],
  pa: ["08:00", "18:00"],
  so: null,
  ne: null,
};

const minuty = (cas: string) => Number(cas.slice(0, 2)) * 60 + Number(cas.slice(3, 5));

/** Je krámek právě otevřený? Počítáno podle reálného pražského času, bez ohledu na časové pásmo návštěvníka. */
export function isShopOpen(date: Date, hodiny: Hodiny = HODINY): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Prague",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);

  const den = DNY[["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(weekday)];
  const dnes = den ? hodiny[den] : null;
  if (!dnes) return false;
  const ted = hour * 60 + minute;
  return ted >= minuty(dnes[0]) && ted < minuty(dnes[1]);
}

/* ── Zápis pro lidi ────────────────────────────────────────────────── */

type Skupina = { od: Den; do: Den; cas: [string, string] | null };

/** Po sobě jdoucí dny se stejnou dobou spojí: Po–Pá, So–Ne. */
export function skupinyDnu(hodiny: Hodiny): Skupina[] {
  const out: Skupina[] = [];
  for (const den of DNY) {
    const cas = hodiny[den];
    const minula = out[out.length - 1];
    if (minula && minula.cas?.join() === cas?.join()) minula.do = den;
    else out.push({ od: den, do: den, cas });
  }
  return out;
}

const NAZVY = {
  cs: {
    kratce: ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
    cele: ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"],
    a: "a",
    zavreno: "zavřeno",
  },
  en: {
    kratce: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    cele: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    a: "and",
    zavreno: "closed",
  },
};

const jazyk = (locale: string) => NAZVY[locale === "en" ? "en" : "cs"];
/** "08:00" → "8:00" */
const hodina = (cas: string) => cas.replace(/^0/, "");
/** "08:00" → "8", "08:30" → "8:30" */
const hodinaKratce = (cas: string) => hodina(cas).replace(/:00$/, "");

/** Řádky do Kontaktu: „Po–Pá" + „8:00 – 18:00". */
export function hodinyRadky(hodiny: Hodiny, locale: string) {
  const { kratce, zavreno } = jazyk(locale);
  return skupinyDnu(hodiny).map((s) => {
    const [od, po] = [kratce[DNY.indexOf(s.od)], kratce[DNY.indexOf(s.do)]];
    return {
      dny: od === po ? od : `${od}–${po}`,
      cas: s.cas ? `${hodina(s.cas[0])} – ${hodina(s.cas[1])}` : zavreno,
    };
  });
}

/** Řádky s celými názvy dnů (stránka /odkazy): „Pondělí – pátek", „Sobota a neděle". */
export function hodinyRadkyCele(hodiny: Hodiny, locale: string) {
  const { cele, a } = jazyk(locale);
  const radky = hodinyRadky(hodiny, locale);
  return skupinyDnu(hodiny).map((s, i) => {
    const [od, po] = [DNY.indexOf(s.od), DNY.indexOf(s.do)];
    const dny = od === po ? cele[od] : po === od + 1 ? `${cele[od]} ${a} ${cele[po]}` : `${cele[od]} – ${cele[po]}`;
    return { dny: dny[0].toUpperCase() + dny.slice(1), cas: radky[i].cas };
  });
}

/** Jednou větou do proužku: „Po–Pá 8–18". Zavřené dny vynechá. */
export function hodinyKratce(hodiny: Hodiny, locale: string): string {
  const radky = hodinyRadky(hodiny, locale);
  const otevreno = skupinyDnu(hodiny).flatMap((s, i) =>
    s.cas ? [`${radky[i].dny} ${s.cas.map(hodinaKratce).join("–")}`] : []
  );
  return otevreno.join(", ") || jazyk(locale).zavreno;
}

/** Odpověď na „Jaká je otevírací doba?" v datech pro Google. */
export function hodinyVeta(hodiny: Hodiny, locale: string): string {
  const uvod = locale === "en" ? "Our opening hours: " : "Otevírací doba: ";
  return `${uvod}${hodinyRadkyCele(hodiny, locale)
    .map((r) => `${locale === "en" ? r.dny : r.dny.toLowerCase()} ${r.cas}`)
    .join(", ")}.`;
}
