import { buildJsonLd } from "@/lib/seo";
import type { Dictionary, Locale } from "@/lib/i18n";

/**
 * JSON-LD strukturovaná data v <head> stránky. Server-rendered, takže je
 * crawleři i AI engines vidí rovnou ve zdroji bez nutnosti spouštět JS.
 */
export function StructuredData({
  t,
  locale,
  zmeneno,
}: {
  t: Dictionary;
  locale: Locale;
  /** Kdy se web naposledy změnil v adminu. */
  zmeneno: string | null;
}) {
  return (
    <script
      type="application/ld+json"
      // Texty píše člověk v adminu: „</script>" v nich nesmí skript ukončit.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(t, locale, zmeneno)).replace(/</g, "\\u003c") }}
    />
  );
}
