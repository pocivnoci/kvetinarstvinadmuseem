/**
 * Fotky nahrané v adminu leží ve veřejném bucketu v Supabase. Zmenšovač
 * obrázků smí sahat jen tam: adresa projektu se bere ze SUPABASE_URL, která
 * proto musí být nastavená už při buildu. Bez ní web běží dál, jen s fotkami
 * z kódu.
 */
function fotkyZAdminu() {
  const adresa = process.env.SUPABASE_URL?.trim();
  if (!adresa) return [];
  if (!URL.canParse(adresa)) throw new Error("SUPABASE_URL má být celá adresa projektu včetně https://.");
  const { protocol, hostname, port } = new URL(adresa);
  return [
    {
      protocol: protocol === "http:" ? "http" : "https",
      hostname,
      port,
      pathname: "/storage/v1/object/public/web-fotky/**",
    },
  ];
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: fotkyZAdminu(),
  },
};

export default nextConfig;
