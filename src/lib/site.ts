/**
 * Sdílená fakta o podniku, která jsou stejná napříč jazyky.
 * Slovníky (cs/en) z nich čerpají, ať telefon/e-mail/URL nedrží na dvou místech.
 */
export const SITE = {
  // S www: adresa bez něj sem jen přesměrovává. Canonical, sitemap i data pro
  // Google musí ukazovat na stejnou adresu, na které web opravdu běží.
  url: "https://www.kvetinynadmuseem.cz",
  ogImage: "/images/og.jpg",

  phone: "+420 770 401 834",
  phoneHref: "tel:+420770401834",
  email: "info@kvetinynadmuseem.cz",
  emailHref: "mailto:info@kvetinynadmuseem.cz",

  instagram: "@kvetinynadmuseem",
  instagramUrl: "https://instagram.com/kvetinynadmuseem",

  whatsappNumber: "420770401834",

  // Podle profilu krámku v Mapách Google.
  geo: { latitude: 50.07895, longitude: 14.43315 },

  // Dotaz pro Google Maps (keyless embed + navigace) — bez API klíče a billingu.
  mapsQuery: "Květiny nad museem, Vinohradská 6, 120 00 Praha 2",
} as const;

