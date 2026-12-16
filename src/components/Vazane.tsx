import type { Dictionary } from "@/lib/i18n";
import { DoplnkyGroupBlock } from "./Doplnky";

/** Vázané kytice: text, fotky (mění se v adminu) a tři krátké rady. */
export function Vazane({ t }: { t: Dictionary }) {
  const { VAZANE } = t;
  return (
    <section
      id="vazane-kytice"
      style={{
        paddingTop: "var(--space-6)",
        paddingBottom: "var(--space-6)",
        background: "var(--shell)",
      }}
      aria-label={VAZANE.title}
    >
      <div className="container">
        <DoplnkyGroupBlock group={VAZANE} tint="var(--shell-warm)" />
        <div className="grid gap-x-10 gap-y-8 mt-12 md:grid-cols-3">
          {VAZANE.points.map((p, i) => (
            <div key={i} style={{ borderTop: "1px solid var(--gilt)", paddingTop: "1.2rem" }}>
              <h3>{p.title}</h3>
              <p style={{ marginTop: "0.6rem", color: "var(--ink-soft)", lineHeight: 1.6 }}>{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
