"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { nacti, nactiVerzi, preloz, ukazHlasku, useRedakce, zahod, zavriChybuZverejneni, zavriChybyFotek, zmenPole } from "@/lib/obsah/redakce";
import { nazvySekci, SEKCE, type PoleFotek as TypPoleFotek, type PoleTextu, type Sekce } from "@/lib/obsah/sekce";
import { FOTKY_Z_KODU, fotkyPole, hodinyPole, kPrekladu, over, pocet, textPole, zmeny } from "@/lib/obsah/sloz";
import type { FotkaObsahu, Obsah, StavWebu } from "@/lib/obsah/typy";
import { Card, Loading, PageHead } from "../ui";
import { Chyba } from "./Chyba";
import { Historie, kdy } from "./Historie";
import { Nahled } from "./Nahled";
import { Nahledek, PoleFotek } from "./PoleFotek";
import { PoleHodin } from "./PoleHodin";
import { DvojiText } from "./PoleTextu";
import { UkazkaGoogle } from "./UkazkaGoogle";
import { Zverejneni } from "./Zverejneni";

/**
 * Redakce webu: seznam částí stránky → formulář jedné části. Změny ze všech
 * částí drží lib/obsah/redakce.ts a na web jdou najednou, až když je někdo
 * zveřejní.
 */
export function WebEditor() {
  const vybrana = useSearchParams().get("sekce");
  const sekce = SEKCE.find((s) => s.id === vybrana);

  const { web, obsah, chybaNacteni, hlaska, zverejnuji, chybaZverejneni, nahravani, chybyFotek, odebrane } = useRedakce();
  const [okno, setOkno] = useState<"nahled" | "verze" | "zverejnit" | null>(null);
  const [anglicky, setAnglicky] = useState(false);

  useEffect(() => void nacti(), []);

  // Nová část začíná nahoře, bez „Zveřejněno" z té minulé a bez okna, které
  // by po kroku zpět na telefonu viselo nad jinou stránkou.
  const minula = useRef(vybrana);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (minula.current === vybrana) return;
    minula.current = vybrana;
    setOkno(null);
    ukazHlasku(null);
  }, [vybrana]);

  // Zveřejňuje se zdola z lišty a výsledek se píše nahoru.
  useEffect(() => {
    if (hlaska) window.scrollTo(0, 0);
  }, [hlaska]);

  const nahrava = Object.keys(nahravani).length > 0;
  useEffect(() => {
    if (!nahrava) return;
    const varuj = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", varuj);
    return () => window.removeEventListener("beforeunload", varuj);
  }, [nahrava]);

  const zmenene = useMemo(() => (web ? zmeny(web.obsah, obsah) : []), [web, obsah]);
  const chyby = useMemo(() => over(obsah).chyby, [obsah]);
  const cekaNaPreklad = useMemo(() => kPrekladu(obsah).length, [obsah]);

  if (chybaNacteni) {
    return (
      <>
        <PageHead title="Web" />
        <Chyba>{chybaNacteni}</Chyba>
        <button type="button" className="btn btn-ghost" onClick={() => void nacti()}>
          Zkusit znovu
        </button>
      </>
    );
  }
  if (!web) return <Loading />;

  const castiSChybou = nazvySekci(Object.keys(chyby));

  return (
    <>
      {sekce ? (
        <PageHead title={sekce.nazev} sub={sekce.popis}>
          <Link href="/admin/web" className="btn btn-ghost">
            ← Všechny části
          </Link>
        </PageHead>
      ) : (
        <PageHead title="Web" sub="Texty a fotky na kvetinynadmuseem.cz. Vyberte, co chcete změnit. Na web to půjde, až dáte Zveřejnit.">
          <button type="button" className="btn btn-ghost" disabled={nahrava} onClick={() => setOkno("verze")}>
            Starší verze
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setOkno("nahled")}>
            Náhled
          </button>
        </PageHead>
      )}

      {hlaska && (
        <p className={`notice notice-${hlaska.ton}`} role="status">
          {hlaska.text}{" "}
          {hlaska.ton === "ok" && (
            <a href="/" target="_blank" rel="noreferrer" className="link">
              Otevřít web
            </a>
          )}
        </p>
      )}
      {chybyFotek.map((c, i) => (
        <Chyba key={i}>{c.text}</Chyba>
      ))}
      {chybyFotek.length > 0 && (
        <button type="button" className="link small" style={{ display: "block", margin: "-0.4rem 0 1rem" }} onClick={zavriChybyFotek}>
          Skrýt
        </button>
      )}

      {sekce ? (
        <FormularSekce key={sekce.id} sekce={sekce} web={web} obsah={obsah} odebrane={odebrane} chyby={chyby} anglicky={anglicky} onAnglicky={setAnglicky} />
      ) : (
        <>
          <div className="web-casti">
            {SEKCE.map((s) => (
              <CastWebu key={s.id} sekce={s} web={web} obsah={obsah} zmenena={s.pole.some((p) => zmenene.includes(p.klic))} />
            ))}
          </div>
          {cekaNaPreklad > 0 && web.preklad && <DoplnitPreklad kolik={cekaNaPreklad} />}
          <p className="small muted" style={{ marginTop: "1rem" }}>
            {web.ulozenoAt ? `Naposledy zveřejněno ${kdy(web.ulozenoAt)}.` : "Web je zatím v původní podobě, v adminu ho ještě nikdo neupravil."}
          </p>
        </>
      )}

      {(zmenene.length > 0 || nahrava) && (
        <div className="web-lista" role="region" aria-label="Nezveřejněné změny">
          <span>
            {castiSChybou.length ? (
              <>
                <strong>Potřebuje opravit:</strong> {castiSChybou.join(", ")}
              </>
            ) : nahrava ? (
              <>
                <strong>Nahrávám fotky.</strong> Nechte admin otevřený.
              </>
            ) : (
              <>
                <strong>Nezveřejněno:</strong> {nazvySekci(zmenene).join(", ")}
              </>
            )}
          </span>
          <div className="row">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={nahrava}
              onClick={() => {
                if (window.confirm("Zahodit všechny nezveřejněné změny? Vrátit to nepůjde.")) zahod();
              }}
            >
              Zahodit
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOkno("nahled")}>
              Náhled
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={castiSChybou.length > 0 || nahrava} onClick={() => setOkno("zverejnit")}>
              Zveřejnit
            </button>
          </div>
        </div>
      )}

      {okno === "nahled" && <Nahled obsah={obsah} naWebu={web.obsah} zaklad={web.zakladFotek} kotva={sekce?.kotva ?? "uvod"} onZavrit={() => setOkno(null)} />}
      {okno === "verze" && (
        <Historie
          ted={web.verze}
          onZavrit={() => setOkno(null)}
          onNacist={(starsi, nazev) => {
            setOkno(null);
            if (zmenene.length && !window.confirm("Máte tu nezveřejněné změny. Starší verze je přepíše. Pokračovat?")) return;
            nactiVerzi(starsi, nazev);
          }}
        />
      )}
      {/* Dokud zveřejňování běží nebo skončilo chybou, okno zůstane, i když
          se mezitím na telefonu odešlo krokem zpět. */}
      {(okno === "zverejnit" || zverejnuji || chybaZverejneni) && (
        <Zverejneni
          casti={nazvySekci(zmenene)}
          kPrekladu={cekaNaPreklad}
          preklad={web.preklad}
          onZavrit={() => {
            setOkno(null);
            zavriChybuZverejneni();
          }}
        />
      )}
    </>
  );
}

/** Texty zveřejněné bez překladu (třeba když překladač zrovna nešel). */
function DoplnitPreklad({ kolik }: { kolik: number }) {
  const [bezi, setBezi] = useState(false);
  const [chyba, setChyba] = useState<string | null>(null);

  async function doplnit() {
    setBezi(true);
    setChyba(null);
    try {
      const zbylo = await preloz();
      if (zbylo) setChyba(`U ${pocet(zbylo, "textu", "textů", "textů")} se překlad nepovedl. Zkuste to znovu, nebo je přeložte ručně.`);
    } catch (e) {
      setChyba((e as Error).message);
    } finally {
      setBezi(false);
    }
  }

  return (
    <div className="notice notice-warn" style={{ margin: "1rem 0 0" }}>
      <div className="row">
        <span>Anglická verze neodpovídá u {pocet(kolik, "textu", "textů", "textů")}.</span>
        <button type="button" className="btn btn-ghost btn-sm" disabled={bezi} onClick={() => void doplnit()}>
          {bezi ? "Překládám…" : "Přeložit teď"}
        </button>
      </div>
      {chyba && <p style={{ marginTop: "0.5rem" }}>{chyba}</p>}
    </div>
  );
}

/** Jedna část webu v seznamu, s první fotkou a začátkem textu. */
function CastWebu({ sekce, web, obsah, zmenena }: { sekce: Sekce; web: StavWebu; obsah: Obsah; zmenena: boolean }) {
  const fotky = sekce.pole.find((p): p is TypPoleFotek => p.typ === "fotky");
  const prvni = fotky && fotkyPole(obsah, fotky)[0];
  return (
    <Link href={`/admin/web?sekce=${sekce.id}`} className="web-cast">
      {prvni ? <Nahledek fotka={prvni} zaklad={web.zakladFotek} pomer="1 / 1" /> : <span className="web-cast-text" aria-hidden>Aa</span>}
      <span>
        <strong>{sekce.nazev}</strong>
        <small>{sekce.popis}</small>
        {zmenena && <span className="badge badge-gilt">nezveřejněno</span>}
      </span>
    </Link>
  );
}

function FormularSekce({
  sekce,
  web,
  obsah,
  odebrane,
  chyby,
  anglicky,
  onAnglicky,
}: {
  sekce: Sekce;
  web: StavWebu;
  obsah: Obsah;
  odebrane: FotkaObsahu[];
  chyby: Record<string, string>;
  anglicky: boolean;
  onAnglicky: (a: boolean) => void;
}) {
  const texty = sekce.pole.filter((p): p is PoleTextu => p.typ === "text");
  const skupiny = [...new Set(texty.map((p) => p.skupina))];
  const maPopisky = sekce.pole.some((p) => p.typ === "fotky" && (p.popisek || p.popisObrazku));

  // Nabídka fotek k opakovanému použití. Stejná fotka se bere z místa, kde má
  // nejnovější popisek a výřez: právě odebraná, rozepsaná, na webu, z kódu.
  const knihovna = useMemo(() => {
    const vse = new Map<string, FotkaObsahu>();
    const pridej = (f: FotkaObsahu) => void (vse.has(f.src) || vse.set(f.src, f));
    odebrane.forEach(pridej);
    for (const o of [obsah, web.obsah]) {
      for (const pole of SEKCE.flatMap((s) => s.pole)) if (pole.typ === "fotky") fotkyPole(o, pole).forEach(pridej);
    }
    FOTKY_Z_KODU.forEach(pridej);
    return [...vse.values()];
  }, [web.obsah, obsah, odebrane]);

  return (
    <div className="web-formular">
      {(texty.length > 0 || maPopisky) && (
        <label className="check" style={{ marginBottom: "1rem" }}>
          <input type="checkbox" checked={anglicky} onChange={(e) => onAnglicky(e.target.checked)} />
          Ukázat i angličtinu
        </label>
      )}

      {sekce.pole.map((pole) => {
        if (pole.typ === "fotky") {
          return (
            <Card key={pole.klic}>
              <PoleFotek
                pole={pole}
                fotky={fotkyPole(obsah, pole)}
                naWebu={fotkyPole(web.obsah, pole)}
                zaklad={web.zakladFotek}
                knihovna={knihovna}
                anglicky={anglicky}
                chyba={chyby[pole.klic]}
              />
            </Card>
          );
        }
        if (pole.typ === "hodiny") {
          return (
            <Card key={pole.klic}>
              <PoleHodin hodnota={hodinyPole(obsah)} naWebu={hodinyPole(web.obsah)} chyba={chyby[pole.klic]} onZmena={(h) => zmenPole(pole, h)} />
            </Card>
          );
        }
        return null;
      })}

      {sekce.id === "google" && (
        <Card title="Jak to ukáže Google">
          <UkazkaGoogle obsah={obsah} />
        </Card>
      )}

      {skupiny.map((skupina) => (
        <Card key={skupina ?? ""} title={skupina}>
          <div className="stack">
            {texty
              .filter((p) => p.skupina === skupina)
              .map((pole) => (
                <DvojiText
                  key={pole.klic}
                  popis={pole.popis}
                  hodnota={textPole(obsah, pole)}
                  naWebu={textPole(web.obsah, pole)}
                  anglicky={anglicky}
                  radky={pole.radky}
                  napoveda={pole.napoveda}
                  chyba={chyby[pole.klic]}
                  onZmena={(d) => zmenPole(pole, d)}
                />
              ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
