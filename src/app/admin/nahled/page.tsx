"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Domu } from "@/components/Domu";
import type { ZpravaNahledu } from "@/components/admin/web/Nahled";

/**
 * Hlavní stránka webu s nezveřejněnými změnami. Otevírá ji redakce
 * (/admin/web) v rámu a texty jí pošle zprávou; sama nic nenačítá.
 */
export default function NahledPage() {
  const [d, setD] = useState<ZpravaNahledu | null>(null);

  useEffect(() => {
    const prijmi = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.typ === "nahled") setD(e.data as ZpravaNahledu);
    };
    window.addEventListener("message", prijmi);
    window.parent.postMessage("nahled-pripraven", window.location.origin);
    return () => window.removeEventListener("message", prijmi);
  }, []);

  const kotva = d?.kotva;
  useLayoutEffect(() => {
    if (kotva) document.getElementById(kotva)?.scrollIntoView({ behavior: "instant" });
  }, [kotva]);

  if (!d) return <p style={{ padding: "3rem 1.5rem", textAlign: "center" }}>Náhled se otevírá z adminu, v části Web.</p>;

  return (
    <main
      // Odkazy po stránce fungují, ven z náhledu nevedou.
      onClickCapture={(e) => {
        const odkaz = (e.target as Element).closest("a");
        if (odkaz && !odkaz.getAttribute("href")?.startsWith("#")) e.preventDefault();
      }}
    >
      <Domu t={d.t} locale={d.locale} />
    </main>
  );
}
