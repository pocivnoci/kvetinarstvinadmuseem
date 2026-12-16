import { DNY, type Den } from "./hours";
import { WOLT_URL } from "@/data/odkazy";
import { SITE } from "./site";
import type { Dictionary } from "./i18n/cs";

const DNY_SCHEMA: Record<Den, string> = {
  po: "Monday",
  ut: "Tuesday",
  st: "Wednesday",
  ct: "Thursday",
  pa: "Friday",
  so: "Saturday",
  ne: "Sunday",
};

/** Otevřené dny pohromadě podle stejné doby. */
function otevreno(hodiny: Dictionary["CONTACT"]["hours"]) {
  const podleCasu = new Map<string, Den[]>();
  for (const den of DNY) {
    const cas = hodiny[den]?.join("|");
    if (cas) podleCasu.set(cas, [...(podleCasu.get(cas) ?? []), den]);
  }
  return [...podleCasu].map(([cas, dny]) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: dny.map((d) => DNY_SCHEMA[d]),
    opens: cas.split("|")[0],
    closes: cas.split("|")[1],
  }));
}

/** Částka z textu ceny: „200 Kč", „od 1 490 Kč", „from 150 CZK". null = bez částky. */
export function castka(cena: string): number | null {
  const cislo = cena.replace(/(\d)[\s.,](?=\d{3}(?!\d))/g, "$1").match(/\d+/)?.[0];
  return cislo ? Number(cislo) : null;
}

/** Nejnižší částka z karet nabídky. null = na stránce žádná není. */
function nejnizsiCena(t: Dictionary): number | null {
  const ceny = t.SIGNATURE.cards.flatMap((c) => castka(c.priceFrom) ?? []);
  return ceny.length ? Math.min(...ceny) : null;
}

/** Nahrané fotky už celou adresu mají, ty z kódu ne. */
const celaAdresa = (src: string) => (src.startsWith("/") ? `${SITE.url}${src}` : src);

/**
 * Strukturovaná data (schema.org) — primárně pro vyhledávače a AI engines
 * (ChatGPT, Perplexity, Google AI Overviews, Claude…). Lokalizovaná podle
 * jazyka stránky; fakta (adresa, telefon, GPS) drží v SITE.
 */
export function buildJsonLd(t: Dictionary, locale: string, zmeneno: string | null) {
  const isCs = locale !== "en";
  const adresa = isCs ? `${SITE.url}/` : `${SITE.url}/en`;
  const cena = nejnizsiCena(t);

  const florist = {
    "@type": "Florist",
    "@id": `${SITE.url}/#florist`,
    name: t.SHOP.name,
    description: t.SEO.description,
    url: SITE.url,
    image: [SITE.ogImage, t.PROSTOR.images[0].src, t.GALLERY.slides[0].src].map(celaAdresa),
    logo: `${SITE.url}/logo.svg`,
    telephone: SITE.phone.replace(/\s/g, ""),
    email: SITE.email,
    ...(cena ? { priceRange: isCs ? `od ${cena} Kč` : `from ${cena} CZK` } : {}),
    currenciesAccepted: "CZK",
    paymentAccepted: isCs ? "Hotovost, platební karta" : "Cash, credit card",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Vinohradská 6",
      addressLocality: isCs ? "Praha" : "Prague",
      addressRegion: isCs ? "Praha" : "Prague",
      postalCode: "120 00",
      addressCountry: "CZ",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`,
    areaServed: [
      { "@type": "City", name: isCs ? "Praha" : "Prague" },
      { "@type": "Place", name: isCs ? "Praha 2 — Vinohrady" : "Prague 2 — Vinohrady" },
      { "@type": "Place", name: isCs ? "Václavské náměstí, Praha" : "Wenceslas Square, Prague" },
      { "@type": "Place", name: isCs ? "Nové Město, Praha" : "Nové Město, Prague" },
      { "@type": "Place", name: isCs ? "Národní muzeum, Praha" : "National Museum, Prague" },
    ],
    knowsAbout: t.SERVICES,
    knowsLanguage: ["cs", "en"],
    openingHoursSpecification: otevreno(t.CONTACT.hours),
    sameAs: [SITE.instagramUrl, WOLT_URL],
    makesOffer: [
      // Karty z nabídky i s cenou, jak jsou na stránce.
      ...t.SIGNATURE.cards.map((c) => {
        const od = castka(c.priceFrom);
        return {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: c.title, description: c.body },
          ...(od ? { priceSpecification: { "@type": "PriceSpecification", minPrice: od, priceCurrency: "CZK" } } : {}),
        };
      }),
      ...t.SERVICES.map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name },
      })),
    ],
    slogan: t.SHOP.tagline,
  };

  const faqPage = {
    "@type": "FAQPage",
    "@id": `${adresa}#faq`,
    inLanguage: isCs ? "cs-CZ" : "en",
    mainEntity: t.FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const website = {
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: SITE.url,
    name: t.SHOP.name,
    inLanguage: isCs ? "cs-CZ" : "en",
    publisher: { "@id": `${SITE.url}/#florist` },
  };

  const stranka = {
    "@type": "WebPage",
    "@id": `${adresa}#webpage`,
    url: adresa,
    name: t.SEO.title,
    description: t.SEO.description,
    inLanguage: isCs ? "cs-CZ" : "en",
    isPartOf: { "@id": `${SITE.url}/#website` },
    about: { "@id": `${SITE.url}/#florist` },
    primaryImageOfPage: celaAdresa(SITE.ogImage),
    ...(zmeneno ? { dateModified: zmeneno } : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [florist, website, stranka, faqPage],
  };
}
