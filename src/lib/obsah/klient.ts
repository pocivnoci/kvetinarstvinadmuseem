"use client";

import { stejne, type KPrekladu } from "./sloz";
import type { Obsah, StavWebu, Verze } from "./typy";

/** Volání redakce z prohlížeče, příprava fotek a odkládání rozepsaných změn. */

/** K téhle hlášce se přidává odkaz na přihlášení (Chyba.tsx). */
export const PRIHLASENI_VYPRSELO = "Přihlášení vypršelo. Přihlaste se znovu, rozepsané změny tu zůstanou.";

export class ChybaApi extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Co je potřeba opravit, po polích. */
    readonly chyby: Record<string, string> = {}
  ) {
    super(message);
  }
}

async function api<T>(cesta: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin/web${cesta}`, { cache: "no-store", ...init });
  } catch {
    throw new ChybaApi("Server je teď nedostupný. Zkontrolujte připojení a zkuste to znovu.", 0);
  }
  const json = (await res.json().catch(() => ({}))) as T & { error?: string; chyby?: Record<string, string> };
  if (!res.ok) {
    throw new ChybaApi(
      res.status === 401 ? PRIHLASENI_VYPRSELO : json.error ?? `Server odpověděl chybou ${res.status}.`,
      res.status,
      json.chyby
    );
  }
  return json;
}

const post = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const webApi = {
  nacti: () => api<StavWebu>(""),
  zverejni: (verze: number, obsah: Obsah) => api<Pick<StavWebu, "verze" | "ulozenoAt" | "obsah">>("", post({ verze, obsah })),
  seznamVerzi: () => api<{ verze: Verze[] }>("?seznam=1").then((r) => r.verze),
  obsahVerze: (verze: number) => api<{ obsah: Obsah }>(`?verze=${verze}`).then((r) => r.obsah),
  nahrajFotku: (jpeg: Blob) => api<{ src: string }>("/foto", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: jpeg }).then((r) => r.src),
  preloz: (texty: KPrekladu[]) => api<{ texty: { id: string; en: string }[] }>("/preklad", post({ texty })).then((r) => r.texty),
};

/* ── Fotky ─────────────────────────────────────────────────────────── */

/** Na web stačí delší strana 2000 px; víc by stránku jen zpomalilo. */
const MAX_STRANA = 2000;
const MIN_STRANA = 600;
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Fotku zmenší a vždycky znovu uloží jako JPG. Tím se z ní ztratí i údaje
 * z telefonu, hlavně poloha, kde byla vyfocená. Otevírá se přes <img>: ten
 * v Safari umí HEIC z iPhonu a ctí otočení.
 */
export async function pripravFotku(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error("prohlížeč ji neumí otevřít. Pošlete ji jako JPG, nebo ji nahrajte přímo z telefonu.");
    });
    const [w, h] = [img.naturalWidth, img.naturalHeight];
    if (Math.max(w, h) < MIN_STRANA) throw new Error("je moc malá a na webu by byla rozmazaná. Nahrajte původní fotku, ne náhled.");
    const m = Math.min(1, MAX_STRANA / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.round(w * m);
    c.height = Math.round(h * m);
    const ctx = c.getContext("2d")!;
    // Průhledné PNG by jinak mělo černé pozadí.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    for (const kvalita of [0.86, 0.7]) {
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", kvalita));
      if (blob && blob.size <= MAX_BYTES) return blob;
    }
    throw new Error("se nepodařilo zmenšit.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ── Rozepsané změny ───────────────────────────────────────────────── */

/**
 * Nezveřejněné změny se průběžně odkládají do prohlížeče: telefon umí
 * stránku zavřít, sotva se přepne do fotek. Ukládá se i podoba webu, ze
 * které se vycházelo, aby šly přenést, když web mezitím upraví někdo jiný.
 */
const KLIC = "knm-web-rozpracovano-v1";

type Rozpracovano = { verze: number; zaklad: Obsah; obsah: Obsah };

/** Která záložka změny odložila. Záložka beze změn nesmí smazat cizí. */
const ZALOZKA = Math.random().toString(36).slice(2);

export function odlozRozpracovane(r: Rozpracovano) {
  try {
    if (!stejne(r.zaklad, r.obsah)) localStorage.setItem(KLIC, JSON.stringify({ ...r, zalozka: ZALOZKA }));
    else if (JSON.parse(localStorage.getItem(KLIC) ?? "{}").zalozka === ZALOZKA) localStorage.removeItem(KLIC);
  } catch {
    // Plné nebo zakázané úložiště: změny drží aspoň otevřená stránka.
  }
}

export function nactiRozpracovane(): Rozpracovano | null {
  try {
    const r = JSON.parse(localStorage.getItem(KLIC) ?? "null") as Rozpracovano | null;
    return r && typeof r.verze === "number" && r.zaklad && r.obsah ? r : null;
  } catch {
    return null;
  }
}
