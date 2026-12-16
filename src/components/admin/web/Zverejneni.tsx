"use client";

import { useState } from "react";
import { useRedakce, zverejni } from "@/lib/obsah/redakce";
import { Chyba } from "./Chyba";
import { Dialog } from "./Dialog";

/** Poslední krok před webem: co se změní a jestli se má přeložit angličtina. */
export function Zverejneni({
  casti,
  kPrekladu,
  preklad,
  onZavrit,
}: {
  casti: string[];
  /** Kolika textům neodpovídá angličtina. */
  kPrekladu: number;
  preklad: boolean;
  onZavrit: () => void;
}) {
  // Při zveřejňování se seznam změn postupně vyprázdní; okno má do konce
  // ukazovat, s čím se otevřelo.
  const [seznam] = useState(casti);
  const [prelozit, setPrelozit] = useState(preklad);
  const { zverejnuji: krok, chybaZverejneni: chyba } = useRedakce();

  async function zverejnit() {
    if (await zverejni(prelozit && kPrekladu > 0)) onZavrit();
  }

  return (
    <Dialog titulek="Zveřejnit na webu?" className="okno-uzke" onZavrit={() => !krok && onZavrit()}>
      <p>Změní se: {seznam.join(", ")}.</p>
      {kPrekladu > 0 &&
        (preklad ? (
          <label className="check" style={{ marginTop: "0.9rem" }}>
            <input type="checkbox" checked={prelozit} disabled={krok !== null} onChange={(e) => setPrelozit(e.target.checked)} />
            Přeložit změněné texty i do angličtiny ({kPrekladu})
          </label>
        ) : (
          <p className="field-hint" style={{ marginTop: "0.9rem" }}>
            Automatický překlad není zapnutý, anglický web proto u změněných textů ({kPrekladu}) ukáže starší znění. Přepsat ho můžete sami: v každé části webu je nahoře zaškrtávátko „Ukázat i angličtinu“.
          </p>
        ))}
      {chyba && <Chyba>{chyba}</Chyba>}
      <div className="web-fotka-akce">
        <button type="button" className="btn btn-ghost" disabled={krok !== null} onClick={onZavrit}>
          Ještě ne
        </button>
        <button type="button" className="btn btn-primary" style={{ marginLeft: "auto" }} disabled={krok !== null} onClick={() => void zverejnit()}>
          {krok ?? "Zveřejnit"}
        </button>
      </div>
    </Dialog>
  );
}
