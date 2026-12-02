import Link from "next/link";

type View = "list" | "calendar" | "map";

const ICONS: Record<View, string> = {
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  calendar: "M3.5 5h17v15h-17zM3.5 10h17M8 3v4M16 3v4",
  map: "M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4zM9 4v14M15 6v14",
};
const HREF: Record<View, string> = { list: "/app/orbi", calendar: "/app/orbi/calendar", map: "/app/map" };

/** Your orbi as a list, a calendar or a map. */
export function ViewToggle({ current }: { current: View }) {
  return (
    <nav aria-label="show plans as" className="flex shrink-0 rounded-full bg-bone/10 p-[3px]">
      {(Object.keys(HREF) as View[]).map((v) => (
        <Link
          key={v}
          href={HREF[v]}
          aria-label={`${v} view`}
          aria-current={current === v ? "page" : undefined}
          className={`flex h-8 w-[38px] items-center justify-center rounded-full ${current === v ? "bg-bone text-ink" : "text-muted hover:text-bone"}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={ICONS[v]} />
          </svg>
        </Link>
      ))}
    </nav>
  );
}
