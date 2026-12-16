import { NextResponse } from "next/server";
import { obsahVerze, posledniVerze, prekresliWeb, pridejVerzi, seznamVerzi, zakladFotek } from "@/lib/obsah/db";
import { chyba, chybovaOdpoved, vyzadujRedakci } from "@/lib/obsah/guard";
import { nazvySekci } from "@/lib/obsah/sekce";
import { hodinyPole, over, zmeny } from "@/lib/obsah/sloz";
import type { StavWebu } from "@/lib/obsah/typy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Celý obsah má pár desítek kB; tohle je jen pojistka. */
const MAX_ZNAKU = 400_000;

function precti(telo: string): { verze?: unknown; obsah?: unknown } | null {
  try {
    return JSON.parse(telo);
  } catch {
    return null;
  }
}

/**
 * Bez parametrů: poslední zveřejněná podoba webu.
 * ?seznam=1   seznam verzí, od nejnovější
 * ?verze=12   obsah jedné starší verze (0 = původní web z kódu)
 * ?hodiny=1   jen otevírací doba (do zpráv zákazníkům)
 */
export async function GET(req: Request) {
  const denied = await vyzadujRedakci();
  if (denied) return denied;
  const q = new URL(req.url).searchParams;
  try {
    if (q.has("seznam")) return NextResponse.json({ verze: await seznamVerzi() });

    if (q.has("verze")) {
      const cislo = Number(q.get("verze"));
      if (!Number.isInteger(cislo) || cislo < 0) return chyba("Neplatné číslo verze.", 400);
      const raw = cislo === 0 ? {} : await obsahVerze(cislo);
      return raw === null ? chyba("Tahle verze neexistuje.", 404) : NextResponse.json({ obsah: over(raw).obsah });
    }

    const p = await posledniVerze();
    if (q.has("hodiny")) return NextResponse.json({ hodiny: hodinyPole(over(p?.obsah).obsah) });
    return NextResponse.json({
      verze: p?.verze ?? 0,
      ulozenoAt: p?.ulozenoAt ?? null,
      obsah: over(p?.obsah).obsah,
      zakladFotek: zakladFotek(),
      preklad: Boolean(process.env.GEMINI_API_KEY),
    } satisfies StavWebu);
  } catch (e) {
    return chybovaOdpoved(e);
  }
}

/**
 * Zveřejní obsah jako novou verzi. `verze` je číslo, ze kterého admin
 * vycházel — když mezitím zveřejnil někdo jiný, nic se neuloží a admin si
 * úpravy přenese na jeho podobu.
 */
export async function POST(req: Request) {
  const denied = await vyzadujRedakci();
  if (denied) return denied;

  const telo = await req.text();
  if (telo.length > MAX_ZNAKU) return chyba("Textů je na jedno uložení moc.", 413);
  const b = precti(telo);
  if (!b || !Number.isInteger(b.verze) || typeof b.obsah !== "object" || b.obsah === null || Array.isArray(b.obsah)) {
    return chyba("Neplatný požadavek.", 400);
  }

  const { obsah, chyby } = over(b.obsah);
  if (Object.keys(chyby).length) return chyba("Něco je potřeba opravit, než to půjde na web.", 422, { chyby });

  // Web se překreslí i tady. Předchozí pokus totiž mohl projít a jen se
  // ztratila odpověď databáze — web by pak zůstal ve staré podobě.
  const mezitim = async () => {
    await prekresliWeb();
    return chyba("Web mezitím upravil někdo jiný.", 409);
  };
  try {
    const p = await posledniVerze();
    if ((p?.verze ?? 0) !== b.verze) return await mezitim();
    const klice = zmeny(over(p?.obsah).obsah, obsah);
    if (!klice.length) {
      await prekresliWeb();
      return NextResponse.json({ verze: p?.verze ?? 0, ulozenoAt: p?.ulozenoAt ?? null, obsah });
    }

    const nova = await pridejVerzi((b.verze as number) + 1, obsah, nazvySekci(klice).join(", "));
    if (!nova) return await mezitim();
    await prekresliWeb();
    return NextResponse.json({ verze: nova.verze, ulozenoAt: nova.ulozenoAt, obsah });
  } catch (e) {
    return chybovaOdpoved(e);
  }
}
