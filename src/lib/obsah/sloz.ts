import { DNY, HODINY, hodinyKratce, hodinyVeta, type Hodiny } from "../hours";
import { getDictionary, type Dictionary, type Locale } from "../i18n";
import { POLE, SEKCE, type Pole, type PoleFotek, type PoleTextu } from "./sekce";
import type { Dvoj, FotkaObsahu, Hodnota, Obsah } from "./typy";

/**
 * Skládání webu z výchozích textů v kódu a úprav z databáze. Jen čisté
 * funkce — běží stejně na serveru (veřejný web, kontrola při zveřejnění)
 * i v prohlížeči (formulář a náhled).
 */

const CS = getDictionary("cs");
const EN = getDictionary("en");

/* ── Cesty ve slovníku ─────────────────────────────────────────────── */

type Uzel = Record<string, unknown>;

function nacti(t: Dictionary, cesta: string): unknown {
  return cesta.split(".").reduce<unknown>((uzel, k) => (uzel as Uzel)[k], t);
}

function zapis(t: Dictionary, cesta: string, hodnota: unknown) {
  const kroky = cesta.split(".");
  const posledni = kroky.pop()!;
  const uzel = kroky.reduce<unknown>((u, k) => (u as Uzel)[k], t) as Uzel;
  uzel[posledni] = hodnota;
}

/** Hodnoty jsou čistý JSON, takže stačí porovnat po položkách. */
export function stejne(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const [ka, kb] = [Object.keys(a), Object.keys(b)];
  return ka.length === kb.length && ka.every((k) => k in b && stejne((a as Uzel)[k], (b as Uzel)[k]));
}

/* ── Výchozí hodnoty z kódu ────────────────────────────────────────── */

type FotkaSlovniku = { src: string; alt: string; caption?: string; tone?: string };

const fotkySlovniku = (t: Dictionary, klic: string) => [nacti(t, klic)].flat() as FotkaSlovniku[];

function vychozi(pole: PoleTextu): Dvoj;
function vychozi(pole: PoleFotek): FotkaObsahu[];
function vychozi(pole: Pole): Hodnota;
function vychozi(pole: Pole): Hodnota {
  if (pole.typ === "hodiny") return HODINY;
  if (pole.typ === "text") {
    const v = (t: Dictionary) => [nacti(t, pole.klic)].flat().join("\n\n");
    return { cs: v(CS), en: v(EN) };
  }
  const anglicke = fotkySlovniku(EN, pole.klic);
  return fotkySlovniku(CS, pole.klic).map((f, i) => ({
    src: f.src,
    alt: { cs: f.alt, en: anglicke[i].alt },
    ...(pole.popisek === "caption" ? { caption: { cs: f.caption ?? "", en: anglicke[i].caption ?? "" } } : {}),
  }));
}

/** Fotky, které jsou součástí kódu webu — i s popisky, ať jdou vrátit zpátky. */
export const FOTKY_Z_KODU: ReadonlyMap<string, FotkaObsahu> = new Map(
  SEKCE.flatMap((s) => s.pole)
    .filter((p): p is PoleFotek => p.typ === "fotky")
    .flatMap((p) => vychozi(p).map((f) => [f.src, f] as const))
);

/** Co je teď v poli: úprava z databáze, nebo výchozí hodnota. */
export const textPole = (obsah: Obsah, pole: PoleTextu) => (obsah[pole.klic] as Dvoj | undefined) ?? vychozi(pole);
export const fotkyPole = (obsah: Obsah, pole: PoleFotek) => (obsah[pole.klic] as FotkaObsahu[] | undefined) ?? vychozi(pole);
export const hodinyPole = (obsah: Obsah) => (obsah["CONTACT.hours"] as Hodiny | undefined) ?? HODINY;

/** Obsah s jednou změněnou hodnotou. Návrat k výchozímu znění úpravu smaže. */
export function sHodnotou(obsah: Obsah, pole: Pole, hodnota: Hodnota): Obsah {
  const { [pole.klic]: _puvodni, ...zbytek } = obsah;
  return stejne(hodnota, vychozi(pole)) ? zbytek : { ...zbytek, [pole.klic]: hodnota };
}

/* ── Porovnání a slučování verzí ───────────────────────────────────── */

/** Klíče, které se mezi dvěma podobami webu liší. */
export function zmeny(a: Obsah, b: Obsah): string[] {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !stejne(a[k], b[k]));
}

/**
 * Moje úpravy přenesené na web, který mezitím změnil někdo jiný. Co jsem
 * změnil já, platí moje, všude jinde zůstane cizí práce. Otevírací doba se
 * slučuje po dnech a fotky po jedné, takže tři fotky přidané na počítači
 * nezmizí kvůli jedné rozepsané v telefonu.
 */
export function sluc(zaklad: Obsah, moje: Obsah, cizi: Obsah): Obsah {
  let out = { ...cizi };
  for (const k of zmeny(zaklad, moje)) {
    const pole = POLE.get(k);
    if (!pole) continue;
    const [z, m, c] = [zaklad, moje, cizi].map((o) => o[k] ?? vychozi(pole));
    const hodnota =
      pole.typ === "hodiny"
        ? slucHodiny(z as Hodiny, m as Hodiny, c as Hodiny)
        : pole.typ === "fotky" && pole.max > 1
          ? slucFotky(z as FotkaObsahu[], m as FotkaObsahu[], c as FotkaObsahu[])
          : m;
    out = sHodnotou(out, pole, hodnota);
  }
  return out;
}

function slucHodiny(z: Hodiny, m: Hodiny, c: Hodiny): Hodiny {
  return Object.fromEntries(DNY.map((den) => [den, stejne(z[den], m[den]) ? c[den] : m[den]])) as Hodiny;
}

function slucFotky(z: FotkaObsahu[], m: FotkaObsahu[], c: FotkaObsahu[]): FotkaObsahu[] {
  if (stejne(z, c)) return m;
  if (stejne(z, m)) return c;
  const podle = (f: FotkaObsahu[]) => new Map(f.map((x) => [x.src, x]));
  const [vZ, vM, vC] = [podle(z), podle(m), podle(c)];
  // Pořadí je moje, jen když jsem fotky přeskládal.
  const spolecne = (f: FotkaObsahu[], g: Map<string, unknown>) => f.map((x) => x.src).filter((s) => g.has(s));
  const preskladano = !stejne(spolecne(z, vM), spolecne(m, vZ));
  const [prvni, druhe] = preskladano ? [m, c] : [c, m];
  const poradi = prvni.map((f) => f.src);
  // Fotka, která je jen na druhé straně, jde za svého souseda odtamtud.
  let soused = -1;
  for (const { src } of druhe) {
    const kde = poradi.indexOf(src);
    if (kde < 0) poradi.splice(soused + 1, 0, src);
    soused = kde < 0 ? soused + 1 : kde;
  }
  return poradi.flatMap((src) => {
    const [pz, pm, pc] = [vZ.get(src), vM.get(src), vC.get(src)];
    if (!pz) return [(pm ?? pc)!]; // přidaná na jedné nebo na obou stranách
    if (!pm || !pc) {
      // Na jedné straně odebraná. Když ji druhá mezitím upravila, zůstane.
      const zbyla = pm ?? pc;
      return zbyla && !stejne(zbyla, pz) ? [zbyla] : [];
    }
    return [stejne(pz, pm) ? pc : pm];
  });
}

/**
 * Místa, kde se úpravy opravdu srazily: záleží na tom, čí znění vyhraje.
 * Dvě různé nové fotky nebo dva různé dny srážka nejsou, ty platí obě.
 */
export function kolize(zaklad: Obsah, moje: Obsah, cizi: Obsah): string[] {
  const bezPoradi = (h: Hodnota) => (Array.isArray(h) ? [...h].sort((a, b) => (a.src < b.src ? -1 : 1)) : h);
  const [a, b] = [sluc(zaklad, moje, cizi), sluc(zaklad, cizi, moje)];
  return zmeny(a, b).filter((k) => !stejne(bezPoradi(a[k]), bezPoradi(b[k])));
}

/* ── Kontrola ──────────────────────────────────────────────────────── */

/** Jméno nahrané fotky: otisk obsahu. */
export const NAHRANA_FOTKA = /^[0-9a-f]{32}\.jpg$/;

/** Angličtina bývá delší než čeština. */
export const maxZnaku = (pole: PoleTextu, jazyk: "cs" | "en") => (jazyk === "en" ? Math.ceil(pole.max * 1.3) : pole.max);

export const MAX_POPISEK = 120;
const MAX_POPISEK_EN = 160;

class Spatne extends Error {}

/** „1 znak", „3 znaky", „8 znaků" */
export const pocet = (n: number, jeden: string, dva: string, pet: string) => `${n} ${n === 1 ? jeden : n > 1 && n < 5 ? dva : pet}`;

const jeObjekt = (v: unknown): v is Uzel => typeof v === "object" && v !== null && !Array.isArray(v);
const retezec = (v: unknown) => (typeof v === "string" ? v : "");
/** Jeden řádek: bez řídicích znaků, zalomení a vícenásobných mezer. Pevná mezera zůstává. */
const radek = (v: unknown) =>
  retezec(v).replace(/[\p{Cc}\u2028\u2029]+/gu, " ").replace(/ {2,}/g, " ").trim();

function ocistiText(raw: unknown, pole: PoleTextu): Dvoj {
  if (!jeObjekt(raw)) throw new Spatne("Text se nepodařilo přečíst.");
  const cisty = (v: unknown) =>
    pole.radky === "odstavce"
      ? retezec(v).replace(/\r\n?/g, "\n").split(/\n\s*\n/).map(radek).filter(Boolean).join("\n\n")
      : radek(v);
  const [cs, en] = [cisty(raw.cs), cisty(raw.en)];
  if (!cs) throw new Spatne("Text nesmí zůstat prázdný.");
  for (const [jazyk, t] of [["cs", cs], ["en", en]] as const) {
    const navic = t.length - maxZnaku(pole, jazyk);
    if (navic > 0) throw new Spatne(`${jazyk === "en" ? "Anglický text" : "Text"} se na web nevejde. Zkraťte ho o ${pocet(navic, "znak", "znaky", "znaků")}.`);
  }
  // Bez angličtiny platí ta z kódu, jen se ví, že českému znění neodpovídá.
  const doplneno = en ? { cs, en } : { cs, en: vychozi(pole).en };
  return (raw.stare === true || !en) && !stejne(doplneno, vychozi(pole)) ? { ...doplneno, stare: true } : doplneno;
}

function ocistiPopisek(raw: unknown, poradi: number): Dvoj {
  const r = jeObjekt(raw) ? raw : {};
  const [cs, en] = [radek(r.cs), radek(r.en)];
  // Bez českého popisku není co překládat a starý anglický by na webu zbyl.
  if (!cs) return { cs: "", en: "" };
  if (cs.length > MAX_POPISEK) throw new Spatne(`Popisek u ${poradi}. fotky je moc dlouhý, vejde se ${MAX_POPISEK} znaků.`);
  if (en.length > MAX_POPISEK_EN) throw new Spatne(`Anglický popisek u ${poradi}. fotky je moc dlouhý, vejde se ${MAX_POPISEK_EN} znaků.`);
  return r.stare === true ? { cs, en, stare: true } : { cs, en };
}

function ocistiFotky(raw: unknown, pole: PoleFotek): FotkaObsahu[] {
  if (!Array.isArray(raw)) throw new Spatne("Fotky se nepodařilo přečíst.");
  const videno = new Set<string>();
  const fotky = raw.map((f, i): FotkaObsahu => {
    const src = jeObjekt(f) ? retezec(f.src) : "";
    if (!jeObjekt(f) || !(FOTKY_Z_KODU.has(src) || NAHRANA_FOTKA.test(src))) throw new Spatne("Jedna z fotek už neexistuje. Odeberte ji a nahrajte znovu.");
    if (videno.has(src)) throw new Spatne("Jedna fotka je tu dvakrát.");
    videno.add(src);
    const p = Array.isArray(f.pozice) ? f.pozice.map((n) => Math.round(Number(n))) : [];
    const pozice = p.length === 2 && p.every((n) => n >= 0 && n <= 100) && !(p[0] === 50 && p[1] === 50) ? (p as [number, number]) : null;
    return {
      src,
      alt: ocistiPopisek(f.alt, i + 1),
      ...(pole.popisek === "caption" ? { caption: ocistiPopisek(f.caption, i + 1) } : {}),
      ...(pozice ? { pozice } : {}),
    };
  });
  if (fotky.length < pole.min) throw new Spatne(`Fotek musí být aspoň ${pole.min}.`);
  if (fotky.length > pole.max) throw new Spatne(`Fotek může být nejvýš ${pole.max}.`);
  return fotky;
}

function ocistiHodiny(raw: unknown): Hodiny {
  if (!jeObjekt(raw)) throw new Spatne("Otevírací dobu se nepodařilo přečíst.");
  return Object.fromEntries(
    DNY.map((den) => {
      const v = raw[den];
      if (v === null) return [den, null];
      const platne = Array.isArray(v) && v.length === 2 && v.every((c) => typeof c === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(c));
      if (!platne) throw new Spatne("U každého otevřeného dne vyplňte čas od i do.");
      if (v[0] >= v[1]) throw new Spatne("Zavírací doba musí být později než otevírací.");
      return [den, [v[0], v[1]]];
    })
  ) as Hodiny;
}

/**
 * Projde obsah pole po poli. Co je v pořádku, vrátí očištěné; co ne, vynechá
 * a řekne proč. Při zveřejnění chyba uložení zastaví, při čtení z databáze
 * se na webu místo vadného pole ukáže výchozí znění.
 */
export function over(raw: unknown): { obsah: Obsah; chyby: Record<string, string> } {
  let obsah: Obsah = {};
  const chyby: Record<string, string> = {};
  for (const [klic, hodnota] of Object.entries(jeObjekt(raw) ? raw : {})) {
    const pole = POLE.get(klic);
    if (!pole) continue; // Pole, které už web nemá.
    try {
      obsah = sHodnotou(
        obsah,
        pole,
        pole.typ === "text" ? ocistiText(hodnota, pole) : pole.typ === "fotky" ? ocistiFotky(hodnota, pole) : ocistiHodiny(hodnota)
      );
    } catch (e) {
      if (!(e instanceof Spatne)) throw e;
      chyby[klic] = e.message;
    }
  }
  return { obsah, chyby };
}

/** Rozepsaný obsah tak, jak by se uložil. Pole s chybou zůstane, jak je. */
export function ocisti(rozepsane: Obsah): Obsah {
  const { obsah, chyby } = over(rozepsane);
  return { ...obsah, ...Object.fromEntries(Object.keys(chyby).map((k) => [k, rozepsane[k]])) };
}

/* ── Složení slovníku pro web ──────────────────────────────────────── */

/** Barvy pod fotkou, než se načte. U nových fotek se střídají. */
const TONY = [...new Set(CS.GALLERY.slides.map((s) => s.tone))];
const tony = new Map(CS.GALLERY.slides.map((s) => [s.src, s.tone]));

export const adresaFotky = (src: string, zaklad: string) => (src.startsWith("/") ? src : `${zaklad}/${src}`);

/** Slovník, ze kterého se kreslí web: výchozí texty a přes ně úpravy z adminu. */
export function slozSlovnik(locale: Locale, obsah: Obsah, zakladFotek: string): Dictionary {
  const t = structuredClone(getDictionary(locale));
  // Chybějící anglický popisek je lepší česky než vůbec.
  const vJazyce = (d: Dvoj | undefined) => (d ? d[locale] || d.cs : "");

  for (const [klic, hodnota] of Object.entries(obsah)) {
    const pole = POLE.get(klic);
    if (pole?.typ === "text") {
      const v = (hodnota as Dvoj)[locale] || vychozi(pole)[locale];
      zapis(t, klic, pole.radky === "odstavce" ? v.split("\n\n") : v);
    } else if (pole?.typ === "fotky") {
      const fotky = (hodnota as FotkaObsahu[]).map((f, i) => ({
        src: adresaFotky(f.src, zakladFotek),
        alt: vJazyce(f.alt) || vJazyce(f.caption),
        caption: vJazyce(f.caption),
        tone: tony.get(f.src) ?? TONY[i % TONY.length],
        ...(f.pozice ? { pozice: `${f.pozice[0]}% ${f.pozice[1]}%` } : {}),
      }));
      zapis(t, klic, pole.max === 1 ? fotky[0] : fotky);
    } else if (pole?.typ === "hodiny") {
      const h = hodnota as Hodiny;
      const prouzek = t.INFOBAR.find((i) => i.value === hodinyKratce(HODINY, locale));
      const dotaz = t.FAQ.find((f) => f.a === hodinyVeta(HODINY, locale));
      if (prouzek) {
        prouzek.value = hodinyKratce(h, locale);
        // „Otevřeno: zavřeno" by nedávalo smysl.
        if (DNY.every((den) => !h[den])) prouzek.label = locale === "en" ? "Opening hours" : "Otevírací doba";
      }
      if (dotaz) dotaz.a = hodinyVeta(h, locale);
      t.CONTACT.hours = h;
    }
  }
  return t;
}

/* ── Angličtina ────────────────────────────────────────────────────── */

/**
 * Změna českého znění: angličtina mu od té chvíle neodpovídá. Když se
 * čeština vrátí k tomu, co je na webu, značka zmizí — i když mezitím někdo
 * angličtinu přepsal ručně.
 */
export function sCestinou(stary: Dvoj, cs: string, naWebu: Dvoj | undefined): Dvoj {
  const { en } = stary;
  if (cs === (naWebu?.cs ?? "")) return naWebu?.stare && en === naWebu.en ? naWebu : { cs, en };
  return cs.trim() ? { cs, en, stare: true } : { cs, en };
}

export type KPrekladu = { id: string; cs: string; en: string };

/** Projde všechny dvojjazyčné texty v úpravách. */
function projdiTexty(obsah: Obsah, uprav: (d: Dvoj, id: string) => Dvoj): Obsah {
  return Object.fromEntries(
    Object.entries(obsah).map(([klic, h]) => {
      const typ = POLE.get(klic)?.typ;
      if (typ === "text") return [klic, uprav(h as Dvoj, klic)];
      if (typ !== "fotky") return [klic, h];
      return [
        klic,
        (h as FotkaObsahu[]).map((f) => ({
          ...f,
          alt: uprav(f.alt, `${klic}#${f.src}#alt`),
          ...(f.caption ? { caption: uprav(f.caption, `${klic}#${f.src}#caption`) } : {}),
        })),
      ];
    })
  );
}

/** Texty, kterým angličtina neodpovídá. */
export function kPrekladu(obsah: Obsah): KPrekladu[] {
  const out: KPrekladu[] = [];
  projdiTexty(obsah, (d, id) => {
    if (d.stare && d.cs.trim()) out.push({ id, cs: d.cs, en: d.en });
    return d;
  });
  return out;
}

/**
 * Doplní překlady. Text, který se mezitím změnil, nechá být; stejně tak
 * překlad, který by se na web nevešel — u něj zůstane stará angličtina se
 * značkou, místo aby zablokoval zveřejnění.
 */
export function sPreklady(obsah: Obsah, zadane: KPrekladu[], hotove: { id: string; en: string }[]): Obsah {
  const preklad = new Map(hotove.map((h) => [h.id, h.en]));
  const zadani = new Map(zadane.map((z) => [z.id, z.cs]));
  return projdiTexty(obsah, (d, id) => {
    const en = preklad.get(id);
    const pole = POLE.get(id);
    const max = pole?.typ === "text" ? maxZnaku(pole, "en") : MAX_POPISEK_EN;
    return en && en.length <= max && zadani.get(id) === d.cs ? { cs: d.cs, en } : d;
  });
}
