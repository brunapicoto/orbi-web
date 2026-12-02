import Link from "next/link";
import { AppHeader } from "@/components/app/AppHeader";
import { EmptyState } from "@/components/app/EmptyState";
import { KindIcon } from "@/components/app/KindIcon";
import { StarboardIcon } from "@/components/app/TabBar";
import { TIME_ZONE, kindLabel } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

const ring = (score: number) => (score >= 8 ? "border-lavender text-lavender" : score >= 6 ? "border-bone text-bone" : "border-bone/40 text-bone/60");
const feel = (stars: number) => (stars >= 4 ? "loved it" : stars === 3 ? "it was fine" : "not for me");

/** Starboard: your best plans, by type. Yours, and your network's (anonymous, 3+ rankings). */
export default async function Starboard({ searchParams }: { searchParams: Promise<{ kind?: string; view?: string }> }) {
  const { store, me } = await requireMe("/app/starboard");
  const sp = await searchParams;
  const view = sp.view === "network" ? "network" : "mine";
  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const [memories, popular, order] = await Promise.all([
    store.memories(),
    store.popular(day(new Date(Date.now() - 365 * 86400_000)), day(new Date()), "place"),
    store.rankOrder(),
  ]);
  const pos = new Map(order.map((o) => [o.memoryId, o.position]));

  const mineAll = memories.filter((m) => m.inIt && m.myRating != null);
  const toRank = memories.filter((m) => m.inIt && m.myRating == null);
  const kinds = Array.from(new Set([...mineAll.map((m) => m.kind), ...popular.map((p) => p.kind)]));
  const kind = sp.kind && kinds.includes(sp.kind) ? sp.kind : kinds[0] ?? "dinner";
  const mine = mineAll
    .filter((m) => m.kind === kind)
    .sort((a, b) => (b.myRating as number) - (a.myRating as number) || (pos.get(a.id) ?? 9999) - (pos.get(b.id) ?? 9999) || b.happenedOn.localeCompare(a.happenedOn));
  const network = popular
    .filter((p) => p.kind === kind)
    .sort((a, b) => Number(b.average != null) - Number(a.average != null) || (b.average ?? 0) - (a.average ?? 0));
  const noun = kind === "dinner" ? "dinners" : kindLabel(kind);
  const q = (o: { kind?: string; view?: string }) => {
    const s = new URLSearchParams();
    s.set("kind", o.kind ?? kind);
    if ((o.view ?? view) === "network") s.set("view", "network");
    return `/app/starboard?${s.toString()}`;
  };

  return (
    <div className="flex flex-col gap-5">
      <AppHeader neighborhood={me.neighborhood} photoUrl={me.photoUrl} initial={me.firstName.slice(0, 1).toLowerCase()} />

      {toRank[0] ? (
        <Link href={`/app/memories/${toRank[0].id}`} className="flex items-center gap-3 rounded-2xl bg-lavender px-3.5 py-2.5 text-ink">
          <span className="flex-1 text-[13px]"><b>{toRank.length} to rank</b> · how was {toRank[0].place.split(",")[0].toLowerCase()}?</span>
          <span aria-hidden="true">›</span>
        </Link>
      ) : null}

      <div>
        <p className="mono mb-1 flex items-center gap-1.5 text-[10.5px] uppercase tracking-widest text-lavender">
          <StarboardIcon className="h-3.5 w-3.5" filled /> your starboard
        </p>
        <h1 className="display text-[2.6rem] leading-[0.98]">your best {noun}.</h1>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {(["mine", "network"] as const).map((v) => (
          <Link key={v} href={q({ view: v })} scroll={false} aria-current={view === v ? "page" : undefined} className={`rounded-full py-2.5 text-center text-[13px] font-semibold ${view === v ? "bg-bone text-ink" : "bg-bone/10 text-muted"}`}>
            {v === "mine" ? "my starboard" : "my network"}
          </Link>
        ))}
      </div>

      {kinds.length ? (
        <nav aria-label="type of plan" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {kinds.map((k) => (
            <Link key={k} href={q({ kind: k })} scroll={false} aria-current={k === kind ? "true" : undefined} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[12.5px] font-medium ${k === kind ? "border-lavender bg-lavender text-ink" : "border-line bg-ink text-muted"}`}>
              <KindIcon kind={k} className="h-3.5 w-3.5" /> {kindLabel(k)}
              <span className="mono text-[10.5px] opacity-60">{mineAll.filter((m) => m.kind === k).length}</span>
            </Link>
          ))}
        </nav>
      ) : null}

      {view === "mine" ? (
        mine.length ? (
          <ol className="flex flex-col">
            {mine.map((m, i) => {
              const score = (m.myRating as number) * 2;
              return (
                <li key={m.id} className="border-b border-line">
                  <Link href={`/app/memories/${m.id}`} className="flex items-center gap-3 py-2.5">
                    <span className="display w-6 text-[1.3rem] text-muted-2">{i + 1}</span>
                    <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-wine"><KindIcon kind={m.kind} className="h-6 w-6 text-bone/60" /></span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[14.5px] font-semibold">{m.place.split(",")[0]}</span>
                      <span className="truncate text-[12px] text-muted-2">{m.neighborhood ? `${m.neighborhood} · ` : ""}{feel(m.myRating as number)}</span>
                    </span>
                    <span className={`mono flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-[12.5px] ${ring(score)}`}>{score.toFixed(1)}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <EmptyState
            title="your starboard is empty."
            text={`after your next ${kindLabel(kind)} plan, orbi asks how it was — loved it, fine or not for me — and it lands here, ranked against the others.`}
            actions={toRank[0] ? [{ href: `/app/memories/${toRank[0].id}`, label: "rank your last plan", primary: true }] : [{ href: "/app/orbi", label: "find a plan", primary: true }]}
          />
        )
      ) : (
        <>
          <p className="text-[12.5px] leading-relaxed text-muted-2">from people one step from you who were there. every ranking counts once. nothing shows until 3 people have ranked it. never who went.</p>
          {network.length ? (
            <ol className="flex flex-col">
              {network.map((p, i) => {
                const score = p.average != null ? p.average * 2 : null;
                return (
                  <li key={p.key} className={`flex items-center gap-3 border-b border-line py-2.5 ${score == null ? "opacity-55" : ""}`}>
                    <span className="display w-6 text-[1.3rem] text-muted-2">{score == null ? "–" : i + 1}</span>
                    <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-wine"><KindIcon kind={p.kind} className="h-6 w-6 text-bone/60" /></span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[14.5px] font-semibold">{p.label}</span>
                      <span className="text-[12px] text-muted-2">{p.ratings ?? 0} rankings · {p.experiences} {p.experiences === 1 ? "plan" : "plans"}</span>
                    </span>
                    {score != null ? (
                      <span className={`mono flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-[12.5px] ${ring(score)}`}>{score.toFixed(1)}</span>
                    ) : (
                      <span className="mono text-right text-[9.5px] text-muted-2">needs<br />3</span>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : (
            <EmptyState compact title="nothing ranked nearby yet." text={`once 3 people one step from you rank a ${kindLabel(kind)} plan, it shows up here.`} />
          )}
        </>
      )}
    </div>
  );
}
