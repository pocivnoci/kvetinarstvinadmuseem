import type { MetadataRoute } from "next";
import { posledniZmena } from "@/lib/obsah/verejny";
import { SITE } from "@/lib/site";

export const revalidate = 600;

/**
 * lastModified je den poslední změny v adminu. Dokud tam nikdo nic
 * nezměnil, chybí: datum, které se hýbe samo, přestane Google brát vážně.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const languages = {
    cs: `${SITE.url}/`,
    en: `${SITE.url}/en`,
    "x-default": `${SITE.url}/`,
  };
  const zmeneno = await posledniZmena().catch(() => null);
  const spolecne = { ...(zmeneno ? { lastModified: zmeneno } : {}), changeFrequency: "weekly" as const, alternates: { languages } };

  return [
    { url: `${SITE.url}/`, priority: 1, ...spolecne },
    { url: `${SITE.url}/en`, priority: 0.8, ...spolecne },
  ];
}
