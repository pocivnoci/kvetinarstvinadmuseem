/**
 * Co jde na webu upravit v adminu, v pořadí, v jakém to na stránce je.
 *
 * Tahle tabulka řídí formulář i kontrolu na serveru: co v ní není, admin
 * nenabídne a server neuloží. Nový text na webu = přidat ho do cs.ts a en.ts
 * a sem řádek s jeho cestou.
 *
 * POZOR: cesta je klíč v databázi. Číslo v ní (FAQ.3.a) je pořadí v poli,
 * takže nové položky do polí v cs.ts a en.ts přidávejte na konec — jinak by
 * se uložené úpravy přesunuly k jiné položce.
 */

export type PoleTextu = {
  typ: "text";
  klic: string;
  popis: string;
  /** Kolik znaků se vejde. */
  max: number;
  /** Víc řádků v editoru. „odstavce" = prázdný řádek dělí odstavce. */
  radky?: "vic" | "odstavce";
  napoveda?: string;
  /** Nadpis, pod kterým jsou pole pohromadě (karta 1, karta 2…). */
  skupina?: string;
};

export type PoleFotek = {
  typ: "fotky";
  klic: string;
  popis: string;
  min: number;
  max: number;
  /** Poměr stran v přehledu fotek v adminu. */
  pomer: string;
  /**
   * Jak ji ořízne web, podle pořadí. Změřeno na stránce (375 a 1280 px);
   * když se změní rozvržení, změřit znovu. Bez hodnoty platí `pomer`.
   */
  vyrez?: (poradi: number) => { mobil: string; pocitac: string };
  napoveda?: string;
  /** Popisek, který je na fotce vidět. Kam se ukládá: caption, nebo alt. */
  popisek?: "caption" | "alt";
  /** Ptát se i na popis, který na webu vidět není (Google, čtečky). */
  popisObrazku?: boolean;
};

export type PoleHodin = { typ: "hodiny"; klic: "CONTACT.hours"; popis: string };

export type Pole = PoleTextu | PoleFotek | PoleHodin;

export type Sekce = {
  id: string;
  nazev: string;
  popis: string;
  /** id prvku na stránce, kam se posune náhled. */
  kotva: string;
  pole: Pole[];
};

type Volby = Partial<Omit<PoleTextu, "typ" | "klic" | "popis" | "max">>;
const text = (klic: string, popis: string, max: number, volby: Volby = {}): PoleTextu => ({ typ: "text", klic, popis, max, ...volby });

/** Malý text, nadpis a odstavec — tak začíná skoro každá část stránky. */
const hlava = (cesta: string): PoleTextu[] => [
  text(`${cesta}.eyebrow`, "Malý text nad nadpisem", 60),
  text(`${cesta}.title`, "Nadpis", 80),
  text(`${cesta}.body`, "Text", 600, { radky: "vic" }),
];

const vyrezProstoru = (i: number) => {
  if (i === 0) return { mobil: "4 / 3", pocitac: "5 / 4" };
  return i < 3 ? { mobil: "4 / 3", pocitac: "15 / 8" } : { mobil: "3 / 4", pocitac: "4 / 3" };
};

export const SEKCE: Sekce[] = [
  {
    id: "uvod",
    nazev: "Úvod",
    popis: "První obrazovka s názvem krámku a běžícími fotkami.",
    kotva: "uvod",
    pole: [
      { typ: "fotky", klic: "HERO.slides", popis: "Běžící fotky na pozadí", min: 3, max: 16, pomer: "4 / 5", vyrez: () => ({ mobil: "1 / 4", pocitac: "4 / 7" }), napoveda: "Nejlíp vypadají fotky na výšku. Na mobilu je z každé vidět jen úzký pruh." },
      text("HERO.eyebrow", "Malý text nad názvem", 60),
      text("HERO.lede", "Text pod názvem", 400, { radky: "vic" }),
      text("HERO.ctaPrimary.label", "Světlé tlačítko", 30, { napoveda: "Vede na kytice." }),
      text("HERO.ctaGhost.label", "Druhé tlačítko", 30, { napoveda: "Vede na kontakt." }),
    ],
  },
  {
    id: "oteviraci-doba",
    nazev: "Otevírací doba",
    popis: "Změní se najednou všude: v kontaktu, v proužku pod úvodem, na stránce s odkazy i v datech pro Google.",
    kotva: "kontakt",
    pole: [{ typ: "hodiny", klic: "CONTACT.hours", popis: "Otevírací doba" }],
  },
  {
    id: "prouzek",
    nazev: "Zelený proužek",
    popis: "Úzký pruh s informacemi hned pod úvodem.",
    kotva: "prouzek",
    pole: [
      text("INFOBAR.1.value", "Kde", 50),
      text("INFOBAR.2.value", "Blízko", 50),
      text("INFOBAR.3.value", "Doručení", 50),
    ],
  },
  {
    id: "co-najdete",
    nazev: "Co u nás najdete",
    popis: "Krátké představení krámku na krémovém pozadí.",
    kotva: "co-najdete",
    pole: [
      text("BRAND_STRIP.eyebrow", "Malý text", 60),
      text("BRAND_STRIP.body", "Text", 600, { radky: "vic" }),
    ],
  },
  {
    id: "pruh",
    nazev: "Pruh s velkou fotkou",
    popis: "Fotka přes celou šířku s nadpisem.",
    kotva: "pruh",
    pole: [
      { typ: "fotky", klic: "WALLPAPER.image", popis: "Fotka na pozadí", min: 1, max: 1, pomer: "4 / 3", vyrez: () => ({ mobil: "5 / 9", pocitac: "16 / 9" }), napoveda: "Na počítači je přes celou šířku, na mobilu z ní zůstane svislý pruh. Text je vlevo, takže to hlavní nechte vpravo." },
      ...hlava("WALLPAPER"),
      text("WALLPAPER.cta.label", "Tlačítko", 30, { napoveda: "Vede na galerii." }),
    ],
  },
  {
    id: "kytice",
    nazev: "Kytice, na míru, příležitosti, dárky",
    popis: "Čtyři texty s kreslenými kyticemi, které se střídají při posouvání.",
    kotva: "kytice",
    pole: ["Kytice", "Na míru", "Příležitosti", "Dárky"].flatMap((skupina, i) => [
      text(`SEASONS.${i}.eyebrow`, "Malý text nad nadpisem", 60, { skupina }),
      text(`SEASONS.${i}.title`, "Nadpis", 40, { skupina }),
      text(`SEASONS.${i}.body`, "Text", 260, { radky: "vic", skupina }),
    ]),
  },
  {
    id: "nabidka",
    nazev: "Nabídka a ceny",
    popis: "Tři karty s cenou.",
    kotva: "nabidka",
    pole: [
      ...hlava("SIGNATURE"),
      ...[0, 1, 2].flatMap((i) => {
        const skupina = `${i + 1}. karta`;
        return [
          text(`SIGNATURE.cards.${i}.title`, "Název", 40, { skupina }),
          text(`SIGNATURE.cards.${i}.subtitle`, "Podtitul", 60, { skupina }),
          text(`SIGNATURE.cards.${i}.body`, "Text", 300, { radky: "vic", skupina }),
          text(`SIGNATURE.cards.${i}.priceFrom`, "Cena", 25, {
            skupina,
            napoveda: "Když začíná číslem, web před ni sám napíše „Od“. Částka z textů se sama nepřepíše, projděte i Úvod a Google.",
          }),
        ];
      }),
    ],
  },
  {
    id: "vazane-kytice",
    nazev: "Vázané kytice",
    popis: "Fotky hotových kytic, krátký text a tři rady pod nimi.",
    kotva: "vazane-kytice",
    pole: [
      { typ: "fotky", klic: "VAZANE.images", popis: "Fotky kytic", min: 1, max: 24, pomer: "4 / 5", napoveda: "Na počítači jsou čtyři v řadě, na mobilu dvě. Nejlíp vypadají po čtyřech.", popisObrazku: true },
      ...hlava("VAZANE"),
      ...[0, 1, 2].flatMap((i) => {
        const skupina = `${i + 1}. rada`;
        return [text(`VAZANE.points.${i}.title`, "Nadpis", 50, { skupina }), text(`VAZANE.points.${i}.body`, "Text", 260, { radky: "vic", skupina })];
      }),
    ],
  },
  {
    id: "dekorace",
    nazev: "Dárky a dekorace",
    popis: "Věnce, svícny a sušené vazby.",
    kotva: "doplnky",
    pole: [
      { typ: "fotky", klic: "DEKORACE.images", popis: "Fotky", min: 1, max: 24, pomer: "4 / 5", napoveda: "Na počítači jsou čtyři v řadě, na mobilu dvě.", popisObrazku: true },
      ...hlava("DEKORACE"),
    ],
  },
  {
    id: "rostliny",
    nazev: "Pokojové rostliny",
    popis: "Rostliny v květináčích.",
    kotva: "rostliny",
    pole: [
      { typ: "fotky", klic: "ROSTLINY.images", popis: "Fotky", min: 1, max: 24, pomer: "4 / 5", napoveda: "Na počítači jsou čtyři v řadě, na mobilu dvě.", popisObrazku: true },
      ...hlava("ROSTLINY"),
    ],
  },
  {
    id: "galerie",
    nazev: "Galerie",
    popis: "Posouvací pás s kyticemi z dílny.",
    kotva: "galerie",
    pole: [
      { typ: "fotky", klic: "GALLERY.slides", popis: "Fotky", min: 6, max: 40, pomer: "3 / 4", vyrez: () => ({ mobil: "4 / 5", pocitac: "3 / 4" }), napoveda: "První fotky vidí každý, k posledním už málokdo dojede.", popisek: "caption", popisObrazku: true },
      ...hlava("GALLERY"),
    ],
  },
  {
    id: "prostor",
    nazev: "Fotky krámku",
    popis: "Jak to u vás vypadá. První fotka je největší.",
    kotva: "prostor",
    pole: [
      { typ: "fotky", klic: "PROSTOR.images", popis: "Fotky", min: 3, max: 19, pomer: "4 / 3", vyrez: vyrezProstoru, napoveda: "První je velká vlevo, dvě další vedle ní, ostatní menší pod nimi. Většina je na šířku.", popisek: "alt" },
      ...hlava("PROSTOR"),
    ],
  },
  {
    id: "o-nas",
    nazev: "Náš příběh",
    popis: "Fotka a vyprávění o krámku.",
    kotva: "o-nas",
    pole: [
      { typ: "fotky", klic: "ABOUT.image", popis: "Fotka", min: 1, max: 1, pomer: "4 / 5", popisObrazku: true },
      text("ABOUT.eyebrow", "Malý text nad nadpisem", 60),
      text("ABOUT.title", "Nadpis", 80),
      text("ABOUT.body", "Text", 3000, { radky: "odstavce", napoveda: "Nový odstavec uděláte prázdným řádkem." }),
      text("ABOUT.pullQuote", "Citát", 250, { radky: "vic", napoveda: "Uvozovky doplní web sám." }),
      text("ABOUT.pullQuoteBy", "Podpis pod citátem", 60),
    ],
  },
  {
    id: "recenze",
    nazev: "Recenze",
    popis: "Nadpis a text nad recenzemi. Samotné recenze jsou opsané z Googlu a tady se neupravují.",
    kotva: "recenze",
    pole: hlava("REVIEWS"),
  },
  {
    id: "dotazy",
    nazev: "Časté dotazy",
    popis: "Otázky a odpovědi na stránce. Čerpá z nich i Google a vyhledávače s umělou inteligencí, třeba ChatGPT. Odpověď na otevírací dobu se skládá sama.",
    kotva: "dotazy",
    pole: [
      text("DOTAZY.eyebrow", "Malý text nad nadpisem", 60),
      text("DOTAZY.title", "Nadpis", 80),
      // Odpověď na otevírací dobu (FAQ.1) chybí schválně: skládá se z tabulky dnů.
      ...[0, 2, 3, 4, 5, 6, 7, 8].flatMap((i, poradi) => {
        const skupina = `${poradi + 1}. dotaz`;
        return [
          text(`FAQ.${i}.q`, "Otázka", 120, { skupina }),
          text(`FAQ.${i}.a`, "Odpověď", 400, { radky: "vic", skupina, napoveda: poradi === 0 ? "Nejlíp funguje odpověď, která dává smysl i sama o sobě: kdo, kde, za kolik." : undefined }),
        ];
      }),
    ],
  },
  {
    id: "kontakt",
    nazev: "Kontakt a patička",
    popis: "Telefon, e-mail a adresa se tady změnit nedají. Když se změní, řekněte tomu, kdo web spravuje.",
    kotva: "kontakt",
    pole: [
      text("VISIT.eyebrow", "Malý text nad nadpisem", 60),
      text("VISIT.title", "Nadpis", 80),
      text("CONTACT.nearestStop", "Nejbližší zastávka", 60),
      text("FOOTER.blurb", "Text v patičce", 400, { radky: "vic" }),
    ],
  },
  {
    id: "google",
    nazev: "Google a vyhledávače",
    popis: "Na stránce tyhle texty nejsou. Ukazuje je Google ve výsledcích a čtou je vyhledávače s umělou inteligencí.",
    kotva: "uvod",
    pole: [
      text("SEO.title", "Nadpis ve výsledcích Googlu", 90, { napoveda: "Google ukáže asi 60 znaků." }),
      text("SEO.description", "Popis pod nadpisem", 320, { radky: "vic", napoveda: "Google ukáže asi 155 znaků." }),
    ],
  },
];

/** Pole podle klíče. */
export const POLE: ReadonlyMap<string, Pole> = new Map(SEKCE.flatMap((s) => s.pole.map((p) => [p.klic, p] as const)));

/** Názvy částí stránky, kterých se klíče týkají — bez opakování, v pořadí na webu. */
export function nazvySekci(klice: string[]): string[] {
  return SEKCE.filter((s) => s.pole.some((p) => klice.includes(p.klic))).map((s) => s.nazev);
}
