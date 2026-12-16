"use client";

import { DNY, type Den, type Hodiny } from "@/lib/hours";
import { stejne } from "@/lib/obsah/sloz";

const NAZVY: Record<Den, string> = {
  po: "Pondělí",
  ut: "Úterý",
  st: "Středa",
  ct: "Čtvrtek",
  pa: "Pátek",
  so: "Sobota",
  ne: "Neděle",
};

const VYCHOZI: [string, string] = ["08:00", "18:00"];

/** Otevírací doba po dnech. Zavřený den je jen nezaškrtnutý. */
export function PoleHodin({
  hodnota,
  naWebu,
  onZmena,
  chyba,
}: {
  hodnota: Hodiny;
  naWebu: Hodiny;
  onZmena: (h: Hodiny) => void;
  chyba?: string;
}) {
  const uprav = (den: Den, cas: [string, string] | null) => onZmena({ ...hodnota, [den]: cas });

  return (
    <div className="web-hodiny">
      {DNY.map((den) => {
        const cas = hodnota[den];
        return (
          <div key={den} className="web-den">
            <label className="check">
              <input type="checkbox" checked={cas !== null} onChange={(e) => uprav(den, e.target.checked ? hodnota.po ?? VYCHOZI : null)} />
              {NAZVY[den]}
            </label>
            {cas ? (
              <div className="web-den-cas">
                <input type="time" value={cas[0]} aria-label={`${NAZVY[den]}: otevírá v`} onChange={(e) => uprav(den, [e.target.value, cas[1]])} />
                <span aria-hidden>–</span>
                <input type="time" value={cas[1]} aria-label={`${NAZVY[den]}: zavírá v`} onChange={(e) => uprav(den, [cas[0], e.target.value])} />
              </div>
            ) : (
              <span className="muted">zavřeno</span>
            )}
          </div>
        );
      })}
      <div className="row">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onZmena({ ...hodnota, ut: hodnota.po, st: hodnota.po, ct: hodnota.po, pa: hodnota.po })}
        >
          Út–Pá stejně jako pondělí
        </button>
        {!stejne(hodnota, naWebu) && (
          <button type="button" className="link small" onClick={() => onZmena(naWebu)}>
            Vrátit zpět
          </button>
        )}
      </div>
      {chyba && (
        <span className="web-chyba" role="alert">
          {chyba}
        </span>
      )}
      <p className="field-hint">
        V Mapách Google se otevírací doba mění zvlášť, v Profilu firmy. Když tam zůstane stará, Google bude ukazovat tu.
      </p>
    </div>
  );
}
