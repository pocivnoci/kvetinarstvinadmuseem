"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Ico } from "../icons";

/**
 * Okno přes stránku. Zavírá se křížkem, klávesou Esc i ťuknutím vedle —
 * pokud to `onZavrit` dovolí (při zveřejňování ne).
 */
export function Dialog({
  titulek,
  onZavrit,
  className = "",
  hlavicka,
  children,
}: {
  titulek: string;
  onZavrit: () => void;
  className?: string;
  /** Ovládání vpravo v hlavičce, vedle křížku. */
  hlavicka?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // Layout efekt, ne obyčejný: okno se musí zavřít dřív, než zmizí ze
  // stránky, jinak prohlížeč nevrátí kurzor na tlačítko, které ho otevřelo.
  useLayoutEffect(() => {
    const d = ref.current!;
    d.showModal();
    // Stránka pod oknem se nemá posouvat.
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      d.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`okno ${className}`}
      aria-label={titulek}
      // Esc: o zavření rozhoduje stránka, ne prohlížeč…
      onCancel={(e) => {
        e.preventDefault();
        onZavrit();
      }}
      // …ale druhé Esc po sobě prohlížeč zavře vždycky. Dokud okno na
      // stránce je, zase ho otevřeme, jinak by na něm zůstala viset chyba.
      onClose={() => {
        if (ref.current?.isConnected && !ref.current.open) {
          ref.current.showModal();
          onZavrit();
        }
      }}
      onClick={(e) => {
        if (e.target === ref.current) onZavrit();
      }}
    >
      <div className="okno-obsah">
        <header className="okno-hlava">
          <h2>{titulek}</h2>
          {hlavicka}
          <button type="button" className="okno-zavrit" aria-label="Zavřít" onClick={onZavrit}>
            <Ico.close />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
