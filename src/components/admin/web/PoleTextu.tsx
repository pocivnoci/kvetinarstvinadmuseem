"use client";

import { useId } from "react";
import type { PoleTextu as Pole } from "@/lib/obsah/sekce";
import { sCestinou } from "@/lib/obsah/sloz";
import type { Dvoj } from "@/lib/obsah/typy";

/**
 * Český text a pod ním, když se má ukazovat, anglický. Změna češtiny
 * označí angličtinu za zastaralou; přepsání angličtiny značku zruší.
 */
export function DvojiText({
  popis,
  hodnota,
  naWebu,
  onZmena,
  anglicky,
  radky,
  napoveda,
  chyba,
  maxDelka,
}: {
  popis: string;
  hodnota: Dvoj;
  /** Znění, které je teď na webu. */
  naWebu: Dvoj | undefined;
  onZmena: (d: Dvoj) => void;
  anglicky: boolean;
  radky?: Pole["radky"];
  napoveda?: string;
  chyba?: string;
  /** Delší text se do pole nedá napsat (popisky fotek). */
  maxDelka?: number;
}) {
  const id = useId();
  // Chyba v angličtině se musí dát opravit, i když je angličtina schovaná.
  const ukazEn = anglicky || chyba?.startsWith("Anglický");
  const zmeneno = hodnota.cs !== (naWebu?.cs ?? "") || hodnota.en !== (naWebu?.en ?? "");

  const vstup = (jazyk: "cs" | "en") => {
    const props = {
      id: `${id}-${jazyk}`,
      lang: jazyk,
      value: hodnota[jazyk],
      "aria-invalid": chyba ? true : undefined,
      "aria-describedby": chyba ? `${id}-chyba` : napoveda ? `${id}-napoveda` : undefined,
      maxLength: jazyk === "cs" ? maxDelka : undefined,
      onChange: (e: { target: { value: string } }) => {
        // Na webu je to jeden odstavec. Enter proto rovnou píše mezeru, ať
        // formulář nevypadá jinak než web.
        const text = radky === "vic" ? e.target.value.replace(/\s*\n\s*/g, " ") : e.target.value;
        onZmena(jazyk === "cs" ? sCestinou(hodnota, text, naWebu) : { cs: hodnota.cs, en: text });
      },
    };
    // Výška podle délky textu, ať je vidět celý bez posouvání.
    const vyska = Math.min(18, Math.max(2, Math.ceil(hodnota[jazyk].length / 55) + (radky === "odstavce" ? 4 : 0)));
    return radky ? <textarea rows={vyska} {...props} /> : <input type="text" {...props} />;
  };

  return (
    <div className="field web-pole">
      <div className="web-pole-hlava">
        <label htmlFor={`${id}-cs`}>{popis}</label>
        {zmeneno && naWebu && (
          <button type="button" className="link small" onClick={() => onZmena(naWebu)}>
            Vrátit zpět
          </button>
        )}
      </div>
      {vstup("cs")}
      {ukazEn && (
        <div className="web-en">
          <label htmlFor={`${id}-en`}>Anglicky</label>
          {vstup("en")}
        </div>
      )}
      {ukazEn && hodnota.stare && <span className="field-hint">Angličtina zatím neodpovídá českému textu.</span>}
      {chyba ? (
        <span id={`${id}-chyba`} className="web-chyba" role="alert">
          {chyba}
        </span>
      ) : (
        napoveda && (
          <span id={`${id}-napoveda`} className="field-hint">
            {napoveda}
          </span>
        )
      )}
    </div>
  );
}
