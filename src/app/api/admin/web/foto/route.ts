import { NextResponse } from "next/server";
import { ulozFotku } from "@/lib/obsah/db";
import { chyba, chybovaOdpoved, vyzadujRedakci } from "@/lib/obsah/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Vercel pustí v požadavku 4,5 MB. Prohlížeč posílá zmenšený JPG, běžně pod 1 MB. */
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Nahraje fotku na web. Prohlížeč ji předtím zmenší a převede na JPG
 * (pripravFotku v klient.ts) — tím z ní zmizí i poloha z GPS. Na webu se
 * ukáže, až ji někdo použije a zveřejní.
 */
export async function POST(req: Request) {
  const denied = await vyzadujRedakci();
  if (denied) return denied;

  const data = Buffer.from(await req.arrayBuffer());
  if (data.length > MAX_BYTES) return chyba("Fotka je moc velká.", 413);
  // Opravdový typ podle obsahu, ne podle hlavičky.
  if (!(data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff)) return chyba("Tohle není fotka ve formátu JPG.", 415);

  try {
    return NextResponse.json({ src: await ulozFotku(data) });
  } catch (e) {
    return chybovaOdpoved(e);
  }
}
