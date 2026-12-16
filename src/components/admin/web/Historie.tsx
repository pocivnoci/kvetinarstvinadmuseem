"use client";

import { useEffect, useRef, useState } from "react";
import { webApi } from "@/lib/obsah/klient";
import type { Obsah, Verze } from "@/lib/obsah/typy";
import { Chyba } from "./Chyba";
import { Dialog } from "./Dialog";

export const kdy = (iso: string) =>
  new Date(iso).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Seznam zveřejněných podob webu. Vybraná se jen načte do formulářů, web se nemění. */
export function Historie({ ted, onNacist, onZavrit }: { ted: number; onNacist: (obsah: Obsah, nazev: string) => void; onZavrit: () => void }) {
  const [verze, setVerze] = useState<Verze[] | null>(null);
  const [nacitam, setNacitam] = useState<number | null>(null);
  const [chyba, setChyba] = useState<string | null>(null);
  /** Zavřené okno už nesmí nic načíst: pod ním se mezitím mohlo psát dál. */
  const otevreno = useRef(true);

  useEffect(() => {
    otevreno.current = true;
    return () => {
      otevreno.current = false;
    };
  }, []);

  useEffect(() => {
    webApi.seznamVerzi().then(setVerze, (e: Error) => setChyba(e.message));
  }, []);

  async function nacti(cislo: number, nazev: string) {
    setNacitam(cislo);
    setChyba(null);
    try {
      const obsah = await webApi.obsahVerze(cislo);
      if (otevreno.current) onNacist(obsah, nazev);
    } catch (e) {
      setChyba((e as Error).message);
      setNacitam(null);
    }
  }

  const radky = [
    ...(verze ?? []).map((v) => ({ cislo: v.verze, nazev: kdy(v.ulozenoAt), popis: v.popis })),
    { cislo: 0, nazev: "Původní web", popis: "Texty a fotky, jak byly před první úpravou v adminu" },
  ];

  return (
    <Dialog titulek="Starší verze webu" onZavrit={onZavrit}>
      <p className="field-hint">Verze se načte jen sem do adminu. Na web půjde, až ji zveřejníte.</p>
      {chyba && <Chyba>{chyba}</Chyba>}
      {!verze && !chyba ? (
        <div className="empty">Načítám…</div>
      ) : (
        <div className="list" style={{ marginTop: "0.6rem" }}>
          {radky.map((r) => (
            <div key={r.cislo} className="list-row" style={{ gridTemplateColumns: "1fr auto" }}>
              <div>
                <div className="list-title">{r.nazev}</div>
                <div className="list-sub" style={{ whiteSpace: "normal" }}>
                  {r.popis}
                </div>
              </div>
              {r.cislo === ted ? (
                <span className="badge badge-sage">teď na webu</span>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm" disabled={nacitam !== null} onClick={() => void nacti(r.cislo, r.nazev)}>
                  {nacitam === r.cislo ? "Načítám…" : "Načíst"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </Dialog>
  );
}
