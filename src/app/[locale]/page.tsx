import { Domu } from "@/components/Domu";
import { StructuredData } from "@/components/StructuredData";
import { defaultLocale, isLocale } from "@/lib/i18n";
import { nactiSlovnik, posledniZmena } from "@/lib/obsah/verejny";

/**
 * Stránka je statická a překreslí se ve chvíli, kdy admin zveřejní změnu
 * (revalidateTag v /api/admin/web). Deset minut je jen pojistka: kdyby
 * databáze neodpověděla při buildu, web si úpravy do té doby dotáhne.
 * Texty se přitom berou z mezipaměti, do databáze se znovu nesahá.
 */
export const revalidate = 600;

export default async function HomePage({ params }: { params: { locale: string } }) {
  const t = await nactiSlovnik(params.locale);
  const locale = isLocale(params.locale) ? params.locale : defaultLocale;

  return (
    <main>
      <StructuredData t={t} locale={locale} zmeneno={await posledniZmena()} />
      <Domu t={t} locale={locale} />
    </main>
  );
}
