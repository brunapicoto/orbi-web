import Link from "next/link";
import { NewPlanScreen } from "@/components/app/NewPlanScreen";
import { KIND_IDS } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

export default async function NewPlan({ searchParams }: { searchParams: Promise<{ kind?: string; again?: string; place?: string; hood?: string }> }) {
  const { store } = await requireMe("/app/new");
  const { kind, again, place, hood } = await searchParams;
  const prefs = await store.prefs();
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <Link href="/app" aria-label="back" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bone/10 text-bone">‹</Link>
        <p className="mono text-[11px] tracking-wider text-muted-2">{again ? "host the next one" : "post a plan"}</p>
        <span className="w-[38px]" />
      </div>
      <header className="flex flex-col gap-1.5">
        <h1 className="display text-[2.6rem] leading-none">what&apos;s the plan?</h1>
        <p className="text-[14px] text-muted">any plan, three or more people.</p>
      </header>
      {/* from a link: paste it here, the link page reads it and fills the plan in */}
      <form action="/app/new/link" className="-mt-3 flex flex-col gap-2.5 rounded-2xl bg-ink p-3.5">
        <label htmlFor="np-link" className="mono flex items-center gap-2 text-[11px] text-lavender-soft">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
          saw it on tiktok? make it a plan.
        </label>
        <div className="flex gap-2">
          <input id="np-link" name="url" type="url" inputMode="url" placeholder="paste a tiktok or reel link" className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-wine/40 px-3 text-[13px] text-bone outline-none placeholder:text-muted-2 focus-visible:border-lavender" />
          <button type="submit" className="shrink-0 rounded-xl bg-lavender px-3.5 text-[13px] font-semibold text-ink">fill in</button>
        </div>
      </form>
      <NewPlanScreen
        initialKind={kind && KIND_IDS.includes(kind) ? kind : ""}
        initialPlace={(place ?? "").slice(0, 80)}
        initialNeighborhood={(hood ?? "").slice(0, 40)}
        hasPrefs={Boolean(prefs && (prefs.kinds.length || prefs.times.length || prefs.areas.length))}
      />
    </div>
  );
}
