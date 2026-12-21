import { STYLE, conceptHref, concepts, styleHref, styles } from "@/lib/style";

/** Links between the three design styles (each its own build) and the standalone concept stores. */
export function StyleSwitch() {
  return (
    <nav aria-label="Design style" className="flex flex-wrap items-center gap-2">
      <span>Design:</span>
      {styles.map((s) =>
        s.id === STYLE ? (
          <span key={s.id} aria-current="true" className="badge badge-sun">{s.name}</span>
        ) : (
          // Plain <a>: the other style is a separate build, outside this one's base path.
          <a key={s.id} href={styleHref(s.id)} className="underline underline-offset-4 hover:decoration-2">
            {s.name}
          </a>
        ),
      )}
      <span>Concepts:</span>
      {concepts.map((c) => (
        <a key={c.path} href={conceptHref(c.path)} className="underline underline-offset-4 hover:decoration-2">
          {c.name}
        </a>
      ))}
    </nav>
  );
}
