-- ════════════════════════════════════════════════════════════════════
--  Redakce webu — texty, fotky a otevírací doba upravené v adminu
--
--  Výchozí podoba webu zůstává v kódu (src/lib/i18n). Tady je jen to,
--  co se od ní liší. Prázdná tabulka = web přesně podle kódu.
--
--  Každé zveřejnění přidá nový řádek s celým obsahem úprav a web ukazuje
--  ten s nejvyšším číslem. Nic se nepřepisuje ani nemaže, takže se dá
--  vrátit ke každé starší podobě. Číslo verze je zároveň pojistka proti
--  souběhu: dva lidé nezveřejní tutéž verzi, druhému zápis neprojde.
--
--  Úpravy nejsou v dokumentu adminu (load_admin_doc / save_admin_doc).
--  Ten se ukládá celý najednou a co v něm není, to smaže; navíc ho
--  veřejný web nemá co číst, jsou v něm zákazníci a peníze.
--
--  Čísla 0008 a 0009 jsou schválně vynechaná: patří rozpracovaným větvím
--  (Wolt API a hotové kytice). Tahle migrace nezávisí na žádné z nich.
--
--  Bezpečnost jako zbytek databáze: RLS bez politik, přístup jen tajným
--  klíčem ze serveru. Fotky jsou naopak ve veřejném bucketu — jsou na
--  webu, vidět je má každý. Nahrát nebo smazat je smí jen server.
-- ════════════════════════════════════════════════════════════════════

create table public.web_obsah (
  verze      integer primary key check (verze > 0),
  ulozeno_at timestamptz not null default now(),
  -- Čeho se změna týkala, do seznamu verzí: „Galerie, Náš příběh".
  popis      text not null default '',
  -- Klíč je cesta ve slovníku webu, třeba „ABOUT.title".
  obsah      jsonb not null check (jsonb_typeof(obsah) = 'object')
);

alter table public.web_obsah enable row level security;

-- Server smí verze číst a přidávat. Měnit a mazat je nesmí ani on.
revoke all on public.web_obsah from public, anon, authenticated, service_role;
grant select, insert on public.web_obsah to service_role;

-- Na čistém Postgresu (testy) schéma storage není — tam se bucket přeskočí.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('web-fotky', 'web-fotky', true, 5 * 1024 * 1024, array['image/jpeg'])
    on conflict (id) do update set
      public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
  end if;
end $$;
