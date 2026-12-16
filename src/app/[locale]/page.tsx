import { Domu } from "@/components/Domu";
import { StructuredData } from "@/components/StructuredData";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { nactiSlovnik, posledniZmena } from "@/lib/obsah/verejny";

/**
 * Stránka je statická a překreslí se ve chvíli, kdy admin zveřejní změnu
 * (revalidateTag v /api/admin/web). Deset minut je jen pojistka: kdyby
 * databáze neodpověděla při buildu, web si úpravy do té doby dotáhne.
 * Texty se přitom berou z mezipaměti, do databáze se znovu nesahá.
 */
export const revalidate = 600;

export default async function HomePage({ params }: { params: { locale: string } }) {
  // Adresa s tečkou (/cokoli.html) dojde až sem, middleware ji bere jako
  // soubor. Bez kontroly by ukázala domovskou stránku místo chyby 404.
  // Ne přes dynamicParams = false: Next 14 pak po zveřejnění z adminu
  // (revalidateTag) vrací 404 i na skutečné stránce.
  const { locale } = params;
  if (!isLocale(locale)) notFound();
  const t = await nactiSlovnik(locale);

  return (
    <main>
      <StructuredData t={t} locale={locale} zmeneno={await posledniZmena()} />
      <Domu t={t} locale={locale} />
    </main>
  );
}
