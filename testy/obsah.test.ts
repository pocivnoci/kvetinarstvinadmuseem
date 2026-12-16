import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "@/lib/admin/db";
import { HODINY, hodinyKratce, hodinyRadky, hodinyRadkyCele, hodinyVeta, isShopOpen, type Hodiny } from "@/lib/hours";
import { getDictionary } from "@/lib/i18n";
import { POLE, SEKCE, nazvySekci, type PoleFotek, type PoleTextu } from "@/lib/obsah/sekce";
import { fotkyPole, hodinyPole, kolize, kPrekladu, over, sCestinou, sHodnotou, slozSlovnik, sluc, sPreklady, textPole, zmeny } from "@/lib/obsah/sloz";
import type { FotkaObsahu, Obsah } from "@/lib/obsah/typy";
import { buildJsonLd, castka } from "@/lib/seo";

const ZAKLAD = "https://x.supabase.co/storage/v1/object/public/web-fotky";
const NOVA = `${"a".repeat(32)}.jpg`;
const JINA = `${"b".repeat(32)}.jpg`;
const galerie = POLE.get("GALLERY.slides") as PoleFotek;
const fotka = (src: string, cs = "", en = ""): FotkaObsahu => ({ src, alt: { cs: "", en: "" }, caption: { cs, en } });
const t2 = (cs: string, en = "en") => ({ cs, en });

/** Celý web, jak ho formulář načte — všechna pole s výchozími hodnotami. */
const vsePuvodni = () =>
  Object.fromEntries(
    [...POLE.values()].map((p) => [p.klic, p.typ === "text" ? textPole({}, p) : p.typ === "fotky" ? fotkyPole({}, p) : hodinyPole({})])
  );

describe("co jde upravit", () => {
  it("každá cesta ve slovníku existuje a výchozí podoba projde vlastní kontrolou", () => {
    // Kdyby výchozí text neprošel (třeba byl delší než limit), nešla by
    // uložit ani oprava čárky v něm. Čištění ho navíc nesmí změnit.
    expect(over(vsePuvodni())).toEqual({ obsah: {}, chyby: {} });
  });

  it("každá část stránky má jiné id a aspoň jedno pole", () => {
    expect(new Set(SEKCE.map((s) => s.id)).size).toBe(SEKCE.length);
    expect(SEKCE.every((s) => s.pole.length > 0)).toBe(true);
    expect(POLE.size).toBe(SEKCE.flatMap((s) => s.pole).length);
  });

  it("v adminu jdou upravit všechny dotazy kromě odpovědi na otevírací dobu", () => {
    const chybi = getDictionary("cs").FAQ.flatMap((f, i) => (POLE.has(`FAQ.${i}.a`) ? [] : [f.a]));
    expect(chybi).toEqual([hodinyVeta(HODINY, "cs")]);
  });
});

describe("složení webu", () => {
  it("bez úprav je web přesně podle kódu", () => {
    expect(slozSlovnik("cs", {}, ZAKLAD)).toEqual(getDictionary("cs"));
    expect(slozSlovnik("en", {}, ZAKLAD)).toEqual(getDictionary("en"));
  });

  it("úprava změní jen své místo a slovník v kódu nechá být", () => {
    const t = slozSlovnik("cs", { "SIGNATURE.cards.1.priceFrom": t2("690 Kč", "690 CZK") }, ZAKLAD);
    expect(t.SIGNATURE.cards.map((c) => c.priceFrom)).toEqual(["200 Kč", "690 Kč", "Dle domluvy"]);
    expect(getDictionary("cs").SIGNATURE.cards[1].priceFrom).toBe("590 Kč");
  });

  it("odstavce se rozdělí, jediná fotka není seznam", () => {
    const t = slozSlovnik("en", { "ABOUT.body": t2("a\n\nb", "x\n\ny\n\nz"), "ABOUT.image": [{ src: NOVA, alt: t2("Česky", "") }] }, ZAKLAD);
    expect(t.ABOUT.body).toEqual(["x", "y", "z"]);
    expect(t.ABOUT.image).toMatchObject({ src: `${ZAKLAD}/${NOVA}`, alt: "Česky" });
  });

  it("fotka: popisek v jazyce stránky, výřez a barva pod ní", () => {
    const obsah: Obsah = { "GALLERY.slides": [{ ...fotka(NOVA, "Věnec", "Wreath"), pozice: [20, 80] }, fotka("/images/gallery/g-2.jpg", "Trávy")] };
    const [a, b] = slozSlovnik("en", obsah, ZAKLAD).GALLERY.slides;
    expect(a).toMatchObject({ caption: "Wreath", alt: "Wreath", pozice: "20% 80%" });
    expect(a.tone).toMatch(/^var\(--/);
    expect(b).toMatchObject({ src: "/images/gallery/g-2.jpg", caption: "Trávy", tone: "var(--mustard)" });
  });

  it("otevírací doba se propíše do proužku, dotazů i kontaktu", () => {
    const h: Hodiny = { ...HODINY, so: ["09:00", "12:30"] };
    const t = slozSlovnik("cs", { "CONTACT.hours": h }, ZAKLAD);
    expect(t.CONTACT.hours).toEqual(h);
    expect(t.INFOBAR[0].value).toBe("Po–Pá 8–18, So 9–12:30");
    expect(t.FAQ[1].a).toContain("sobota 9:00 – 12:30");
  });

  it("zavřeno celý týden nevypíše „Otevřeno: zavřeno\"", () => {
    const zavreno = Object.fromEntries(Object.keys(HODINY).map((d) => [d, null])) as Hodiny;
    expect(slozSlovnik("cs", { "CONTACT.hours": zavreno }, ZAKLAD).INFOBAR[0]).toMatchObject({ label: "Otevírací doba", value: "zavřeno" });
    expect(slozSlovnik("en", { "CONTACT.hours": zavreno }, ZAKLAD).INFOBAR[0]).toMatchObject({ label: "Opening hours", value: "closed" });
  });
});

describe("kontrola před zveřejněním", () => {
  const chyba = (klic: string, hodnota: unknown) => over({ [klic]: hodnota }).chyby[klic];

  it("text očistí: mezery, zalomení, řídicí znaky", () => {
    const { obsah } = over({ "HERO.lede": t2("  Ahoj \r\n\r\n světe\u0000  x ", " a  b ") });
    expect(obsah["HERO.lede"]).toEqual({ cs: "Ahoj světe x", en: "a b" });
    expect(over({ "ABOUT.body": t2("a\r\nb\r\n \r\n\r\nc", "x") }).obsah["ABOUT.body"]).toMatchObject({ cs: "a b\n\nc" });
  });

  it("prázdný a moc dlouhý text odmítne", () => {
    expect(chyba("ABOUT.title", t2("   "))).toMatch(/prázdný/);
    expect(chyba("ABOUT.title", t2("x".repeat(81)))).toMatch(/o 1 znak\./);
    expect(chyba("ABOUT.title", t2("x".repeat(83)))).toMatch(/o 3 znaky\./);
    expect(chyba("ABOUT.title", t2("x", "y".repeat(120)))).toMatch(/^Anglický/);
    expect(chyba("ABOUT.title", "jen řetězec")).toBeTruthy();
  });

  it("chybějící angličtina vezme tu z kódu a označí ji za starou", () => {
    expect(over({ "ABOUT.title": { cs: "Nový" } }).obsah["ABOUT.title"]).toEqual({ cs: "Nový", en: "I wanted to do it differently.", stare: true });
    // Česky zpátky na znění z kódu, ale angličtina je pořád po minulé úpravě.
    const cena = { cs: "590 Kč", en: "690 CZK", stare: true };
    expect(over({ "SIGNATURE.cards.1.priceFrom": cena }).obsah["SIGNATURE.cards.1.priceFrom"]).toEqual(cena);
  });

  it("fotky: počet, opakování a cizí adresy", () => {
    expect(chyba("GALLERY.slides", [fotka(NOVA)])).toMatch(/aspoň 6/);
    expect(chyba("GALLERY.slides", [fotka(NOVA), fotka(NOVA), fotka(JINA)])).toMatch(/dvakrát/);
    expect(chyba("GALLERY.slides", [fotka(NOVA), fotka(JINA, "x".repeat(121))])).toMatch(/u 2\. fotky/);
    for (const src of ["https://zly.web/x.jpg", "../x.jpg", "/images/neni.jpg", `${"a".repeat(32)}.svg`, "x');background:url('", ""]) {
      expect(chyba("ABOUT.image", [{ src, alt: t2("a") }])).toMatch(/neexistuje/);
    }
    expect(chyba("ABOUT.image", [fotka(NOVA), fotka(JINA)])).toMatch(/nejvýš 1/);
  });

  it("výřez mimo fotku a výřez uprostřed zahodí", () => {
    const pozice = (p: unknown) => (over({ "ABOUT.image": [{ ...fotka(NOVA), pozice: p }] }).obsah["ABOUT.image"] as FotkaObsahu[])[0].pozice;
    expect(pozice([10.4, 99.6])).toEqual([10, 100]);
    for (const p of [[50, 50], [-1, 20], [1, 101], ["x", 1], [1], "url()", null]) expect(pozice(p)).toBeUndefined();
  });

  it("smazaný český popisek smaže i anglický", () => {
    const f = { ...fotka(NOVA), alt: { cs: "", en: "Old" } };
    expect((over({ "ABOUT.image": [f] }).obsah["ABOUT.image"] as FotkaObsahu[])[0].alt).toEqual({ cs: "", en: "" });
  });

  it("otevírací doba: od musí být dřív než do a každý den musí být vyplněný", () => {
    expect(chyba("CONTACT.hours", { ...HODINY, po: ["18:00", "08:00"] })).toMatch(/později/);
    expect(chyba("CONTACT.hours", { ...HODINY, po: ["", "08:00"] })).toMatch(/vyplňte/);
    expect(chyba("CONTACT.hours", { ...HODINY, po: ["25:00", "26:00"] })).toMatch(/vyplňte/);
    expect(chyba("CONTACT.hours", { po: null })).toMatch(/vyplňte/);
  });

  it("neznámá pole potichu vynechá a vadné pole nestáhne ostatní", () => {
    const raw = JSON.parse('{"UI.menuOpen":{"cs":"a","en":"b"},"__proto__":{"cs":"a","en":"b"},"ABOUT.title":{"cs":""},"VISIT.title":{"cs":"Přijďte","en":"Come"}}');
    const v = over(raw);
    expect(v.obsah).toEqual({ "VISIT.title": { cs: "Přijďte", en: "Come" } });
    expect(Object.keys(v.chyby)).toEqual(["ABOUT.title"]);
    for (const nesmysl of [null, undefined, [], "x", 1]) expect(over(nesmysl)).toEqual({ obsah: {}, chyby: {} });
  });
});

describe("rozepsané změny", () => {
  it("návrat k původnímu znění úpravu smaže", () => {
    const pole = POLE.get("ABOUT.title") as PoleTextu;
    const upraveno = sHodnotou({}, pole, t2("Jinak"));
    expect(zmeny({}, upraveno)).toEqual(["ABOUT.title"]);
    expect(sHodnotou(upraveno, pole, textPole({}, pole))).toEqual({});
  });

  it("sloučí moje změny s cizími; smazaná úprava zůstane smazaná", () => {
    const [a, b, c, d] = ["ABOUT.title", "VISIT.title", "GALLERY.title", "PROSTOR.title"];
    const zaklad: Obsah = { [a]: t2("1"), [b]: t2("1"), [c]: t2("1") };
    const moje: Obsah = { [a]: t2("moje"), [b]: t2("1") };
    const cizi: Obsah = { [a]: t2("cizí"), [b]: t2("cizí"), [c]: t2("1"), [d]: t2("cizí") };
    expect(sluc(zaklad, moje, cizi)).toEqual({ [a]: t2("moje"), [b]: t2("cizí"), [d]: t2("cizí") });
    expect(kolize(zaklad, moje, cizi)).toEqual([a]);
  });

  it("otevírací dobu slučuje po dnech", () => {
    const moje = { "CONTACT.hours": { ...HODINY, so: ["09:00", "12:00"] } } as Obsah;
    const cizi = { "CONTACT.hours": { ...HODINY, po: ["10:00", "16:00"] } } as Obsah;
    expect(sluc({}, moje, cizi)["CONTACT.hours"]).toEqual({ ...HODINY, po: ["10:00", "16:00"], so: ["09:00", "12:00"] });
    expect(kolize({}, moje, cizi)).toEqual([]);
    expect(kolize({}, moje, { "CONTACT.hours": { ...HODINY, so: ["10:00", "12:00"] } } as Obsah)).toEqual(["CONTACT.hours"]);
  });

  it("fotky slučuje po jedné: přidané z obou stran, odebrané i upravené", () => {
    const src = (o: Obsah) => fotkyPole(o, galerie).map((f) => f.src.replace(/^\/images\/gallery\/|\.jpg$/g, "").slice(0, 4));
    const puvodni = fotkyPole({}, galerie);
    const moje: Obsah = { "GALLERY.slides": [fotka(NOVA), ...puvodni.filter((f) => !f.src.endsWith("g-3.jpg"))] };
    const cizi: Obsah = {
      "GALLERY.slides": [fotka(JINA), ...puvodni.filter((f) => !f.src.endsWith("g-5.jpg")).map((f) => (f.src.endsWith("g-1.jpg") ? { ...f, caption: t2("Cizí") } : f))],
    };
    const spolu = sluc({}, moje, cizi);
    expect(src(spolu).slice(0, 6)).toEqual(["aaaa", "bbbb", "g-1", "g-2", "g-4", "g-6"]);
    expect(fotkyPole(spolu, galerie)[2].caption?.cs).toBe("Cizí");
    expect(kolize({}, moje, cizi)).toEqual([]);
    // Moje přeskládání platí, cizí nová fotka jde dopředu.
    const obracene: Obsah = { "GALLERY.slides": [...puvodni].reverse() };
    expect(src(sluc({}, obracene, cizi)).slice(0, 3)).toEqual(["bbbb", "g-16", "g-15"]);
  });

  it("moje pořadí fotek se slučováním nerozhází a úprava přežije cizí odebrání", () => {
    const puvodni = fotkyPole({}, galerie);
    const moje: Obsah = { "GALLERY.slides": [...puvodni.slice(0, 3), fotka(NOVA), ...puvodni.slice(3)] };
    expect(sluc({}, moje, { "VISIT.title": t2("cizí") })["GALLERY.slides"]).toEqual(moje["GALLERY.slides"]);
    // Cizí fotka přibyla na začátku, moje zůstane za svou sousedkou.
    const cizi: Obsah = { "GALLERY.slides": [fotka(JINA), ...puvodni] };
    expect(fotkyPole(sluc({}, moje, cizi), galerie).findIndex((f) => f.src === NOVA)).toBe(4);
    const upravena: Obsah = { "GALLERY.slides": puvodni.map((f, i) => (i === 2 ? { ...f, caption: t2("Moje") } : f)) };
    const bezNi: Obsah = { "GALLERY.slides": puvodni.filter((_, i) => i !== 2) };
    expect(fotkyPole(sluc({}, upravena, bezNi), galerie)[2].caption?.cs).toBe("Moje");
  });

  it("jediná fotka se neslučuje, platí moje", () => {
    const jedna = (s: string): Obsah => ({ "ABOUT.image": [{ src: s, alt: t2("a") }] });
    expect(sluc({}, jedna(NOVA), jedna(JINA))).toEqual(jedna(NOVA));
  });

  it("názvy částí jsou v pořadí na webu a bez opakování", () => {
    expect(nazvySekci(["ABOUT.title", "GALLERY.title", "GALLERY.slides"])).toEqual(["Galerie", "Náš příběh"]);
  });
});

describe("angličtina", () => {
  it("změna češtiny označí angličtinu za starou, návrat značku zruší", () => {
    const web = t2("Původní", "Original");
    const zmena = sCestinou(web, "Nový", web);
    expect(zmena).toEqual({ cs: "Nový", en: "Original", stare: true });
    expect(sCestinou(zmena, "Původní", web)).toEqual(web);
    // Ručně opravená angličtina se kvůli překlepu v češtině nepřeloží znovu.
    expect(sCestinou({ cs: "Původníx", en: "By hand", stare: true }, "Původní", web)).toEqual({ cs: "Původní", en: "By hand" });
    expect(sCestinou({ cs: "", en: "" }, "Věnec", undefined)).toEqual({ cs: "Věnec", en: "", stare: true });
    expect(sCestinou({ cs: "V", en: "", stare: true }, "", undefined)).toEqual({ cs: "", en: "" });
  });

  it("překlad doplní texty i popisky, ale ne to, co se mezitím změnilo", () => {
    const obsah: Obsah = {
      "ABOUT.title": { ...t2("Nový", "Old"), stare: true },
      "VISIT.title": { ...t2("Přijďte", "Old"), stare: true },
      "FOOTER.blurb": t2("Beze změny"),
      "GALLERY.slides": [{ ...fotka(NOVA), caption: { cs: "Věnec", en: "", stare: true } }, fotka(JINA), fotka("/images/gallery/g-1.jpg")],
    };
    const zadane = kPrekladu(obsah);
    expect(zadane.map((z) => z.cs)).toEqual(["Nový", "Přijďte", "Věnec"]);
    const mezitim = { ...obsah, "VISIT.title": { ...t2("Přijďte zas", "Old"), stare: true as const } };
    const hotovo = sPreklady(mezitim, zadane, zadane.map((z) => ({ id: z.id, en: `EN ${z.cs}` })));
    expect(hotovo["ABOUT.title"]).toEqual(t2("Nový", "EN Nový"));
    expect(hotovo["VISIT.title"]).toEqual(mezitim["VISIT.title"]);
    expect((hotovo["GALLERY.slides"] as FotkaObsahu[])[0].caption).toEqual(t2("Věnec", "EN Věnec"));
    expect(kPrekladu(hotovo).map((z) => z.cs)).toEqual(["Přijďte zas"]);
  });

  it("překlad, který se nevejde, nezablokuje zveřejnění", () => {
    const obsah: Obsah = { "HERO.ctaPrimary.label": { ...t2("Objednat", "Order"), stare: true } };
    const hotovo = sPreklady(obsah, kPrekladu(obsah), [{ id: "HERO.ctaPrimary.label", en: "x".repeat(60) }]);
    expect(hotovo).toEqual(obsah);
    expect(over(hotovo).chyby).toEqual({});
  });
});

describe("data pro Google", () => {
  it("cena z textu, ať ji floristka napíše jakkoli", () => {
    expect(["200 Kč", "od 150 Kč", "od 1 490 Kč", "1\u00a0490 Kč", "from 590 CZK", "Dle domluvy"].map(castka)).toEqual([200, 150, 1490, 1490, 590, null]);
  });

  it("dotazy, ceny, otevírací doba a fotky odpovídají stránce", () => {
    const t = slozSlovnik("cs", { "SIGNATURE.cards.0.priceFrom": t2("od 150 Kč"), "PROSTOR.images": [fotka(NOVA), ...fotkyPole({}, POLE.get("PROSTOR.images") as PoleFotek)] }, ZAKLAD);
    const [kram, , stranka, dotazy] = buildJsonLd(t, "cs", "2026-12-16T10:00:00Z")["@graph"] as Record<string, any>[];
    expect(kram.priceRange).toBe("od 150 Kč");
    expect(kram.image[1]).toBe(`${ZAKLAD}/${NOVA}`);
    expect(kram.image[2]).toBe("https://www.kvetinynadmuseem.cz/images/gallery/g-1.jpg");
    expect(kram.openingHoursSpecification).toEqual([{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" }]);
    expect(stranka).toMatchObject({ url: "https://www.kvetinynadmuseem.cz/", dateModified: "2026-12-16T10:00:00Z" });
    expect(dotazy.mainEntity).toHaveLength(t.FAQ.length);
  });
});

describe("zápis otevírací doby", () => {
  it("výchozí doba vypadá na webu stejně jako dřív", () => {
    expect(hodinyRadky(HODINY, "cs")).toEqual([{ dny: "Po–Pá", cas: "8:00 – 18:00" }, { dny: "So–Ne", cas: "zavřeno" }]);
    expect(hodinyRadkyCele(HODINY, "cs").map((r) => r.dny)).toEqual(["Pondělí – pátek", "Sobota a neděle"]);
    expect(hodinyKratce(HODINY, "en")).toBe("Mon–Fri 8–18");
  });

  it("různé dny, jediný den a úplně zavřeno", () => {
    const h: Hodiny = { ...HODINY, st: null, so: ["10:00", "14:00"] };
    expect(hodinyKratce(h, "cs")).toBe("Po–Út 8–18, Čt–Pá 8–18, So 10–14");
    const zavreno = Object.fromEntries(Object.keys(HODINY).map((d) => [d, null])) as Hodiny;
    expect(hodinyKratce(zavreno, "cs")).toBe("zavřeno");
    expect(hodinyRadky(zavreno, "cs")).toEqual([{ dny: "Po–Ne", cas: "zavřeno" }]);
  });

  it("otevřeno se počítá podle pražského času a zadané doby", () => {
    const sobota10 = new Date("2026-12-19T09:30:00Z"); // 10:30 v Praze
    expect(isShopOpen(sobota10)).toBe(false);
    expect(isShopOpen(sobota10, { ...HODINY, so: ["10:00", "14:00"] })).toBe(true);
    expect(isShopOpen(new Date("2026-07-13T06:00:00Z"))).toBe(true); // pondělí 8:00
    expect(isShopOpen(new Date("2026-07-13T16:00:00Z"))).toBe(false); // pondělí 18:00
  });
});

it("galerie se bez úprav načte do formuláře i s popisky v obou jazycích", () => {
  expect(fotkyPole({}, galerie)[0]).toMatchObject({ src: "/images/gallery/g-1.jpg", caption: { cs: "Bohatá vazba", en: "Lush arrangement" } });
});

describe("připojení k databázi", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("prázdné řádky a lomítko za adresou nevadí", () => {
    vi.stubEnv("SUPABASE_URL", " https://x.supabase.co/\n\n");
    vi.stubEnv("SUPABASE_SECRET_KEY", "klic\n");
    expect(config()).toEqual({ url: "https://x.supabase.co", key: "klic" });
  });

  it("prázdná hodnota znamená, že databáze není nastavená", () => {
    vi.stubEnv("SUPABASE_URL", "\n");
    vi.stubEnv("SUPABASE_SECRET_KEY", "klic");
    expect(config()).toBeNull();
  });
});
