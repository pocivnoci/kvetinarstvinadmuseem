import { HODINY, hodinyKratce, hodinyVeta } from "../hours";
import { SITE } from "../site";
import type { Dictionary, SeasonKey } from "./cs";

const SEASONS: {
  key: SeasonKey;
  eyebrow: string;
  title: string;
  body: string;
}[] = [
  {
    key: "spring",
    eyebrow: "01 · Ready to go",
    title: "Bouquets",
    body: "Fresh bouquets tied by hand every day — ready to take with you, or made while you wait. From a small bouquet for 200 CZK to a large arrangement. For moments when you're in a hurry but want it to show.",
  },
  {
    key: "summer",
    eyebrow: "02 · Your way",
    title: "Custom",
    body: "Tell us the colour, the occasion and the budget. We'll handle the rest. A custom arrangement in thirty minutes — or ahead of time when you want to mull over the details.",
  },
  {
    key: "autumn",
    eyebrow: "03 · Big moments",
    title: "Occasions",
    body: "Weddings, funeral arrangements, gallery and restaurant openings. Consultation, design, delivery. Discreetly. On time. No last-minute improvising.",
  },
  {
    key: "winter",
    eyebrow: "04 · Little joys",
    title: "Gifts",
    body: "Vases, ceramics, dried arrangements, candles and seasonal décor. Things that outlast a bouquet, built on the same taste.",
  },
];

export const en: Dictionary = {
  locale: "en",
  htmlLang: "en",

  SHOP: {
    name: "Květiny nad museem",
    shortName: "Květiny",
    tagline: "A family flower shop a step above the National Museum.",
  },

  CONTACT: {
    address: "Vinohradská 6",
    city: "Prague 2 — Vinohrady",
    postal: "120 00",
    nearestStop: "Muzeum (metro A, C) · 2 min",
    phone: SITE.phone,
    phoneHref: SITE.phoneHref,
    email: SITE.email,
    emailHref: SITE.emailHref,
    instagram: SITE.instagram,
    instagramUrl: SITE.instagramUrl,
    hours: HODINY,
  },

  NAV_LINKS: [
    { href: "#kytice", label: "Bouquets" },
    { href: "#na-miru", label: "Custom" },
    { href: "#prilezitosti", label: "Occasions" },
    { href: "#o-nas", label: "About" },
    { href: "#kontakt", label: "Contact" },
  ],

  SEO: {
    title: "Květiny nad museem — Flower Shop in Prague, Vinohrady",
    description:
      "Family-run flower shop in Prague's Vinohrady, by the National Museum and Wenceslas Square. Bouquets from 200 CZK, custom arrangements, wedding & funeral flowers, delivery across Prague.",
    url: SITE.url,
    ogImage: SITE.ogImage,
    ogLocale: "en_US",
    keywords: [
      "flower shop Prague",
      "florist Prague",
      "florist Vinohrady",
      "flower shop Prague 2",
      "flowers near National Museum Prague",
      "flower shop Wenceslas Square",
      "florist near Wenceslas Square",
      "bouquet Prague",
      "bouquet from 200 CZK",
      "cheap flowers Prague",
      "flower delivery Prague",
      "send flowers Prague",
      "custom bouquet Prague",
      "wedding flowers Prague",
      "wedding florist Prague",
      "funeral flowers Prague",
      "funeral wreath Prague",
      "roses Prague",
      "Květiny nad museem",
    ],
  },

  HERO: {
    eyebrow: "Family flower shop · Prague — Vinohrady",
    title: "Květiny nad museem.",
    lede: "A family flower shop a step above the National Museum, minutes from Wenceslas Square. Bouquets from 200 CZK, custom arrangements, and wedding & funeral flowers — tied by hand, with care. Delivery across Prague.",
    ctaPrimary: { label: "Order flowers", href: "#kytice" },
    ctaGhost: { label: "Find us", href: "#kontakt" },
    slides: [
      { src: "/images/hero/hero-1.jpg", alt: "The Květiny nad museem shopfront with the sign above the entrance", caption: "A step above the National Museum" },
      { src: "/images/hero/hero-2.jpg", alt: "A painted dresser with an arrangement and wreaths against the tapestry", caption: "A family shop in Vinohrady" },
      { src: "/images/hero/hero-3.jpg", alt: "A painted dresser with fresh flowers in the shop", caption: "Fresh bouquets every day" },
      { src: "/images/hero/hero-4.jpg", alt: "Founder Adéla holding two boxed dried-flower arrangements", caption: "Tied by hand, with care" },
      { src: "/images/hero/hero-5.jpg", alt: "A close-up of a boxed dried arrangement with a pink ribbon", caption: "Dried arrangements & décor" },
      { src: "/images/hero/hero-6.jpg", alt: "A bouquet of roses and chrysanthemums in blue and pink tones", caption: "Custom arrangements" },
      { src: "/images/hero/hero-7.jpg", alt: "A delicate rose bouquet with a white greeting card", caption: "For every occasion" },
      { src: "/images/hero/hero-8.jpg", alt: "Painted vases with houseplants on a table", caption: "Vases, ceramics & plants" },
    ],
  },

  BRAND_STRIP: {
    eyebrow: "What you'll find",
    body: "We're a family-run flower shop in Vinohrady, just off Wenceslas Square. Bouquets, custom arrangements, gifts, dried décor and vases — from a single rose for 200 CZK to flowers for a whole celebration. Tied by hand, made to last.",
  },

  WALLPAPER: {
    eyebrow: "Family flower shop",
    title: "Flowers from a family, not a factory line.",
    body: "We hand-pick flowers every day from trusted wholesalers — so you can choose even out of season. We'll help across any budget: from a small bouquet in hand for 200 CZK to a large custom arrangement.",
    cta: { label: "See the bouquets", href: "#galerie" },
    image: { src: "/images/wallpaper.jpg", alt: "" },
  },

  SEASONS,

  SIGNATURE: {
    eyebrow: "From a small token to a grand arrangement",
    title: "Flowers for every occasion",
    body: "From a small bouquet in hand to a large custom arrangement. Tell us the occasion and the budget — we'll take care of the rest. Tied by hand, often while you wait.",
    cards: [
      {
        title: "For joy",
        subtitle: "Small bouquet · little token",
        body: "A small hand-tied bouquet or a few single stems to carry. Just for joy, on the way home, or for a birthday.",
        priceFrom: "200 CZK",
        accent: "var(--shell-deep)",
      },
      {
        title: "Custom bouquet",
        subtitle: "By colour, size and budget",
        body: "We tie your bouquet exactly to you — colour, size and price. While you wait, or ahead of time for a big occasion.",
        priceFrom: "590 CZK",
        accent: "var(--terracotta)",
      },
      {
        title: "Weddings & funerals",
        subtitle: "Bespoke floristry",
        body: "Wedding bouquets and décor as well as funeral arrangements and wreaths. Consultation, design and delivery — discreetly and ahead of time.",
        priceFrom: "On request",
        accent: "var(--sage-pale)",
      },
    ],
  },

  PROSTOR: {
    eyebrow: "The space",
    title: "A step above the museum.",
    body: "Buckets full of fresh flowers and a scent you catch right at the door. Drop by — or just grab a single rose on your way home.",
    images: [
      { src: "/images/shop-1.jpg", alt: "The Květiny nad museem shopfront from the street with a bench of bouquets" },
      { src: "/images/shop-2.jpg", alt: "The shop interior with fresh flowers in buckets" },
      { src: "/images/shop-3.jpg", alt: "A workbench with bouquets in front of a floral tapestry" },
      { src: "/images/shop-4.jpg", alt: "A black industrial shelf with ceramics and houseplants" },
      { src: "/images/shop-5.jpg", alt: "A painted dresser with fresh flowers in the shop" },
      { src: "/images/shop-6.jpg", alt: "A pink table with tied roses" },
      { src: "/images/shop-7.jpg", alt: "A shelf with wreaths and candles" },
    ],
  },

  VAZANE: {
    eyebrow: "Hand-tied bouquets · Prague — Vinohrady",
    title: "Hand-tied bouquets from our shop in Vinohrady",
    body: "Every bouquet is tied by hand in our shop on Vinohradská, a step above the National Museum. We pick the flowers from wholesalers every day, so each bouquet follows what is fresh right now. Take a ready one with you straight away, or we'll tie one to suit the occasion, colours and budget. Small bouquets start at 200 CZK, custom ones at 590 CZK. We deliver across Prague, and ready bouquets are also on Wolt.",
    images: [
      { src: "/images/gallery/g-10.jpg", alt: "Bouquet of pink roses, carnations, hypericum berries and bunny tails in hot pink paper" },
      { src: "/images/gallery/g-12.jpg", alt: "Bouquet of peach roses and purple button chrysanthemums in white paper, a yellow one behind" },
      { src: "/images/gallery/g-14.jpg", alt: "Woman holding a big bouquet of blue hydrangeas in pink paper against floral wallpaper" },
      { src: "/images/gallery/g-15.jpg", alt: "Bouquet of red roses, alstroemeria and gypsophila with pink wheat in dusty pink paper" },
    ],
    points: [
      { title: "How to choose one", body: "Drop by the shop, or call us, write on WhatsApp or send an e-mail. Tell us who it's for, which colours they like and how much you want to spend. A custom one usually takes us about thirty minutes." },
      { title: "What goes in and how we wrap it", body: "Fresh flowers depending on what came in that day, often with greenery, dried grasses or wheat ears. Last, you choose the paper and ribbon that suit it." },
      { title: "Making it last at home", body: "Recut the stems at an angle and put the bouquet in a clean vase with fresh water. Change the water regularly and trim the stems a little each time. Keep it away from radiators and the fruit bowl." },
    ],
  },

  DEKORACE: {
    eyebrow: "Gifts & décor",
    title: "Wreaths, candle rings and dried arrangements",
    body: "Dried wreaths, candle rings wrapped in flowers and little décor pieces for the home or as a gift. Each one tied by hand — made to outlast a fresh bouquet by far.",
    images: [
      { src: "/images/dekorace/dekorace-1.jpg", alt: "A hanging decoration of dried white flowers with beads" },
      { src: "/images/dekorace/dekorace-2.jpg", alt: "A small wreath with a candle and pink flowers in a basket" },
      { src: "/images/dekorace/dekorace-3.jpg", alt: "A dried arrangement in pink and peach tones in a gold vase" },
      { src: "/images/dekorace/dekorace-4.jpg", alt: "A hanging dried-flower wreath on a stand" },
      { src: "/images/dekorace/dekorace-5.jpg", alt: "A candle wrapped in a small floral arrangement" },
      { src: "/images/dekorace/dekorace-6.jpg", alt: "A wall of dried wreaths on an old shutter in the shop" },
      { src: "/images/dekorace/dekorace-7.jpg", alt: "Small arrangements and wreaths on a table" },
      { src: "/images/dekorace/dekorace-8.jpg", alt: "A dried arrangement in burgundy and peach tones" },
    ],
  },

  ROSTLINY: {
    eyebrow: "For the home",
    title: "Houseplants",
    body: "Ficus, dracaena, cacti and small succulents in pots that match the shop. We'll help you find one that suits your light and how to care for it.",
    images: [
      { src: "/images/rostliny/rostliny-1.jpg", alt: "A tall houseplant in a blue pot" },
      { src: "/images/rostliny/rostliny-2.jpg", alt: "A cactus in a ceramic pot on the counter" },
      { src: "/images/rostliny/rostliny-3.jpg", alt: "A ZZ plant in a pink pot" },
      { src: "/images/rostliny/rostliny-4.jpg", alt: "A ponytail palm in a patterned pot" },
      { src: "/images/rostliny/rostliny-5.jpg", alt: "Two dracaenas in woven pots" },
      { src: "/images/rostliny/rostliny-6.jpg", alt: "Colourful succulents in gold pots" },
      { src: "/images/rostliny/rostliny-7.jpg", alt: "A tall tree in a white pot" },
      { src: "/images/rostliny/rostliny-8.jpg", alt: "A red-leafed croton up close" },
    ],
  },

  ABOUT: {
    eyebrow: "Our story",
    title: "I wanted to do it differently.",
    body: [
      "For years I tied bouquets in flower shops around Prague. I learned the craft and got to know countless flowers — but something never sat right. Bouquets were thrown together in a rush, chosen by price, and often it was mostly about getting them out the door quickly.",
      "I wanted to do it differently. To have my own little shop where you choose by what you love, not by the price tag. Where a bouquet is tied calmly and with care — and where I'd rather give you honest advice than sell you the cheapest thing.",
      "That's how Květiny nad museem came to be — a small family flower shop a step above the National Museum, just off Wenceslas Square. You'll find bouquets from 200 CZK as well as large custom arrangements. I do it my own way. And it finally feels right.",
    ],
    pullQuote:
      "For years I arranged flowers for someone else. This is the first shop I'm truly doing my own way.",
    pullQuoteBy: "— Adéla, founder",
    image: { src: "/images/about.jpg", alt: "A lush arrangement from the Květiny nad museem studio" },
  },

  GALLERY: {
    eyebrow: "From our studio",
    title: "What we make",
    body: "A few pieces from the past weeks — bouquets, arrangements and moments from the shop. Each one tied here, by hand.",
    hint: "Drag to the side",
    slides: [
      { src: "/images/gallery/g-1.jpg", alt: "A lush arrangement in pink and purple tones", caption: "Lush arrangement", tone: "var(--shell-deep)" },
      { src: "/images/gallery/g-2.jpg", alt: "Dried grasses and peonies in vases by the window", caption: "Dried grasses", tone: "var(--mustard)" },
      { src: "/images/gallery/g-3.jpg", alt: "A tall festive arrangement on a table", caption: "Tall arrangement", tone: "var(--dusk-blue)" },
      { src: "/images/gallery/g-4.jpg", alt: "A wall of fresh flowers and wreaths", caption: "Flower wall", tone: "var(--moss)" },
      { src: "/images/gallery/g-5.jpg", alt: "An arrangement in pink tones", caption: "In pink", tone: "var(--shell-warm)" },
      { src: "/images/gallery/g-6.jpg", alt: "Ceramic vases in the shop", caption: "Vases & ceramics", tone: "var(--stone)" },
      { src: "/images/gallery/g-7.jpg", alt: "A flower wreath on a door", caption: "Wreaths to order", tone: "var(--gilt)" },
      { src: "/images/gallery/g-8.jpg", alt: "Fresh bouquets ready in buckets", caption: "Fresh bouquets", tone: "var(--terracotta)" },
      { src: "/images/gallery/g-9.jpg", alt: "An arrangement in lavender and pink tones in a vase", caption: "Lavender tones", tone: "var(--dusk-blue)" },
      { src: "/images/gallery/g-10.jpg", alt: "A bouquet of vivid pink gerberas against a pink backdrop", caption: "Vivid pink", tone: "var(--shell-deep)" },
      { src: "/images/gallery/g-11.jpg", alt: "A bouquet by the shop's glass door", caption: "By the door", tone: "var(--sage-pale)" },
      { src: "/images/gallery/g-12.jpg", alt: "A peach arrangement with yellow roses", caption: "Peach tones", tone: "var(--mustard)" },
      { src: "/images/gallery/g-13.jpg", alt: "Dried grasses and flowers in a gold vase", caption: "Dried grass", tone: "var(--gilt)" },
      { src: "/images/gallery/g-14.jpg", alt: "A blue hydrangea wrapped in paper in front of the tapestry", caption: "Blue hydrangea", tone: "var(--moss)" },
      { src: "/images/gallery/g-15.jpg", alt: "A bouquet in burgundy and white tones", caption: "Burgundy tones", tone: "var(--terracotta)" },
      { src: "/images/gallery/g-16.jpg", alt: "A bouquet on the windowsill by the entrance", caption: "By the window", tone: "var(--shell-warm)" },
    ],
  },

  REVIEWS: {
    eyebrow: "Reviews from Google",
    title: "What customers write about us",
    body: "Genuine reviews from Google, quoted as their authors wrote them; the ones written in Czech we have translated. In December 2026 we have a rating of 5.0 from 66 reviews there. Thank you for every kind word.",
    googleUrl:
      "https://www.google.com/maps/search/?api=1&query=Kv%C4%9Btiny%20nad%20museem%20Vinohradsk%C3%A1%206%20Praha",
    googleLabel: "Reviews on Google",
    // Verbatim from Google, the Czech ones translated. See cs.ts.
    items: [
      { author: "Veronika H.", rating: 5, text: "I literally went to like 20 different flower shops looking for a decent Advent wreath and was about to give up until I found Kvetiny nad Museem. Nothing else even comes close. I was bothering the lady there late last night with tons of questions, and she was honestly the nicest, most patient person ever. You can tell she actually loves what she does and has an insane eye for detail and style—the wreath I got looks so good, the color combo is spot on. Huge selection, super fair prices, and genuinely the best service I've had in a long time. Definitely coming back! Thank you 🙏♥️", date: "December 2026" },
      { author: "Filip S.", rating: 5, text: "Great shop, I was getting flowers for my partner, the owner of the shop herself served me, helped me pick the flowers and we had a good time doing it too. The flowers last long and don't wilt. The price is absolutely great. I recommend it", date: "autumn 2026" },
      { author: "Veronika Š.", rating: 5, text: "This new place on Vinohradská is awesome. The florist is very nice and helpful, prices very reasonable. She made a beautiful bouquet, exactly as I'd imagined it. I'll be happy to keep coming back! ❤️", date: "summer 2026" },
      { author: "Lucie Š.", rating: 5, text: "The young lady tied lovely little bouquets for a great price. I appreciate the kind, personal approach. She also has lovely papers and ribbons to choose from, which go nicely with the bouquets!", date: "autumn 2026" },
      { author: "Vanesa N.", rating: 5, text: "A flower shop where I find a bit of everything. A very cheerful space with a pleasant young florist. I'm glad I came across it on my way to the tram. Since I'm leaving on holiday, I got myself a dried box that caught my eye in the window straight away.", date: "summer 2026" },
      { author: "Marketa K.", rating: 5, text: "Beautiful arrangements and houseplants too. Good prices and the hand-tied bouquets last a long time, even the florist lady is nice, I can only recommend the place!", date: "November 2026" },
    ],
  },

  VISIT: {
    eyebrow: "Contact",
    title: "Find us",
  },

  FOOTER: {
    blurb:
      "A family-run flower shop in Vinohrady, a step above the National Museum and just off Wenceslas Square. Bouquets from 200 CZK, custom arrangements, vases and gifts — with delivery across Prague.",
    columns: [
      {
        heading: "Shop",
        links: [
          { label: "Bouquets", href: "#kytice" },
          { label: "Custom", href: "#na-miru" },
          { label: "Décor & plants", href: "#doplnky" },
          { label: "Delivery in Prague", href: "#kontakt" },
        ],
      },
      {
        heading: "Occasions",
        links: [
          { label: "Weddings", href: "#prilezitosti" },
          { label: "Funeral flowers", href: "#prilezitosti" },
          { label: "Openings", href: "#prilezitosti" },
          { label: "Corporate events", href: "#prilezitosti" },
        ],
      },
    ],
    newsletter: {
      heading: "News from the shop",
      body: "A short note once a month. New bouquets, gift ideas and what's happening in the shop.",
      placeholder: "you@email.com",
      cta: "Subscribe",
    },
    legal: "© 2026 Květiny nad museem. Made with love in Prague.",
  },

  INFOBAR: [
    { label: "Open", value: hodinyKratce(HODINY, "en"), href: "" },
    { label: "Where", value: "Vinohradská 6 · metro Muzeum", href: "" },
    { label: "Nearby", value: "5 min from Wenceslas Sq.", href: "" },
    { label: "Delivery", value: "across Prague", href: "" },
    { label: "Phone", value: SITE.phone, href: SITE.phoneHref },
  ],

  UI: {
    orderShort: "Order",
    orderBouquet: "Order flowers",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    infoAria: "Key information",
    heroSection: "Intro — Květiny nad museem family flower shop",
    slides: "Slides",
    priceFrom: "From",
    galleryPrev: "Previous",
    galleryNext: "Next",
    galleryOf: "of",
    galleryGoTo: "Go to",
    seasonsAria: "What you'll find — bouquets, custom, occasions, gifts",
    doplnkyAria: "Décor, wreaths and houseplants",
    aboutAria: "About us",
    ratingPrefix: "Rating",
    ratingSuffix: "out of 5 stars",
    visitAria: "Contact and opening hours",
    visitWhere: "Where",
    visitOpen: "Open",
    visitWrite: "Get in touch",
    visitOpenNow: "Open now",
    visitClosedNow: "Closed now",
    visitConsult: "Book a consultation",
    getDirections: "Get directions",
    mapTitle: "Map — Květiny nad museem, Vinohradská 6, Prague 2",
    footerEmailLabel: "Email",
    footerThanks: "Thank you ✓",
    whatsappAria: "Message us on WhatsApp",
    whatsappText: "Hello, I'd like to ask about a bouquet.",
    switchLang: "Čeština",
    switchLangAria: "Přepnout do češtiny",
  },

  DOTAZY: {
    eyebrow: "Good to know",
    title: "Frequently asked questions",
  },

  FAQ: [
    { q: "Where can I find Květiny nad museem?", a: "At Vinohradská 6, Prague 2 — Vinohrady, a few steps from the National Museum and the Muzeum metro station (lines A and C)." },
    { q: "What are your opening hours?", a: hodinyVeta(HODINY, "en") },
    { q: "Do you deliver flowers across Prague?", a: "Yes, we deliver bouquets and arrangements across Prague. Delivery is best arranged by phone at +420 770 401 834." },
    { q: "Do you do weddings, funeral flowers and corporate events?", a: "Yes. We create wedding floristry, funeral arrangements and décor for openings and corporate events — all bespoke and by arrangement, ideally booked ahead." },
    { q: "Do you tie custom bouquets?", a: "Yes. We'll tie a bouquet to your colour, occasion and budget — often within minutes, right in the shop." },
    { q: "Are your flowers only seasonal?", a: "No. Thanks to trusted wholesalers we offer a wide selection year-round — you'll find peonies even outside their short season, and roses all year." },
    { q: "Do you have more affordable bouquets, say from 200 CZK?", a: "Yes. We start with small hand-tied bouquets and single stems from 200 CZK — and we'll work with you across any budget up to large custom arrangements." },
    { q: "Are you near Wenceslas Square and the city centre?", a: "Yes. You'll find us at Vinohradská 6 in Vinohrady, a few minutes' walk from Wenceslas Square, the National Museum and the Muzeum metro station (lines A and C)." },
    { q: "Can I order flowers online?", a: "Yes. You can order bouquets with home delivery on Wolt, where you'll find us as Květiny nad museem. For a custom bouquet, call us, message us on WhatsApp or send an email." },
  ],

  SERVICES: [
    "Bouquets for everyday and special occasions",
    "Custom arrangements",
    "Wedding floristry",
    "Funeral arrangements",
    "Décor for corporate events and openings",
    "Gifts, vases and dried décor",
    "Delivery across Prague",
  ],
};
