import Link from "next/link";
import { EmptyState } from "@/components/app/EmptyState";
import { KindIcon } from "@/components/app/KindIcon";
import { PlanThumb } from "@/components/app/PlanThumb";
import { TIME_ZONE, formatWhen, kindLabel } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** Look up a plan, a place or an activity. Places show your network's score (3+ rankings). */
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { store } = await requireMe("/app/search");
  const q = ((await searchParams).q ?? "").trim().toLowerCase().slice(0, 60);
  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const [plans, places] = await Promise.all([
    store.plans(),
    store.popular(day(new Date(Date.now() - 365 * 86400_000)), day(new Date()), "place"),
  ]);
  const hit = (...s: (string | null | undefined)[]) => !q || s.some((x) => x && x.toLowerCase().includes(q));
  const planHits = q ? plans.filter((p) => p.status !== "past" && hit(p.title, p.place, p.neighborhood, kindLabel(p.kind))) : [];
  const placeHits = places.filter((p) => hit(p.label, kindLabel(p.kind)));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Link href="/app/orbi" aria-label="back" className="flex h-9 w-9 items-center justify-center rounded-full bg-bone/10 text-bone">‹</Link>
        <p className="mono text-[11px] tracking-wider text-muted-2">search</p>
        <span className="w-9" />
      </div>
      <form action="/app/search" className="flex items-center gap-2.5 rounded-2xl border border-line bg-ink px-4">
        <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] text-muted-2" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
        <input name="q" defaultValue={q} autoFocus placeholder="look up a place or an activity" aria-label="search" className="min-h-[50px] flex-1 bg-transparent text-[15px] text-bone outline-none placeholder:text-muted-2" />
      </form>

      {planHits.length ? (
        <section aria-label="plans" className="flex flex-col">
          <h2 className="mono mb-1 text-[10.5px] text-muted-2">plans coming up</h2>
          {planHits.map((p) => (
            <Link key={p.id} href={`/app/plan/${p.id}`} className="flex items-center gap-3 border-b border-line py-2">
              <PlanThumb plan={p} className="h-[42px] w-[42px] rounded-[10px]" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14px] font-medium">{p.title || p.place.split(",")[0]}</span>
                <span className="text-[12px] text-muted-2">{formatWhen(p.startsAt)}{p.neighborhood ? ` · ${p.neighborhood}` : ""}</span>
              </span>
              <span aria-hidden="true" className="text-muted-2">›</span>
            </Link>
          ))}
        </section>
      ) : null}

      <section aria-label="in your network" className="flex flex-col gap-2">
        <h2 className="mono text-[10.5px] text-muted-2">in your network</h2>
        {placeHits.map((p) => (
          <div key={p.key} className="flex items-center gap-3 rounded-2xl bg-ink p-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-wine"><KindIcon kind={p.kind} className="h-6 w-6 text-bone/60" /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="display truncate text-[1.3rem] leading-none">{p.label.toLowerCase()}</span>
              <span className="mt-1 text-[12px] text-muted-2">{kindLabel(p.kind)}</span>
            </span>
            <span className="text-right">
              {p.average != null ? (
                <span><span className="display text-[1.7rem] text-lavender">{(p.average * 2).toFixed(1)}</span><span className="text-[11px] text-muted-2">/10</span></span>
              ) : (
                <span className="mono text-[10px] text-muted-2">needs 3 rankings</span>
              )}
              <span className="mono block text-[9.5px] text-muted-2">{p.ratings ?? 0} rankings · {p.experiences} exp.</span>
            </span>
          </div>
        ))}
        {!placeHits.length && !planHits.length ? (
          <EmptyState
            compact
            title={q ? `nothing for “${q}” yet.` : "nothing in your network yet."}
            text="places and activities show up here once people one step from you have been, with their score once 3 have ranked them."
            actions={[{ href: q ? `/app/new?place=${encodeURIComponent(q)}` : "/app/new", label: "be the first to make it a plan", primary: true }]}
          />
        ) : null}
      </section>
    </div>
  );
}
