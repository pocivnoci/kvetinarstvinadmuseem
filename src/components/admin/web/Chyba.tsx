import { PRIHLASENI_VYPRSELO } from "@/lib/obsah/klient";

/** Chybová hláška. U vypršelého přihlášení i s cestou, jak se přihlásit. */
export function Chyba({ children }: { children: string }) {
  return (
    <p className="notice notice-danger" role="alert">
      {children}
      {children.includes(PRIHLASENI_VYPRSELO) && (
        <>
          {" "}
          {/* Obyčejný odkaz: aplikace na ploše iPhonu nemá tlačítko obnovit. */}
          <a href="/admin/login?next=/admin/web" className="link">
            Přihlásit se
          </a>
        </>
      )}
    </p>
  );
}
