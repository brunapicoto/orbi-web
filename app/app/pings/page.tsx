import Link from "next/link";
import { EmptyState } from "@/components/app/EmptyState";
import { KindIcon } from "@/components/app/KindIcon";
import { formatWhen, planNoun } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

type Ping = { key: string; href: string; kind: string; title: string; text: string };

/** The few things worth telling you, worked out from your plans. Nothing about who said yes. */
export default async function Pings() {
  const { store } = await requireMe("/app/pings");
  const [plans, invites] = await Promise.all([store.plans(), store.memoryInvites()]);
  const mine = plans.filter((p) => p.isHost || p.joined);
  const pings: Ping[] = [];

  for (const i of invites) {
    pings.push({ key: `mem-${i.id}`, href: `/app/memories/${i.id}`, kind: i.kind, title: `${i.fromName.toLowerCase()} added a memory with you`, text: `${i.place}. accept to keep it, or let it go. nothing is sent back.` });
  }
  // after the plan: you were there, the names are revealed — pick who to keep in your orbit
  for (const p of mine.filter((p) => p.status === "past" && p.meCheckedIn && Date.now() - new Date(p.startsAt).getTime() < 14 * 86400_000).reverse()) {
    pings.push({ key: `met-${p.id}`, href: `/app/plan/${p.id}#orbit-title`, kind: p.kind, title: `who did you meet at ${(p.title || p.place).split(",")[0]}?`, text: `${p.arrived} showed up. keep the ones you clicked with in your orbit. if they pick you back, you're connected.` });
  }
  for (const p of mine.filter((p) => p.status === "live")) {
    pings.push({ key: `live-${p.id}`, href: `/app/plan/${p.id}`, kind: p.kind, title: `it's starting: ${p.place}`, text: "the list is open. see who's here." });
  }
  for (const p of mine.filter((p) => p.status === "on")) {
    pings.push({ key: `on-${p.id}`, href: `/app/plan/${p.id}`, kind: p.kind, title: `${p.place} is on`, text: `it reached 3. names stay sealed until ${formatWhen(p.startsAt)}.` });
  }
  for (const p of mine.filter((p) => p.status === "open")) {
    const need = Math.max(0, 2 - p.taken - p.bringing);
    pings.push({
      key: `open-${p.id}`,
      href: `/app/plan/${p.id}`,
      kind: p.kind,
      title: p.isHost ? `your ${planNoun(p)} is out` : `you saved a spot at ${p.place}`,
      text: `${need} more ${need === 1 ? "yes" : "yeses"} and it's on. ${formatWhen(p.startsAt)}.`,
    });
  }
  const photoless = await Promise.all(
    mine.filter((p) => p.status === "past").slice(-3).map(async (p) => ((await store.photos(p.id)).length ? null : p)),
  );
  for (const p of photoless) {
    if (p) pings.push({ key: `photo-${p.id}`, href: `/app/plan/${p.id}`, kind: p.kind, title: `add the group photo from ${p.place}`, text: "only the people who were there will see it." });
  }
  const fresh = plans.filter((p) => !p.isHost && !p.joined && (p.status === "open" || p.status === "on") && p.taken < p.openSpots).slice(0, 3);
  for (const p of fresh) {
    pings.push({ key: `new-${p.id}`, href: `/app/plan/${p.id}`, kind: p.kind, title: `someone opened a ${planNoun(p)}`, text: `${p.place} · ${formatWhen(p.startsAt)}.` });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link href="/app" aria-label="back" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bone/10 text-bone">‹</Link>
        <p className="mono text-[11px] tracking-wider text-muted-2">pings</p>
        <span className="w-[38px]" />
      </div>
      <header className="flex flex-col gap-1">
        <p className="mono text-[10.5px] uppercase tracking-widest text-muted-2">{pings.length ? `${pings.length} for you` : "all quiet"}</p>
        <h1 className="display text-[2.6rem] leading-[0.98]">the few things worth telling you.</h1>
      </header>
      {pings.length ? (
        <ul className="flex flex-col gap-2">
          {pings.map((g) => (
            <li key={g.key}>
              <Link href={g.href} className="flex items-center gap-3 rounded-2xl bg-ink p-3.5 hover:ring-1 hover:ring-lavender/50">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wine text-bone">
                  <KindIcon kind={g.kind} className="h-[18px] w-[18px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-bone">{g.title}</span>
                  <span className="text-[12.5px] leading-snug text-muted-2">{g.text}</span>
                </span>
                <span aria-hidden="true" className="text-muted-2">›</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="a quiet week."
          text="sometimes that's the point. when a plan you're in moves, or someone in your orbit opens one, it shows up here."
          actions={[{ href: "/app/orbi", label: "see what's open" }, { href: "/app/new", label: "host something", primary: true }]}
        />
      )}
      <p className="display text-center text-[1.3rem] text-muted-2">we don&apos;t buzz. we whisper.</p>
    </div>
  );
}
