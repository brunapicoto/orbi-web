import Link from "next/link";

/**
 * The prototype's empty screens ("a quiet day. host something"): the orbi mark with an empty
 * seat, one italic line, one sentence, and what to do next. Used everywhere the app starts empty.
 */
export function EmptyState({ title, text, actions = [], compact = false }: {
  title: string;
  text: string;
  actions?: { href: string; label: string; primary?: boolean }[];
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? "gap-2 py-6" : "gap-3 py-10"}`}>
      {!compact ? (
        <svg viewBox="0 0 64 64" className="mb-1 h-16 w-16 text-bone" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeDasharray="3 4" />
          <circle cx="32" cy="34" r="10" fill="currentColor" fillOpacity="0.9" />
          <circle cx="32" cy="13" r="4.5" fill="currentColor" fillOpacity="0.9" />
          <circle cx="15" cy="44" r="4.5" fill="currentColor" fillOpacity="0.9" />
          {/* the empty seat */}
          <circle cx="49" cy="44" r="4.5" fill="none" stroke="#8FA3F5" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      ) : null}
      <p className="display text-[1.6rem] leading-tight">{title}</p>
      <p className="max-w-[32ch] text-[13.5px] leading-relaxed text-muted">{text}</p>
      {actions.length ? (
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {actions.map((a) => (
            <Link
              key={a.href + a.label}
              href={a.href}
              className={`inline-flex min-h-11 items-center rounded-full px-5 text-[13.5px] ${a.primary ? "bg-bone font-semibold text-ink hover:bg-lavender" : "border border-line text-bone hover:border-lavender"}`}
            >
              {a.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
