import { Nav } from "./Nav";
import { HeroCarousel } from "./HeroCarousel";
import { InfoBar } from "./InfoBar";
import { BrandStrip } from "./BrandStrip";
import { WallpaperFeature } from "./WallpaperFeature";
import { Seasons } from "./Seasons";
import { Signature } from "./Signature";
import { Vazane } from "./Vazane";
import { Doplnky } from "./Doplnky";
import { Gallery } from "./Gallery";
import { Prostor } from "./Prostor";
import { About } from "./About";
import { Reviews } from "./Reviews";
import { Dotazy } from "./Dotazy";
import { Visit } from "./Visit";
import { Footer } from "./Footer";
import { WhatsAppFab } from "./WhatsAppFab";
import type { Dictionary, Locale } from "@/lib/i18n";

/**
 * Obsah hlavní stránky. Kreslí ho veřejný web i náhled v adminu
 * (/admin/nahled), takže náhled vypadá přesně tak, jak bude vypadat web.
 */
export function Domu({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <>
      <Nav t={t} locale={locale} />
      <HeroCarousel t={t} />
      <InfoBar t={t} />
      <BrandStrip t={t} />
      <WallpaperFeature t={t} />
      <Seasons t={t} />
      <Signature t={t} />
      <Vazane t={t} />
      <Doplnky t={t} />
      <Gallery t={t} />
      <Prostor t={t} />
      <About t={t} />
      <Reviews t={t} />
      <Dotazy t={t} />
      <Visit t={t} />
      <Footer t={t} />
      <WhatsAppFab t={t} />
    </>
  );
}
