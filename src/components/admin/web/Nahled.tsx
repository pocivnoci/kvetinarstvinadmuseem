"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { nazvySekci } from "@/lib/obsah/sekce";
import { over, slozSlovnik } from "@/lib/obsah/sloz";
import type { Obsah } from "@/lib/obsah/typy";
import { Dialog } from "./Dialog";

/** Zpráva, kterou admin posílá stránce /admin/nahled. */
export type ZpravaNahledu = { typ: "nahled"; t: Dictionary; locale: Locale; kotva: string };

/**
 * Web s nezveřejněnými změnami, přes celou obrazovku. Uvnitř je opravdová
 * stránka v rámu, takže se chová jako na mobilu nebo počítači, na kterém
 * je otevřená.
 */
export function Nahled({
  obsah,
  naWebu,
  zaklad,
  kotva,
  onZavrit,
}: {
  obsah: Obsah;
  /** Podoba webu, kterou náhled ukáže tam, kde je v rozepsaném chyba. */
  naWebu: Obsah;
  zaklad: string;
  kotva: string;
  onZavrit: () => void;
}) {
  const ram = useRef<HTMLIFrameElement>(null);
  const [locale, setLocale] = useState<Locale>("cs");
  const [mobil, setMobil] = useState(false);
  const { ukazat, sChybou } = useMemo(() => {
    const { obsah: vPoradku, chyby } = over(obsah);
    const vadne = Object.keys(chyby);
    const zWebu = Object.fromEntries(vadne.filter((k) => k in naWebu).map((k) => [k, naWebu[k]]));
    return { ukazat: { ...vPoradku, ...zWebu }, sChybou: nazvySekci(vadne) };
  }, [obsah, naWebu]);
  const zprava = useMemo<ZpravaNahledu>(
    () => ({ typ: "nahled", t: slozSlovnik(locale, ukazat, zaklad), locale, kotva }),
    [ukazat, zaklad, locale, kotva]
  );
  const posli = useCallback(() => ram.current?.contentWindow?.postMessage(zprava, window.location.origin), [zprava]);

  useEffect(() => {
    posli();
    // Rám se ozve, až bude připravený.
    const ozvalSe = (e: MessageEvent) => {
      if (e.source === ram.current?.contentWindow && e.data === "nahled-pripraven") posli();
    };
    window.addEventListener("message", ozvalSe);
    return () => window.removeEventListener("message", ozvalSe);
  }, [posli]);

  return (
    <Dialog
      titulek="Náhled"
      className="okno-cele"
      onZavrit={onZavrit}
      hlavicka={
        <>
          <div className="seg" role="group" aria-label="Jazyk">
            <button type="button" aria-pressed={locale === "cs"} onClick={() => setLocale("cs")}>
              Česky
            </button>
            <button type="button" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>
              Anglicky
            </button>
          </div>
          <div className="seg web-jen-siroko" role="group" aria-label="Velikost">
            <button type="button" aria-pressed={!mobil} onClick={() => setMobil(false)}>
              Počítač
            </button>
            <button type="button" aria-pressed={mobil} onClick={() => setMobil(true)}>
              Mobil
            </button>
          </div>
        </>
      }
    >
      {sChybou.length > 0 && (
        <p className="web-nahled-pozor" role="status">
          {sChybou.join(", ")}: tady je zatím podoba, která je na webu. Vaše se ukáže, až bude opravená chyba.
        </p>
      )}
      <iframe ref={ram} src="/admin/nahled" title="Náhled webu" className={`web-ram ${mobil ? "je-mobil" : ""}`} />
    </Dialog>
  );
}
