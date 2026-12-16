"use client";

import { useEffect, useState } from "react";
import { HODINY, type Hodiny } from "../hours";

/**
 * Otevírací doba, jak je teď na webu. null = ještě se načítá, nebo se ji
 * nepovedlo zjistit. Schválně bez klient.ts: ten by do Objednávek přitáhl
 * i oba slovníky webu.
 */
export function useHodiny(): Hodiny | null {
  const [hodiny, setHodiny] = useState<Hodiny | null>(null);
  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/admin/web?hodiny=1", { cache: "no-store" });
        // 503 = bez databáze nebo bez migrace: web ukazuje dobu z kódu.
        if (res.status === 503) setHodiny(HODINY);
        else if (res.ok) setHodiny(((await res.json()) as { hodiny: Hodiny }).hodiny);
      } catch {
        // Bez spojení. Zpráva se pošle bez otevírací doby.
      }
    })();
  }, []);
  return hodiny;
}
