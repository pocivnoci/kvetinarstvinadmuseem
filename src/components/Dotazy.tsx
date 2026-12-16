import type { Dictionary } from "@/lib/i18n";

/**
 * Časté dotazy. Odpovědi jsou celé v HTML i zavřené, takže je přečte Google
 * i AI vyhledávače — a data FAQPage v seo.ts popisují něco, co na stránce
 * opravdu je, jak to Google vyžaduje.
 */
export function Dotazy({ t }: { t: Dictionary }) {
  const { DOTAZY, FAQ } = t;
  return (
    <section
      id="dotazy"
      style={{
        paddingTop: "var(--space-6)",
        paddingBottom: "var(--space-6)",
        background: "var(--cream)",
        borderTop: "1px solid rgba(184, 146, 77, 0.3)",
      }}
      aria-label={DOTAZY.title}
    >
      <div className="container">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <span className="eyebrow">{DOTAZY.eyebrow}</span>
            <h2 style={{ marginTop: "1rem" }}>{DOTAZY.title}</h2>
          </div>
          <div className="dotazy">
            {FAQ.map((f, i) => (
              <details key={i}>
                <summary>
                  <h3>{f.q}</h3>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
