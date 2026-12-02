import Link from "next/link";
import { NewPlanScreen } from "@/components/app/NewPlanScreen";
import { KIND_IDS } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

export default async function NewPlan({ searchParams }: { searchParams: Promise<{ kind?: string; again?: string; place?: string; hood?: string }> }) {
  await requireMe("/app/new");
  const { kind, again, place, hood } = await searchParams;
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
      <Link href="/app/new/link" className="flex items-center gap-3 rounded-2xl bg-ink p-4 hover:ring-1 hover:ring-lavender/50">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wine text-bone" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="mono text-[11px] text-lavender-soft">saw it on tiktok? make it a plan.</span>
          <span className="text-[14px] text-bone">paste a tiktok or reel link · orbi fills in the place, price and a day</span>
        </span>
        <span aria-hidden="true" className="text-lavender">›</span>
      </Link>
      <NewPlanScreen initialKind={kind && KIND_IDS.includes(kind) ? kind : ""} initialPlace={(place ?? "").slice(0, 80)} initialNeighborhood={(hood ?? "").slice(0, 40)} />
    </div>
  );
}
