import Link from "next/link";

/** Back to your orbi, then "ask juno | your lists" — Juno uses your lists, so they live together. */
export function JunoTabs({ current }: { current: "juno" | "lists" }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Link href="/app/orbi" aria-label="back" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bone/10 text-bone">‹</Link>
        <p className="mono text-[11px] tracking-wider text-muted-2">juno</p>
        <span className="w-[38px]" />
      </div>
      <nav aria-label="juno" className="grid grid-cols-2 gap-1.5">
        {([["juno", "/app/juno", "ask juno"], ["lists", "/app/lists", "your lists"]] as const).map(([id, href, label]) => (
          <Link key={id} href={href} aria-current={current === id ? "page" : undefined} className={`rounded-full py-2.5 text-center text-[13px] font-semibold ${current === id ? "bg-bone text-ink" : "bg-bone/10 text-muted"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
