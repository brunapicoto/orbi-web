import Link from "next/link";
import { OrbitDial } from "@/components/OrbitDial";
import { AppHeader, PageTitle } from "@/components/app/AppHeader";
import { JunoMascot } from "@/components/app/JunoMascot";
import { KindIcon } from "@/components/app/KindIcon";
import { PlanThumb, progressLine } from "@/components/app/PlanThumb";
import { ViewToggle } from "@/components/app/ViewToggle";
import { KINDS, TIME_ZONE, formatWhen, kindLabel } from "@/lib/app/kinds";
import { priceLabel } from "@/lib/app/planText";
import { rankPlans } from "@/lib/app/rank";
import { requireMe } from "@/lib/app/session";
import type { PlanView } from "@/lib/app/types";

export const dynamic = "force-dynamic";

type When = "week" | "today" | "weekend";
const WHEN_NEXT: Record<When, When> = { week: "today", today: "weekend", weekend: "week" };
const WHEN_LABEL: Record<When, string> = { week: "this week", today: "today", weekend: "weekend" };

/** Your orbi, as a list: what's open to you, ordered for you. Same layout as the prototype. */
export default async function YourOrbi({ searchParams }: { searchParams: Promise<{ kind?: string; when?: string; sort?: string }> }) {
  const { store, me } = await requireMe("/app/orbi");
  const sp = await searchParams;
  const [plans, prefs, memories] = await Promise.all([store.plans(), store.prefs(), store.memories()]);

  const nyDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const today = nyDay(new Date());
  const dow = (iso: string) => new Date(iso).toLocaleDateString("en-US", { weekday: "short", timeZone: TIME_ZONE });
  const when: When = sp.when === "today" || sp.when === "weekend" ? sp.when : "week";
  const hourNy = (iso: string) => Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: TIME_ZONE }).format(new Date(iso)));
  // weekend: friday from 5pm, saturday, sunday
  const inWhen = (p: PlanView) =>
    when === "week" ? true : when === "today" ? nyDay(new Date(p.startsAt)) === today : ["Sat", "Sun"].includes(dow(p.startsAt)) || (dow(p.startsAt) === "Fri" && hourNy(p.startsAt) >= 17);

  // open to you: plans you're not in yet, still taking people
  const openAll = plans.filter((p) => !p.isHost && !p.joined && (p.status === "open" || p.status === "on") && p.taken < p.openSpots);
  const base = openAll.filter(inWhen);
  const kindsHere = KINDS.filter((k) => base.some((p) => p.kind === k.id));
  const kind = sp.kind && kindsHere.some((k) => k.id === sp.kind) ? sp.kind : null;
  const filtered = kind ? base.filter((p) => p.kind === kind) : base;
  const signals = new Map(await Promise.all(filtered.map(async (p) => [p.id, await store.signal(p.id)] as const)));
  const ranked = sp.sort === "soonest" ? filtered.map((plan) => ({ plan, why: null as string | null })) : rankPlans(filtered, prefs, signals);
  // filling up fast: closest to full first
  const trending = [...base].sort((a, b) => b.taken / Math.max(1, b.openSpots) - a.taken / Math.max(1, a.openSpots)).slice(0, 4);
  const unrated = memories.find((m) => m.inIt && m.myRating == null);
  const [interests, counts] = await Promise.all([store.interests(), store.interestCounts(base.map((p) => p.id))]);

  const q = (o: { kind?: string | null; when?: When }) => {
    const s = new URLSearchParams();
    const k = o.kind === undefined ? kind : o.kind;
    const w = o.when ?? when;
    if (k) s.set("kind", k);
    if (w !== "week") s.set("when", w);
    if (sp.sort === "soonest") s.set("sort", "soonest");
    const str = s.toString();
    return str ? `/app/orbi?${str}` : "/app/orbi";
  };
  const chip = (active: boolean) =>
    `flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-[7px] text-[12.5px] font-medium ${active ? "border-bone bg-bone text-ink" : "border-line bg-ink text-muted"}`;

  return (
    <div className="flex flex-col gap-5">
      <AppHeader neighborhood={me.neighborhood} photoUrl={me.photoUrl} initial={me.firstName.slice(0, 1).toLowerCase()} />
      <PageTitle kicker={`this week · ${openAll.length} ${openAll.length === 1 ? "plan" : "plans"}`} title={<>what&apos;s your<br />orbi into?</>} right={<ViewToggle current="list" />} />

      {/* filters */}
      <nav aria-label="filter plans" className="-mx-5 flex gap-[7px] overflow-x-auto px-5 [scrollbar-width:none]">
        <Link href="/app/preferences" aria-label="what you're into" className="flex shrink-0 items-center rounded-full border border-line bg-ink px-[9px] text-muted">
          <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
        </Link>
        <Link href={q({ when: WHEN_NEXT[when] })} scroll={false} className={chip(true)}>
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          {WHEN_LABEL[when]}
        </Link>
        {kindsHere.map((k) => (
          <Link key={k.id} href={q({ kind: kind === k.id ? null : k.id })} scroll={false} aria-current={kind === k.id ? "true" : undefined} className={chip(kind === k.id)}>
            <KindIcon kind={k.id} className={`h-[13px] w-[13px] ${kind === k.id ? "" : "text-lavender"}`} />
            {k.label}
            <span className="mono text-[10.5px] opacity-55">{base.filter((p) => p.kind === k.id).length}</span>
          </Link>
        ))}
      </nav>

      {/* juno + a memory to rank */}
      {!kind ? (
        <div className="flex gap-2.5">
          <Link href="/app/juno" className="flex flex-[1.2] items-center gap-2.5 rounded-[18px] bg-lavender p-3 text-ink">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink"><JunoMascot className="h-9 w-9" /></span>
            <span className="flex flex-col">
              <span className="display text-[1.15rem] leading-none">can&apos;t decide?</span>
              <span className="mt-1 text-[11.5px] font-semibold">ask juno →</span>
            </span>
          </Link>
          <Link href={unrated ? `/app/memories/${unrated.id}` : "/app/starboard"} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[18px] bg-ink p-3">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-wine"><KindIcon kind={unrated?.kind ?? "dinner"} className="h-5 w-5 text-bone/70" /></span>
            <span className="flex min-w-0 flex-col">
              <span className="display truncate text-[1.15rem] leading-none">{unrated ? unrated.place.split(",")[0].toLowerCase() : "starboard"}</span>
              <span className="mt-1 truncate text-[11.5px] font-semibold text-lavender">{unrated ? "how was it? rank it" : "your best plans"}</span>
            </span>
          </Link>
        </div>
      ) : null}

      {/* filling up fast */}
      {!kind && trending.length ? (
        <section aria-labelledby="fast-title" className="mt-2 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <h2 id="fast-title" className="display text-[1.4rem]">filling up fast</h2>
            <span className="mono text-[9.5px] uppercase tracking-wider text-muted-2">closest to full</span>
          </div>
          <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1.5 [scrollbar-width:none]">
            {trending.map((p) => (
              <li key={p.id} className="shrink-0">
                <Link href={`/app/plan/${p.id}`} className="relative block h-[220px] w-[190px] overflow-hidden rounded-[20px]">
                  <PlanThumb plan={p} className="absolute inset-0 h-full w-full" iconClass="h-24 w-24" />
                  <span className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-ink/85" />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-lavender px-2 py-1 text-[10.5px] font-semibold text-ink">
                    {p.openSpots - p.taken} {p.openSpots - p.taken === 1 ? "spot" : "spots"} left
                  </span>
                  <span className="absolute inset-x-3 bottom-3 text-bone">
                    <span className="display block truncate text-[1.4rem] leading-none">{p.title || p.place.split(",")[0]}</span>
                    <span className="mono mt-1.5 block text-[9.5px] uppercase tracking-wider opacity-80">{formatWhen(p.startsAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* picked for you */}
      <section aria-labelledby="picked-title" className="mt-2 flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="picked-title" className="display text-[1.4rem]">{kind ? kindLabel(kind) : "picked for you"}</h2>
          <Link href={sp.sort === "soonest" ? q({}).replace(/[?&]sort=soonest/, "") : `${q({})}${q({}).includes("?") ? "&" : "?"}sort=soonest`} scroll={false} className="mono text-[10.5px] text-muted-2">
            {sp.sort === "soonest" ? "soonest · for you" : "for you · soonest"}
          </Link>
        </div>
        {ranked.length ? (
          <ul className="flex flex-col gap-3">
            {ranked.map(({ plan, why }) => (
              <li key={plan.id}>
                <ExploreCard plan={plan} why={why} interested={counts[plan.id] ?? 0} saved={interests.includes(plan.id)} />
              </li>
            ))}
          </ul>
        ) : plans.length ? (
          <p className="text-[14px] text-muted">
            nothing here yet — try another day, or{" "}
            <Link href="/app/new" className="link-draw text-lavender">post one</Link>.
          </p>
        ) : (
          <div className="flex flex-col items-center gap-6 py-6 text-center">
            <div className="w-24"><OrbitDial phase="plan" interactive={false} /></div>
            <p className="max-w-[30ch] text-muted">plans show up here when your mutuals post them. start by inviting a few people.</p>
            <Link href="/app/mutuals" className="mono inline-flex min-h-12 items-center rounded-full bg-bone px-6 text-ink hover:bg-lavender">invite your mutuals</Link>
          </div>
        )}
        {!prefs && ranked.length ? (
          <Link href="/app/preferences" className="mono link-draw self-start text-[12px] text-lavender">tell us what you&apos;re into, so these come in your order</Link>
        ) : null}
      </section>
    </div>
  );
}

/** The compact card from the prototype: picture with the kind, then name, when, place, why. */
function ExploreCard({ plan, why, interested, saved }: { plan: PlanView; why: string | null; interested: number; saved: boolean }) {
  const price = priceLabel(plan.priceLevel);
  return (
    <Link href={`/app/plan/${plan.id}`} className="relative flex gap-[13px] rounded-[20px] bg-ink p-[11px]">
      {saved ? (
        <svg viewBox="0 0 24 24" className="absolute right-3 top-3 h-[17px] w-[17px] text-lavender" fill="currentColor" aria-label="saved">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z" />
        </svg>
      ) : null}
      <div className="relative h-[112px] w-[104px] shrink-0 overflow-hidden rounded-[14px]">
        <PlanThumb plan={plan} className="absolute inset-0 h-full w-full" />
        <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-ink/55 px-[7px] py-[3px] text-[10px] font-medium text-bone backdrop-blur-sm">
          <KindIcon kind={plan.kind} className="h-2.5 w-2.5" /> {kindLabel(plan.kind)}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col pt-0.5">
        <span className="display pr-5 text-[1.3rem] leading-[1.02] [overflow-wrap:anywhere]">{plan.title || plan.place.split(",")[0]}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-2">
          <span>{formatWhen(plan.startsAt)}</span>
          <span>· {plan.taken + 1 + plan.bringing} in</span>
          {interested > 0 ? <span>· {interested} interested</span> : null}
        </span>
        <span className="mt-1.5 truncate text-[11.5px] text-muted">
          {[plan.neighborhood, price, plan.hostMutuals ? `${plan.hostMutuals} mutuals` : null].filter(Boolean).join(" · ")}
        </span>
        {why ? <span className="display mt-1.5 text-[0.95rem] leading-tight text-lavender">✦ {why}</span> : null}
        <span className="mt-auto flex items-center gap-[7px] pt-1.5">
          {plan.occasion ? (
            <span className="flex items-center gap-1.5 truncate rounded-full bg-bone/10 px-2 py-[3px] text-[10.5px] text-muted">
              <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-lavender" aria-hidden="true" />{plan.occasion}
            </span>
          ) : null}
          {plan.priceLevel === 0 ? <span className="rounded-full bg-bone/10 px-2 py-[3px] text-[10.5px] font-semibold text-[#9FD3B0]">free</span> : null}
          <span className="mono ml-auto shrink-0 text-[9.5px] text-lavender">{progressLine(plan)}</span>
        </span>
      </div>
    </Link>
  );
}
