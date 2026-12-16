"use client";

import { POLE, type PoleTextu } from "@/lib/obsah/sekce";
import { textPole } from "@/lib/obsah/sloz";
import type { Obsah } from "@/lib/obsah/typy";
import { SITE } from "@/lib/site";

const NADPIS = POLE.get("SEO.title") as PoleTextu;
const POPIS = POLE.get("SEO.description") as PoleTextu;

/** Delší text Google utne zhruba takhle; přesná délka se liší podle zařízení. */
const zkrat = (t: string, max: number) => (t.length > max ? `${t.slice(0, max).replace(/\s+\S*$/, "")}…` : t);

/** Přibližná podoba výsledku hledání, ať je vidět, co se z textů vejde. */
export function UkazkaGoogle({ obsah }: { obsah: Obsah }) {
  return (
    <div className="web-google">
      <span>{SITE.url.replace("https://", "")}</span>
      <strong>{zkrat(textPole(obsah, NADPIS).cs, 60)}</strong>
      <p>{zkrat(textPole(obsah, POPIS).cs, 155)}</p>
    </div>
  );
}
