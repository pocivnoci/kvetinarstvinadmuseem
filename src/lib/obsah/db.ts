import { createHash } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { config } from "@/lib/admin/db";
import type { Obsah, Verze } from "./typy";

/**
 * Verze obsahu webu v databázi a nahrané fotky ve Storage.
 * Jen ze serveru, tajným klíčem — stejně jako src/lib/admin/db.ts.
 */

const BUCKET = "web-fotky";

/** Značka v mezipaměti Nextu. Zveřejnění ji zneplatní a web se překreslí. */
const ZNACKA = "obsah-webu";

/** Tabulka nebo bucket v databázi ještě není. */
export class ChybiMigrace extends Error {
  constructor() {
    super("V databázi ještě není redakce webu. Pusťte migraci supabase/migrations/0010_obsah_webu.sql.");
  }
}

function pripojeni() {
  const c = config();
  if (!c) throw new Error("Databáze není nastavená.");
  return { url: c.url, hlavicky: { apikey: c.key, Authorization: `Bearer ${c.key}` } };
}

/** Pod touhle adresou jsou nahrané fotky veřejně. Prázdné, když databáze není. */
export function zakladFotek(): string {
  const c = config();
  return c ? `${c.url}/storage/v1/object/public/${BUCKET}` : "";
}

type Radek = { verze: number; ulozeno_at: string; popis: string; obsah: unknown };

async function tabulka(dotaz: string, init: RequestInit = {}): Promise<Radek[]> {
  const { url, hlavicky } = pripojeni();
  const res = await fetch(`${url}/rest/v1/web_obsah${dotaz}`, {
    cache: "no-store",
    ...init,
    headers: { ...hlavicky, ...init.headers },
  });
  if (res.ok) return (await res.json()) as Radek[];
  const detail = await res.text();
  if (/PGRST205|42P01/.test(detail)) throw new ChybiMigrace();
  throw Object.assign(new Error(`Databáze (${res.status}): ${detail.slice(0, 300)}`), { status: res.status });
}

const proAdmin = (r: Radek) => ({ verze: r.verze, ulozenoAt: r.ulozeno_at, popis: r.popis });

const POSLEDNI = "order=verze.desc&limit=1";

/** Poslední zveřejněná verze. null = web zatím nikdo neupravil. */
export async function posledniVerze(): Promise<(Verze & { obsah: unknown }) | null> {
  const [r] = await tabulka(`?select=*&${POSLEDNI}`);
  return r ? { ...proAdmin(r), obsah: r.obsah } : null;
}

export async function obsahVerze(verze: number): Promise<unknown | null> {
  const [r] = await tabulka(`?select=*&verze=eq.${verze}`);
  return r?.obsah ?? null;
}

export async function seznamVerzi(): Promise<Verze[]> {
  return (await tabulka("?select=verze,ulozeno_at,popis&order=verze.desc&limit=50")).map(proAdmin);
}

/** Přidá verzi. null = tohle číslo už někdo zveřejnil dřív. */
export async function pridejVerzi(verze: number, obsah: Obsah, popis: string): Promise<Verze | null> {
  try {
    const [r] = await tabulka("", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ verze, obsah, popis }),
    });
    return proAdmin(r);
  } catch (e) {
    if ((e as { status?: number }).status === 409) return null;
    throw e;
  }
}

type ProWeb = { obsah: unknown; zmeneno: string | null };

/** Dotaz pro web. Web na databázi nečeká dlouho — radši ukáže, co už má. */
async function posledniObsah(): Promise<ProWeb> {
  // Bez „no-store": uvnitř unstable_cache se dotaz neukládá tak jako tak
  // a výslovné no-store tam Next 14 při statickém kreslení odmítne.
  const [r] = await tabulka(`?select=obsah,ulozeno_at&${POSLEDNI}`, { cache: undefined, signal: AbortSignal.timeout(4000) });
  return { obsah: r?.obsah ?? {}, zmeneno: r?.ulozeno_at ?? null };
}

/**
 * Obsah pro veřejný web, přes mezipaměť Nextu. Po zveřejnění ho hned
 * zneplatní revalidateTag; obnova po deseti minutách je pojistka, kdyby se
 * zveřejnilo odjinud (třeba z náhledového nasazení, to má mezipaměť vlastní).
 *
 * Schválně unstable_cache, ne fetch s revalidate: prošlý záznam vrátí hned
 * a obnoví ho na pozadí, takže výpadek databáze web nepozná. Samotný fetch
 * by u prošlého záznamu zahodil i časový limit a stránka by visela.
 */
const cerstvy = unstable_cache(posledniObsah, ["obsah-webu"], { tags: [ZNACKA], revalidate: 600 });

/**
 * Záloha: poslední zveřejněná podoba pro případ, že databáze vypadne dřív,
 * než se web po zveřejnění překreslí. Plní ji prekresliWeb(), web po ní
 * sáhne, až když čerstvý dotaz selže.
 *
 * Platí jedinou vteřinu, ale prošlý záznam unstable_cache pořád vrací a jen
 * ho na pozadí zkusí obnovit. Vteřina znamená, že ji každé zveřejnění
 * přepíše a stránka nakreslená ze zálohy se brzy zkusí nakreslit znovu.
 * Značku mít nesmí: Next zneplatňuje značky až na konci požadavku, takže by
 * zveřejnění smazalo zálohu, kterou právě uložilo.
 */
const zaloha = unstable_cache(posledniObsah, ["obsah-webu-zaloha"], { revalidate: 1 });

export async function obsahProWeb(): Promise<ProWeb> {
  try {
    return await cerstvy();
  } catch (e) {
    if (e instanceof ChybiMigrace) throw e;
    const z = await zaloha().catch(() => null);
    if (!z) throw e;
    console.error("Redakce webu: databáze neodpověděla, web ukazuje zálohu.", e);
    return z;
  }
}

/** Po zveřejnění: uloží zálohu a řekne Nextu, ať web nakreslí znovu. */
export async function prekresliWeb(): Promise<void> {
  await zaloha().catch(() => undefined);
  revalidateTag(ZNACKA);
}

/**
 * Uloží fotku a vrátí její jméno. Jméno je otisk obsahu: stejná fotka se
 * neuloží dvakrát a soubor se pod stejným jménem nikdy nezmění, takže ho
 * prohlížeče můžou držet napořád. Fotky se nemažou — odkazují na ně
 * starší verze webu.
 */
export async function ulozFotku(jpeg: Buffer): Promise<string> {
  const jmeno = `${createHash("sha256").update(jpeg).digest("hex").slice(0, 32)}.jpg`;
  const { url, hlavicky } = pripojeni();
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${jmeno}`, {
    method: "POST",
    headers: { ...hlavicky, "Content-Type": "image/jpeg", "Cache-Control": "max-age=31536000", "x-upsert": "true" },
    body: new Uint8Array(jpeg),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text();
    if (/bucket not found/i.test(detail)) throw new ChybiMigrace();
    throw new Error(`Fotku se nepodařilo uložit (${res.status}): ${detail.slice(0, 200)}`);
  }
  return jmeno;
}
