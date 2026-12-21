import { STYLE, styleHref, styles } from "@/lib/style";

/** Links between the three design styles of the store (each is its own build). */
export function StyleSwitch() {
  return (
    <nav aria-label="Design style" className="flex flex-wrap items-center gap-2">
      <span>Design:</span>
      {styles.map((s) =>
        s.id === STYLE ? (
          <span key={s.id} aria-current="true" className="badge badge-sun">{s.name}</span>
        ) : (
          // Plain <a>: the other style is a separate build, outside this one's base path.
          <a key={s.id} href={styleHref(s.id)} className="underline underline-offset-4 hover:text-on-brand">
            {s.name}
          </a>
        ),
      )}
    </nav>
  );
}
