"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { nahrajFotky, odeberFotku, pridejFotku, useRedakce, zmenFotky } from "@/lib/obsah/redakce";
import type { PoleFotek as Pole } from "@/lib/obsah/sekce";
import { adresaFotky, MAX_POPISEK, stejne } from "@/lib/obsah/sloz";
import type { Dvoj, FotkaObsahu } from "@/lib/obsah/typy";
import { Ico } from "../icons";
import { Dialog } from "./Dialog";
import { DvojiText } from "./PoleTextu";

const PRAZDNY: Dvoj = { cs: "", en: "" };

/** Malá fotka ve stejném výřezu jako na webu. */
export function Nahledek({ fotka, zaklad, pomer }: { fotka: FotkaObsahu; zaklad: string; pomer: string }) {
  return (
    <Image
      src={adresaFotky(fotka.src, zaklad)}
      alt=""
      width={384}
      height={480}
      sizes="(min-width: 640px) 180px, 45vw"
      style={{ aspectRatio: pomer, objectPosition: fotka.pozice ? `${fotka.pozice[0]}% ${fotka.pozice[1]}%` : undefined }}
    />
  );
}

export function PoleFotek({
  pole,
  fotky,
  naWebu,
  zaklad,
  knihovna,
  anglicky,
  chyba,
}: {
  pole: Pole;
  fotky: FotkaObsahu[];
  /** Fotky, které jsou na tomhle místě na webu teď. */
  naWebu: FotkaObsahu[];
  zaklad: string;
  /** Všechny fotky, které web zná, k opakovanému použití. */
  knihovna: FotkaObsahu[];
  anglicky: boolean;
  chyba?: string;
}) {
  const soubor = useRef<HTMLInputElement>(null);
  const prubeh = useRedakce().nahravani[pole.klic];
  const [otevrena, setOtevrena] = useState<string | null>(null);
  const [vyber, setVyber] = useState(false);
  const jedna = pole.max === 1;
  const plno = !jedna && fotky.length >= pole.max;

  async function nahraj(soubory: File[]) {
    const hotove = await nahrajFotky(pole, soubory);
    if (soubor.current) soubor.current.value = "";
    // U jedné nové fotky rovnou nabídneme popisek a výřez. Ale ne, když je
    // zrovna otevřené něco jiného.
    if (hotove.length === 1 && soubory.length === 1 && !document.querySelector("dialog[open]")) setOtevrena(hotove[0]);
  }

  const index = fotky.findIndex((f) => f.src === otevrena);
  const fotka = fotky[index];
  const presun = (kam: number) =>
    zmenFotky(pole, (ted) => {
      const f = ted.find((x) => x.src === otevrena);
      if (!f) return ted;
      const bez = ted.filter((x) => x !== f);
      return [...bez.slice(0, kam), f, ...bez.slice(kam)];
    });

  return (
    <div className="web-fotky">
      <div className="web-pole-hlava">
        <span className="field-label">{pole.popis}</span>
        {!stejne(fotky, naWebu) && !prubeh ? (
          <button type="button" className="link small" onClick={() => zmenFotky(pole, () => naWebu)}>
            Vrátit zpět
          </button>
        ) : (
          !jedna && (
            <span className="small muted">
              {fotky.length}, nejvýš {pole.max}
            </span>
          )
        )}
      </div>
      {pole.napoveda && <p className="field-hint">{pole.napoveda}</p>}

      <div className="row" style={{ margin: "0.7rem 0" }}>
        <input
          ref={soubor}
          type="file"
          accept="image/*"
          multiple={!jedna}
          hidden
          onChange={(e) => {
            const f = [...(e.target.files ?? [])];
            if (f.length) void nahraj(f);
          }}
        />
        <button type="button" className="btn btn-primary" disabled={Boolean(prubeh) || plno} onClick={() => soubor.current?.click()}>
          <Ico.plus className="" /> {prubeh ?? (jedna ? "Nahrát jinou fotku" : "Přidat fotky")}
        </button>
        <button type="button" className="btn btn-ghost" disabled={Boolean(prubeh) || plno} onClick={() => setVyber(true)}>
          Vybrat z fotek na webu
        </button>
      </div>
      <span role="status" className="sr-only">
        {prubeh}
      </span>
      {chyba && (
        <p className="web-chyba" role="alert">
          {chyba}
        </p>
      )}

      <ul className="web-mrizka">
        {fotky.map((f, i) => (
          <li key={f.src}>
            <button type="button" className="web-fotka" onClick={() => setOtevrena(f.src)} aria-label={`Upravit fotku ${i + 1}: ${f.caption?.cs || f.alt.cs || "bez popisku"}`}>
              <Nahledek fotka={f} zaklad={zaklad} pomer={pole.pomer} />
              {!naWebu.some((w) => w.src === f.src) && <span className="badge badge-sage">nová</span>}
              {pole.popisek && <span className="web-fotka-popis">{f[pole.popisek]?.cs || "bez popisku"}</span>}
            </button>
          </li>
        ))}
      </ul>

      {fotka && (
        <UpravaFotky
          key={fotka.src}
          pole={pole}
          fotka={fotka}
          naWebu={naWebu.find((w) => w.src === fotka.src)}
          poradi={index}
          celkem={fotky.length}
          zaklad={zaklad}
          anglicky={anglicky}
          onZmena={(nova) => zmenFotky(pole, (ted) => ted.map((f) => (f.src === nova.src ? nova : f)))}
          onPresun={presun}
          onOdebrat={() => {
            setOtevrena(null);
            odeberFotku(pole, fotka);
          }}
          onZavrit={() => setOtevrena(null)}
        />
      )}

      {vyber && (
        <Dialog titulek="Vybrat z fotek na webu" onZavrit={() => setVyber(false)}>
          <p className="field-hint">{jedna ? "Ťuknutím fotku vyměníte." : "Ťuknutím fotku přidáte na začátek."}</p>
          <ul className="web-mrizka web-mrizka-mala">
            {knihovna
              .filter((k) => !fotky.some((f) => f.src === k.src))
              .map((k) => (
                <li key={k.src}>
                  <button
                    type="button"
                    className="web-fotka"
                    aria-label={`Přidat fotku: ${k.alt.cs || k.caption?.cs || "bez popisu"}`}
                    onClick={() => {
                      pridejFotku(pole, {
                        src: k.src,
                        alt: k.alt,
                        ...(pole.popisek === "caption" ? { caption: k.caption ?? k.alt } : {}),
                        ...(k.pozice ? { pozice: k.pozice } : {}),
                      });
                      setVyber(false);
                    }}
                  >
                    <Nahledek fotka={k} zaklad={zaklad} pomer="4 / 5" />
                  </button>
                </li>
              ))}
          </ul>
        </Dialog>
      )}
    </div>
  );
}

function UpravaFotky({
  pole,
  fotka,
  naWebu,
  poradi,
  celkem,
  zaklad,
  anglicky,
  onZmena,
  onPresun,
  onOdebrat,
  onZavrit,
}: {
  pole: Pole;
  fotka: FotkaObsahu;
  naWebu: FotkaObsahu | undefined;
  poradi: number;
  celkem: number;
  zaklad: string;
  anglicky: boolean;
  onZmena: (f: FotkaObsahu) => void;
  onPresun: (kam: number) => void;
  onOdebrat: () => void;
  onZavrit: () => void;
}) {
  const [x, y] = fotka.pozice ?? [50, 50];
  const v = pole.vyrez?.(poradi);
  const vyrezy = v ? [["Na mobilu", v.mobil], ["Na počítači", v.pocitac]] : [["Takhle bude na webu", pole.pomer]];
  const posun = (nx: number, ny: number) => {
    const meze = (n: number) => Math.round(Math.min(100, Math.max(0, n)));
    const { pozice: _stara, ...bez } = fotka;
    const p: [number, number] = [meze(nx), meze(ny)];
    onZmena(p[0] === 50 && p[1] === 50 ? bez : { ...bez, pozice: p });
  };
  const tuknuti = (e: MouseEvent<HTMLButtonElement>) => {
    // Enter a mezerník pošlou klik bez souřadnic.
    if (e.detail === 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    posun(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const sipky = (e: KeyboardEvent) => {
    const krok = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (!krok) return;
    e.preventDefault();
    posun(x + krok[0], y + krok[1]);
  };

  return (
    <Dialog titulek={celkem > 1 ? `Fotka ${poradi + 1} z ${celkem}` : "Fotka"} onZavrit={onZavrit}>
      <div className="web-vyrez">
        <div>
          <button type="button" className="web-vyrez-cela" onClick={tuknuti} onKeyDown={sipky} aria-label="Co má být na fotce vždy vidět. Posouvá se šipkami.">
            <Image src={adresaFotky(fotka.src, zaklad)} alt="" width={1080} height={1080} sizes="(min-width: 640px) 420px, 90vw" loading="eager" />
            <i aria-hidden style={{ left: `${x}%`, top: `${y}%` }} />
          </button>
          <p className="field-hint">Ťukněte na místo, které má zůstat vidět, když se fotka ořízne.</p>
        </div>
        <div className="web-vyrez-web">
          {vyrezy.map(([kde, pomer]) => (
            <div key={kde}>
              <Nahledek fotka={fotka} zaklad={zaklad} pomer={pomer} />
              <p className="field-hint">{kde}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="stack" style={{ marginTop: "1rem" }}>
        {pole.popisek && (
          <DvojiText
            popis="Popisek na fotce"
            hodnota={fotka[pole.popisek] ?? PRAZDNY}
            maxDelka={MAX_POPISEK}
            naWebu={naWebu?.[pole.popisek]}
            anglicky={anglicky}
            onZmena={(d) => onZmena({ ...fotka, [pole.popisek!]: d })}
          />
        )}
        {pole.popisObrazku && (
          <DvojiText
            popis="Co na fotce je"
            napoveda="Na webu to vidět není. Přečte to Google a čtečka pro nevidomé. Nepovinné."
            hodnota={fotka.alt}
            maxDelka={MAX_POPISEK}
            naWebu={naWebu?.alt}
            anglicky={anglicky}
            onZmena={(alt) => onZmena({ ...fotka, alt })}
          />
        )}
      </div>

      <div className="web-fotka-akce">
        {celkem > 1 && (
          <>
            <button type="button" className="btn btn-ghost btn-sm" disabled={poradi === 0} onClick={() => onPresun(0)}>
              Na začátek
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={poradi === 0} onClick={() => onPresun(poradi - 1)}>
              ← Dopředu
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={poradi === celkem - 1} onClick={() => onPresun(poradi + 1)}>
              Dozadu →
            </button>
          </>
        )}
        {celkem > pole.min ? (
          <button type="button" className="btn btn-danger btn-sm" onClick={onOdebrat}>
            <Ico.trash className="" /> Odebrat z webu
          </button>
        ) : (
          pole.max > 1 && <span className="field-hint">Fotek tu musí být aspoň {pole.min}. Nejdřív přidejte jinou.</span>
        )}
        <button type="button" className="btn btn-primary" style={{ marginLeft: "auto" }} onClick={onZavrit}>
          Hotovo
        </button>
      </div>
    </Dialog>
  );
}
