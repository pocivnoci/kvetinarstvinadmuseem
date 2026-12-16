# Květiny nad museem

Web rodinného květinářství na Vinohradské 6 v Praze. Next.js 14 (App Router),
dvojjazyčně česky a anglicky, styly přes CSS proměnné v `src/app/globals.css`.

```bash
npm run dev     # vývoj
npm run build   # produkční build
npm run qr      # QR kódy pro /odkazy do public/qr/
npm test        # testy redakce webu a otevírací doby
```

## Stránka /odkazy

Vlastní náhrada Linktree — cíl QR kódů z vizitek a samolepek a odkazu
z Instagram bia. Do sitemapy nepatří a má `noindex, follow`, aby
nekonkurovala homepage.

### Jak upravit odkazy

Vše je v jediném souboru **`src/data/odkazy.ts`**, do komponenty se nesahá:

1. **Přidat odkaz** — zkopíruj blok `{ id, label, sublabel, href, icon, enabled, order }` a dej mu vlastní `id` a `order`.
2. **Vypnout odkaz** — přepiš `enabled: true` na `enabled: false`; řádek zůstane v souboru, jen se nezobrazí.
3. **Přeskládat pořadí** — změň číslo v `order` (řadí se vzestupně odshora dolů).

Texty kolem odkazů (název, věta pod logem, adresa, patička) jsou ve stejném
souboru v `ODKAZY_PAGE`. Otevírací doba se bere z adminu (Web → Otevírací doba).

### Měření

`NEXT_PUBLIC_META_PIXEL_ID` — ID Meta Pixelu. Když proměnná chybí, pixel se
prostě nenačte a stránka funguje dál.

Na webu neběží žádná consent platforma, takže se souhlas řeší přímo na
/odkazy: pixel se načte až po kliknutí na „Souhlasím“, volba se pamatuje
v localStorage. Bez souhlasu se nenačítá žádný skript třetí strany.

Odkazy dostávají UTM automaticky podle `id` položky
(`utm_source=odkazy`, `utm_medium=linkpage`, `utm_campaign=<id>`).
Stránka navíc čte `?src=` s hodnotami `vizitka`, `samolepka`, `ig`, `wolt`
a propisuje ji do `utm_content` i do pixel eventů — díky tomu je vidět,
který nosič lidi přivedl.

### Odkaz do Instagram bia

```
https://kvetinynadmuseem.cz/odkazy?src=ig
```

Vkládá se ručně v aplikaci Instagram → Upravit profil → Odkazy.

### QR kódy

```bash
npm run qr                                   # 40 mm @ 300 DPI, SVG i PNG
QR_SIZE_MM=25 QR_DPI=600 npm run qr          # jiná velikost nebo rozlišení
```

## Admin pro floristku — /admin

Interní nástroj pro provoz krámu, jen česky, chráněný heslem. Běží na
stejném webu (`kvetinynadmuseem.cz/admin`), na mobilu má spodní lištu se
záložkami, na počítači boční navigaci.

### Co umí

| Sekce | K čemu |
|---|---|
| **Přehled** | Dnešní objednávky, příštích 7 dní, kdo má svátek, blížící se velké dny (Valentýn, Den matek…), zákazníci s blížícím se svátkem/narozeninami, tržba za měsíc. Připomene otevírací den (po–pá mimo státní svátky, poslední 2 týdny), kde chybí zapsaná tržba — buď ji doplnit, nebo kliknout „bylo zavřeno" (zapíše se nulová tržba s poznámkou). |
| **Objednávky** | Kytice na objednávku: zákazník, vyzvednutí / rozvoz s adresou, termín, příležitost, popis kytice, text na kartičku, cena, záloha, stav (nová → potvrzená → v přípravě → hotová → předaná). Hledání a filtry. Příležitost není předvybraná, musí se zvolit. Bez ceny formulář upozorní; od 1 500 Kč připomene zálohu a nabídne doplnit polovinu. |
| **Tisk** | Průvodka pro dílnu / kurýra a kartička s přáním, každá na vlastní stránce (`/admin/objednavky/<id>/tisk`). |
| **Kalendář** | Týdenní přehled objednávek se svátky a květinovými dny, šipkami po týdnech. |
| **Peníze — Měsíc** | Denní tržby (hotovost, karta, ostatní, Nesnězeno) do jednoho formuláře. Prodej přes Nesnězeno.cz má vlastní kolonku — nepřipočítávat ho ke kartě ani k ostatním. Sloupcový graf dnů, průměr na otevřený den, nejsilnější den. Měsíční příjmy, výdaje a zisk se počítají samy. Rozpad výdajů po kategoriích. Export tržeb i faktur do CSV pro účetní. |
| **Peníze — Výplata** | Kolik si majitelka chce měsíčně brát a kolik si opravdu vyplatila (výplata za měsíc, kdy převedeno). Hlavní číslo: **kolik smí tento týden utratit ve velkoobchodě**, aby na výplatu zbylo. Pruh „jak se dělí každých 100 Kč tržby“ (nájem a provoz → výplata → zboží), srovnání se skutečností z faktur a **skutečná přirážka** — kolik korun tržby se udělalo z koruny utracené za zboží, proti přirážce z Nastavení. Limit je i na Přehledu. |
| **Peníze — Faktury** | Přijaté (výdaj) i vydané (příjem) faktury: protistrana, číslo, vystaveno, splatnost, částka, kategorie, zaplaceno. Filtry na nezaplacené a po splatnosti, součty „dluží nám“ a „dlužíme“. Tlačítko **Načíst z fotky / PDF** fakturu vyfocenou mobilem nebo PDF z e-mailu přečte (Gemini Flash-Lite) a předvyplní formulář — dodavatele, číslo, data, částku k úhradě včetně DPH i kategorii; uloží se až po kontrole. Upozorní, když stejná faktura už v seznamu je. Potřebuje `GEMINI_API_KEY` (viz `.env.example`). |
| **Peníze — Rok** | Příjmy a výdaje po měsících v grafu i tabulce, zisk a marže za rok, srovnání se stejným obdobím loni. |
| **Zákazníci** | Zakládají se sami z objednávek. Poznámky (oblíbené květiny, alergie), jméno pro svátek a narozeniny — admin pak připomene 14 dní předem. Historie objednávek, tlačítka Zavolat / WhatsApp. |
| **Kalkulačka kytice** | Materiál v nákupu × marže + práce + obal, DPH, zaokrouhlení. Nákupní ceny se zadávají bez DPH tak, jak jsou na faktuře z velkoobchodu — krám není plátce, takže kalkulačka DPH (výchozí 21 %) připočte sama a nemusí se dopočítávat z hlavy; zaškrtávátko nad tabulkou to pro jednu kytici vypne. Jedním klikem založí objednávku s vypočtenou cenou. |
| **Svátky a sezóna** | Český kalendář jmen s hledáním, klíčové květinové dny roku (pohyblivé svátky se počítají — Velikonoce, Den matek, advent…), s tipy co objednat a kolik dní předem. |
| **Web: texty a fotky** | Texty, fotky a otevírací doba na veřejném webu, česky i anglicky. Náhled před zveřejněním, návrat ke starší podobě. Podrobně níž v [Redakce webu](#redakce-webu). |
| **Nastavení** | Výchozí marže, DPH na prodej a DPH v nákupu, paušály; export a import zálohy (JSON); ukázková data; smazání. |

Sklad admin schválně nemá. U krámu, kde se zboží otočí za pár dní,
bylo počítání kusů víc práce, než kolik přineslo. Kolik zboží se cestou
ztratí (uvadne, vyhodí se, prodá se levněji), ukazuje skutečná přirážka
na Výplatě, spočítaná jen z tržeb a faktur. Data skladu ze starších
záloh a tabulka `stock` v databázi zůstávají, jen je nic nezobrazuje.

### Jak se počítá, kolik smí jít na zboží

Výplata se odečítá **před** zbožím, ne až z toho, co zbude:

```
typická tržba      = průměr posledních 3 celých měsíců s příjmem
na zboží (Kč/měs.) = typická tržba − pravidelné výdaje − ostatní faktury − výplata
podíl zboží        = to celé ÷ typická tržba, nejvýš 1 ÷ přirážka (2,5× → 40 %)
limit na týden     = průměrná týdenní tržba za 4 týdny × podíl zboží
utraceno           = přijaté faktury za zboží vystavené od pondělí
```

Zboží jsou kategorie *Nákup květin*, *Nákup zboží a doplňků* a *Obaly
a stuhy* (`GOODS_CATEGORIES` v `types.ts`). Týdny bez tržby (dovolená) se
do průměru nepočítají. Strop 1 ÷ přirážka je tam proto, že víc zboží, než
se za tu přirážku prodá, zůstane ležet — co zbude nad něj, admin ukáže jako
prostor pro vyšší výplatu nebo rezervu.

Výplata sobě **není výdaj**: zisk se jí nemění. Tabulka po měsících
ukazuje zisk, kolik z něj šlo majitelce a kolik zůstalo v krámu.

### Redakce webu

`/admin/web` — floristka si sama mění, co je na hlavní stránce.

```
vybrat část webu → změnit texty nebo fotky → Náhled → Zveřejnit
```

- **Nic nejde na web samo.** Změny ze všech částí se sbírají dole v liště
  a na web jdou najednou tlačítkem **Zveřejnit**, do pár vteřin. Rozepsané
  změny drží prohlížeč, takže přežijí i zavření stránky, ale jen na tom
  zařízení, kde vznikly.
- **Náhled** je opravdová stránka s rozepsanými změnami, ne obrázek.
- **Fotky** se vybírají z telefonu, klidně víc najednou. Prohlížeč je zmenší
  na 2000 px a převede na JPG, čímž z nich zmizí i poloha z GPS. U každé
  jde změnit popisek, pořadí a místo, které má zůstat vidět po oříznutí.
- **Angličtina:** při zveřejnění se změněné texty přeloží (Gemini, stejný
  `GEMINI_API_KEY` a model jako faktury). Překlad jde přepsat po zaškrtnutí
  „Ukázat i angličtinu“. Bez klíče nebo při výpadku se dá zveřejnit jen
  čeština; admin si pamatuje, kterým textům angličtina neodpovídá.
- **Otevírací doba** je jedna tabulka po dnech. Skládá se z ní kontakt,
  proužek pod úvodem, `/odkazy`, `/llms.txt`, data pro Google, zpráva „kytice
  je hotová“ i tečka „právě otevřeno“. Mapy Google (Profil firmy) se mění zvlášť.
- **Starší verze:** každé zveřejnění je nová verze a žádná se nemaže.
  Načtená starší verze jde na web zase až tlačítkem Zveřejnit.
- **Dva lidé najednou:** když mezitím zveřejnil někdo jiný, nic se nepřepíše.
  Rozepsané změny se spojí s jeho podobou (fotky po jedné, otevírací doba po
  dnech) a zveřejní se znovu. Když oba změnili tentýž text, platí ten
  rozepsaný a admin napíše, kde to je.

**Co v adminu změnit nejde:** telefon, e-mail a adresa (`src/lib/site.ts`),
název v úvodu, menu, drobné popisky tlačítek a odkazy na `/odkazy`.

**Jak to funguje.** Výchozí texty a fotky zůstávají v kódu
(`src/lib/i18n/cs.ts`, `en.ts`). Tabulka `web_obsah` drží jen to, co se od
nich liší, pod klíčem, který je cestou ve slovníku (`ABOUT.title`). Text
upravený v adminu má přednost před kódem; co v adminu nikdo nezměnil, se dál
mění v kódu. Co jde upravit a s jakými limity, určuje jediná tabulka
`src/lib/obsah/sekce.ts`, podle ní se kreslí formulář i kontroluje uložení.

**Web na databázi nestojí.** Stránka je statická, texty jsou v mezipaměti
a zveřejnění je zneplatní. Když databáze neodpovídá, web ukazuje poslední
známou podobu. Bez databáze nebo bez migrace `0010` ukáže texty z kódu.

**Nasazení:** pustit migraci `0010_obsah_webu.sql` (založí tabulku i veřejný
bucket `web-fotky`) a zkontrolovat `supabase/kontrola.sql`. Na pořadí s webem
nezáleží: dokud migrace chybí, web ukazuje texty z kódu a redakce jen napíše,
co je potřeba pustit. `SUPABASE_URL` musí být nastavená už při buildu, podle ní se
povolí zmenšování nahraných fotek. Čísla 0008 a 0009 patří rozpracovaným
větvím, tahle část na nich nezávisí.

### SEO a AI vyhledávače

- **Adresa webu je s `www`** (`SITE.url`). Bez `www` jen přesměrovává, takže
  canonical, hreflang, sitemap i data pro Google musí mít `www`.
- **Data pro Google** (`src/lib/seo.ts`) se skládají z textů na stránce: ceny
  z karet nabídky, otevírací doba, časté dotazy, fotky. Nic v nich není, co by
  na stránce nebylo vidět — to je pravidlo Googlu.
- **`/llms.txt`** (`src/app/llms.txt/route.ts`) popisuje krámek pro ChatGPT,
  Perplexity a spol., taky z aktuálních textů.
- **`sitemap.xml`** uvádí datum poslední změny v adminu.
- **Google Search Console:** vlastnictví `https://www.kvetinynadmuseem.cz/`
  drží soubor `public/google7b2d095cc5031361.html`. Nemazat, jinak ověření
  časem propadne.

### Aplikace v mobilu

Admin jde přidat na plochu telefonu jako aplikace **„Můj krám“** — otevře
se bez lišty prohlížeče rovnou na Přehled, s ikonou krámu. Žádný obchod
s aplikacemi, žádná instalace navíc.

- **iPhone (Safari):** otevřít `kvetinynadmuseem.cz/admin`, přihlásit se,
  tlačítko Sdílet → **Přidat na plochu**.
- **Android (Chrome):** otevřít `kvetinynadmuseem.cz/admin`, přihlásit se,
  menu ⋮ → **Instalovat aplikaci** (nebo Přidat na plochu).

Aplikace na iPhonu má vlastní přihlášení, oddělené od Safari — po přidání
na plochu je potřeba se v ní jednou přihlásit (platí 30 dní). Dlouhé
podržení ikony na Androidu nabídne zkratky Moje výplata, Zapsat tržbu
a Nová objednávka.

Manifest a ikony jsou v `public/admin-app/` — mimo `/admin`, aby je
prohlížeč stáhl i bez přihlášení. Na ikoně je znak z loga (růže na kupoli
muzea), vyříznutý přímo z `public/logo.svg` skriptem
`scripts/generate-app-icons.mjs` — postup spuštění je v jeho hlavičce.
Offline režim (service worker) aplikace nemá; výpadek sítě řeší admin sám
kopií dat v prohlížeči.

Změněnou ikonu si iPhone sám nepřevezme — zapamatuje si ji ve chvíli
přidání na plochu. Starou ikonu je potřeba z plochy smazat a přidat znovu.
Android si ji časem obnoví sám.

### Heslo

Do adminu se vstupuje jedním sdíleným heslem. Na Vercelu nastavte proměnnou prostředí **`ADMIN_PASSWORD`** (Settings →
Environment Variables) a nasaďte web znovu. Bez ní admin v produkci nepustí
nikoho; při `npm run dev` se bez hesla otevře rovnou. Přihlášení platí
30 dní, změna hesla odhlásí všechna zařízení. Admin má `noindex` a je
zakázaný v `robots.txt`.

### Jak se počítají peníze

Celá sekce Peníze stojí na jednom pravidle:

```
PŘÍJMY = denní tržby z krámu + vydané faktury
VÝDAJE = přijaté faktury
ZISK   = příjmy − výdaje
```

Z toho plyne jediná věc, kterou je potřeba hlídat při zadávání: **co jde
zákazníkovi na fakturu, se nesmí zároveň zapsat do denní tržby**, jinak by se
ten samý příjem počítal dvakrát. Upozorňuje na to i text pod formulářem.

Faktura patří do měsíce podle **data vystavení**, ne podle zaplacení — aby
měsíc seděl s tím, co uvidí účetní. Zaplacení se sleduje zvlášť a slouží
k hlídání splatnosti.

Rozjetý měsíc se nesrovnává s celým minulým (to by pořád vypadalo jako
propad), ale se **stejně dlouhým úsekem**: 1.–dnešek proti 1.–témuž dni
minulého měsíce. Stejně tak rok proti stejnému období loni.

Na každý den je nejvýš jeden záznam tržby; uložení stejného data ten
předchozí přepíše.

### Kde jsou data

Admin umí běžet ve dvou režimech a pozná to sám podle proměnných prostředí.
Aktuální stav je vidět vlevo dole a v Nastavení.

**Databáze (Supabase).** Když jsou nastavené `SUPABASE_URL` a
`SUPABASE_SECRET_KEY`, data žijí v databázi a jsou stejná na mobilu i na
počítači v krámu. Prohlížeč s databází nemluví přímo — chodí přes
`/api/admin/data`, takže tajný klíč zůstává na serveru. Místní kopie
v prohlížeči slouží jen pro výpadek internetu: co zadáte bez signálu, se
odešle, jakmile se připojení vrátí.

**Jen tento prohlížeč.** Když proměnné chybí, admin funguje dál, ale data
zůstanou v tom jednom prohlížeči. Druhé zařízení je neuvidí a vymazání dat
prohlížeče je smaže.

Ukazatel stavu vlevo dole: **šedá** = jen prohlížeč, **zelená** = uloženo
v databázi, **zlatá** = právě se ukládá nebo slaďuje, **červená** = databáze
neodpovídá. Při červené najdete v Nastavení přesnou hlášku serveru a tlačítko
na nový pokus. Data se zatím ukládají do prohlížeče a odešlou se, jakmile
spojení začne fungovat, takže se žádná práce neztratí.

V obou režimech je v Nastavení **Stáhnout zálohu** (JSON) a **Načíst zálohu**.
I s databází se hodí — třeba když si omylem smažete měsíc tržeb.

#### Souběh dvou zařízení

Ukládá se celý dokument najednou, v jedné transakci, a databáze u sebe drží
číslo revize. Admin posílá revizi, ze které vycházel; když mezitím uložil
někdo jiný, databáze nic nepřepíše a vrátí `conflict`. Admin si pak stáhne
aktuální data a přehraje na ně své neuložené úpravy (drží si je jako operace,
ne jako hotový výsledek), takže se cizí práce neztratí.

### Nastavení databáze

1. V Supabase založte projekt (region `eu-central-1`, Frankfurt je Praze
   nejblíž).
2. Pusťte migrace ze složky `supabase/migrations/` v pořadí — buď v SQL
   editoru v Supabase (zkopírovat obsah souboru a spustit), nebo přes
   Supabase CLI (`supabase db push`). Na už běžící databázi stačí pustit
   ty, které v ní ještě nejsou — pro výplatu je to
   `0006_vyplata.sql`, pro kolonku Nesnězeno `0007_nesnezeno.sql`. Pusťte
   je **před** nasazením nového webu; dokud v databázi nejsou, stránka
   Výplata to napíše a nic z ní neuloží a kolonka Nesnězeno se ve
   formuláři tržby neukáže. Pro redakci webu je to `0010_obsah_webu.sql`. `0007` zároveň přesune už zapsané částky
   Nesnězeno z kolonky ostatní (dny ze sešitu) a z karty (18. 9. 2026)
   do nové kolonky; součet dne se nemění.
3. V Supabase → Project Settings → API zkopírujte URL projektu a **tajný**
   klíč (`service_role` / `sb_secret_…`).
4. Vložte je do `.env.local` (lokálně) a na Vercelu do Environment Variables
   jako `SUPABASE_URL` a `SUPABASE_SECRET_KEY`, pak web znovu nasaďte.

Tajný klíč obchází pravidla přístupu k datům, takže nesmí do repozitáře ani
nikam, odkud by ho přečetl prohlížeč. `.env*.local` je v `.gitignore`.

Bezpečnost na straně databáze stojí na třech vrstvách:

1. **RLS bez politik** na všech tabulkách — anonymní ani přihlášená role
   nepřečte ani nezapíše jediný řádek.
2. **Odebrané právo spouštět funkce** `load_admin_doc` a `save_admin_doc`,
   a to včetně role `PUBLIC`. To je snadné přehlédnout: Postgres dává právo
   spouštět funkce implicitně všem, takže odebrání rolím `anon`
   a `authenticated` nestačí — bez odebrání `PUBLIC` by obě funkce šly
   zavolat veřejným klíčem projektu a prázdným dokumentem smazat celou
   databázi.
3. **Funkce běží právy volajícího**, ne svými (žádné `security definer`).
   I kdyby někdo prolomil druhou vrstvu, naráží na RLS z první.

Migrace jsou otestované na čistém Postgresu 16: obě projdou, uložení
a načtení vrátí stejná data včetně české diakritiky, kontroly odmítnou
rozvoz bez adresy i dvě tržby na stejný den, a útok veřejnou rolí na obě
funkce skončí odmítnutím.

#### Kontrola po nasazení

Po spuštění migrací vložte do SQL editoru **`supabase/kontrola.sql`**. Nic
nemění, jen projde všechny body (tabulky, RLS, politiky, obě funkce, práva na
jejich spuštění, výchozí řádky, verze webu a bucket na fotky) a u každého napíše OK nebo CHYBA i s tím,
co je špatně. Sama kontrola je ověřená proti rozbitým stavům: umí poznat
vypnuté RLS, přidanou politiku i omylem povolené spuštění funkce veřejnou
rolí.

### Úpravy dat

- Kalendář jmen: `src/lib/admin/svatky.ts`
- Klíčové dny roku a tipy: `src/lib/admin/klicove-dny.ts`
- Příležitosti a stavy objednávek, kategorie výdajů: `src/lib/admin/types.ts`
- Výpočty kolem peněz a export CSV: `src/lib/admin/penize.ts`
- Schéma databáze: `supabase/migrations/`
- Redakce webu: `src/lib/obsah/` — co jde upravit (`sekce.ts`), skládání a kontrola (`sloz.ts`), čtení pro web (`verejny.ts`)
- Ukládání a synchronizace: `src/lib/admin/store.ts`, `src/lib/admin/db.ts`

Barvy grafů (`src/components/admin/charts.tsx`) prošly kontrolou na
rozlišitelnost pro barvoslepé a kontrast proti krémovému pozadí; při změně
je potřeba ověřit znovu, jinak se dvě série můžou slít v jednu.
