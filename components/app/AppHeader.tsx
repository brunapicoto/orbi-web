import Link from "next/link";

/** Top of every main tab: where you are, then search, pings and you. */
export function AppHeader({ neighborhood, photoUrl, initial }: { neighborhood: string | null; photoUrl: string | null; initial: string }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <Link href="/app/preferences" className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bone/10 text-lavender" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.3" />
          </svg>
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="flex items-center gap-1 text-[14.5px] font-semibold text-bone">
            nearby
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-muted-2" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </span>
          <span className="mono truncate text-[10px] uppercase tracking-wider text-muted-2">{(neighborhood || "new york").toLowerCase()}</span>
        </span>
      </Link>
      <nav aria-label="search, pings and you" className="flex items-center gap-2">
        <Link href="/app/search" aria-label="search" className="flex h-9 w-9 items-center justify-center rounded-full bg-bone/10 text-bone hover:bg-bone/20">
          <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
        </Link>
        <Link href="/app/pings" aria-label="pings" className="flex h-9 w-9 items-center justify-center rounded-full bg-bone/10 text-bone hover:bg-bone/20">
          <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0" /></svg>
        </Link>
        <Link href="/app/you" aria-label="you" className="h-9 w-9 overflow-hidden rounded-full ring-2 ring-lavender">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="display flex h-full w-full items-center justify-center bg-ink text-[1.1rem] text-bone">{initial}</span>
          )}
        </Link>
      </nav>
    </header>
  );
}

/** Small mono kicker + big italic title, like the prototype. */
export function PageTitle({ kicker, title, right }: { kicker: string; title: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="mono mb-1 text-[10.5px] uppercase tracking-widest text-muted-2">{kicker}</p>
        <h1 className="display text-[2.6rem] leading-[0.98]">{title}</h1>
      </div>
      {right}
    </div>
  );
}
