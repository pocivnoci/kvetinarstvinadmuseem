import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/admin/db";
import { requireAdmin } from "@/lib/admin/guard";
import { ChybiMigrace } from "./db";

/**
 * Přihlášený admin a nastavená databáze. Volá každá routa redakce jako
 * první věc — middleware /api nechrání.
 */
export async function vyzadujRedakci(): Promise<NextResponse | null> {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (isDbConfigured()) return null;
  return chyba("Úprava webu potřebuje databázi. Nastavte SUPABASE_URL a SUPABASE_SECRET_KEY a nasaďte web znovu.", 503);
}

export function chyba(error: string, status: number, extra: object = {}) {
  return NextResponse.json({ error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });
}

export function chybovaOdpoved(e: unknown) {
  if (e instanceof ChybiMigrace) return chyba(e.message, 503);
  console.error("Redakce webu:", e);
  return chyba("Databáze teď neodpovídá. Nic se neztratilo, zkuste to za chvíli znovu.", 502);
}
