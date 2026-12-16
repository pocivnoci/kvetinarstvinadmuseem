import { hodinyRadkyCele } from "@/lib/hours";
import type { Dictionary, Locale } from "@/lib/i18n";
import { nactiSlovnik } from "@/lib/obsah/verejny";
import { WOLT_URL } from "@/data/odkazy";
import { SITE } from "@/lib/site";

/**
 * /llms.txt — krámek popsaný prostým textem pro ChatGPT, Perplexity, Claude
 * a spol. Skládá se ze stejných textů jako web, takže po úpravě v adminu
 * nezůstane stará cena ani otevírací doba.
 */

export const revalidate = 600;

const POPISKY = {
  cs: {
    info: "Základní informace",
    nazev: "Název",
    typ: "Typ",
    typHodnota: "Rodinné květinářství",
    adresa: "Adresa",
    zeme: "Česko",
    zastavka: "Nejbližší zastávka",
    telefon: "Telefon",
    doba: "Otevírací doba",
    rozvoz: "Doručení",
    online: "Objednávka online s doručením",
    web: "Web",
    nabidka: "Co nabízíme",
    ceny: "Ceny",
    od: "od",
    dotazy: "Časté dotazy",
    pribeh: "O krámku",
  },
  en: {
    info: "Key facts",
    nazev: "Name",
    typ: "Type",
    typHodnota: "Family-run flower shop (florist)",
    adresa: "Address",
    zeme: "Czechia",
    zastavka: "Nearest stop",
    telefon: "Phone",
    doba: "Opening hours",
    rozvoz: "Delivery",
    online: "Order online with delivery",
    web: "Website",
    nabidka: "What we offer",
    ceny: "Prices",
    od: "from",
    dotazy: "FAQ",
    pribeh: "About the shop",
  },
} satisfies Record<Locale, Record<string, string>>;

function popis(t: Dictionary, locale: Locale): string {
  const p = POPISKY[locale];
  const doba = hodinyRadkyCele(t.CONTACT.hours, locale).map((r) => `${r.dny} ${r.cas}`).join(", ");
  const cena = (c: string) => (/^\d/.test(c) ? `${p.od} ${c}` : c);
  return `# ${t.SHOP.name}${locale === "en" ? " (English)" : ""}

> ${t.SEO.description}

${t.BRAND_STRIP.body}

## ${p.info}

- **${p.nazev}:** ${t.SHOP.name}
- **${p.typ}:** ${p.typHodnota}
- **${p.adresa}:** ${t.CONTACT.address}, ${t.CONTACT.postal} ${t.CONTACT.city}, ${p.zeme}
- **${p.zastavka}:** ${t.CONTACT.nearestStop}
- **${p.doba}:** ${doba}
- **${p.telefon}:** ${t.CONTACT.phone}
- **E-mail:** ${t.CONTACT.email}
- **${p.rozvoz}:** ${t.INFOBAR[3].value}
- **${p.online}:** ${WOLT_URL}
- **Instagram:** ${t.CONTACT.instagramUrl}
- **${p.web}:** ${SITE.url}${locale === "en" ? "/en" : "/"}

## ${p.nabidka}

${t.SERVICES.map((s) => `- ${s}`).join("\n")}

## ${p.ceny}

${t.SIGNATURE.cards.map((c) => `- **${c.title}** (${cena(c.priceFrom)}): ${c.body}`).join("\n")}

## ${p.dotazy}

${t.FAQ.map((f) => `**${f.q}** ${f.a}`).join("\n\n")}

## ${p.pribeh}

${t.ABOUT.body.join("\n\n")}
`;
}

export async function GET() {
  const [cs, en] = await Promise.all([nactiSlovnik("cs"), nactiSlovnik("en")]);
  return new Response(`${popis(cs, "cs")}\n---\n\n${popis(en, "en")}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
