"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { rateMemory, saveRankOrder } from "@/app/app/actions";
import { KindIcon } from "@/components/app/KindIcon";
import { kindLabel } from "@/lib/app/kinds";

export type RankedPeer = { id: string; place: string; stars: number };

const BUCKETS = [
  { id: "loved", label: "loved it", stars: [5, 4] },
  { id: "fine", label: "it was fine", stars: [3, 3] },
  { id: "meh", label: "not for me", stars: [2, 1] },
] as const;
type Bucket = (typeof BUCKETS)[number]["id"];
const bucketOf = (stars: number): Bucket => (stars >= 4 ? "loved" : stars === 3 ? "fine" : "meh");

/**
 * Put an experience on your starboard: how it felt, then head-to-head against your other
 * plans of the same kind. The place it lands becomes your 1–5 (shown as /10), saved
 * anonymously — the network score only shows once 3 people who were there have ranked it.
 */
export function RankExperience({ memoryId, place, kind, mine, peers }: { memoryId: string; place: string; kind: string; mine: number | null; peers: RankedPeer[] }) {
  const [bucket, setBucket] = useState<Bucket | null>(null);
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(0);
  const [result, setResult] = useState<{ rank: number; of: number; stars: number } | null>(null);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const sorted = [...peers].sort((a, b) => b.stars - a.stars);
  const same = bucket ? sorted.filter((p) => bucketOf(p.stars) === bucket) : [];
  const better = bucket ? sorted.filter((p) => BUCKETS.findIndex((b) => b.id === bucketOf(p.stars)) < BUCKETS.findIndex((b) => b.id === bucket)).length : 0;
  const noun = kind === "dinner" ? "dinners" : `${kindLabel(kind)} plans`;

  const save = (b: Bucket, pos: number, inBucket: number) => {
    const def = BUCKETS.find((x) => x.id === b)!;
    // top half of the bucket gets the higher star
    const stars = inBucket === 0 || pos < Math.ceil((inBucket + 1) / 2) ? def.stars[0] : def.stars[1];
    const betterN = sorted.filter((p) => BUCKETS.findIndex((x) => x.id === bucketOf(p.stars)) < BUCKETS.findIndex((x) => x.id === b)).length;
    setErr("");
    start(async () => {
      const res = await rateMemory(memoryId, stars);
      if (res.error) return setErr(res.error);
      // keep the exact order you chose, so ties stay where you put them
      const ids = sorted.map((p) => p.id);
      ids.splice(betterN + pos, 0, memoryId);
      await saveRankOrder(kind, ids);
      setResult({ rank: betterN + pos + 1, of: sorted.length + 1, stars });
    });
  };
  const pick = (b: Bucket) => {
    const n = sorted.filter((p) => bucketOf(p.stars) === b).length;
    setBucket(b);
    setLo(0);
    setHi(n);
    if (n === 0) save(b, 0, 0);
  };
  const answer = (thisIsBetter: boolean) => {
    const mid = Math.floor((lo + hi) / 2);
    const nlo = thisIsBetter ? lo : mid + 1;
    const nhi = thisIsBetter ? mid : hi;
    if (nlo >= nhi) return save(bucket!, nlo, same.length);
    setLo(nlo);
    setHi(nhi);
  };

  const shell = (children: React.ReactNode) => (
    <section aria-labelledby="rank-title" className="flex flex-col gap-4 rounded-3xl bg-ink p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="rank-title" className="text-[14px] font-semibold">put it on your starboard</h2>
        <span className="mono text-[11px] text-lavender-soft" aria-live="polite">{pending ? "saving…" : ""}</span>
      </div>
      {children}
      {err ? <p role="alert" className="mono text-lavender">{err}</p> : null}
      <p className="text-[12.5px] text-muted-2">anonymous. you rank the experience, never the people.</p>
    </section>
  );

  if (result) {
    return shell(
      <div className="flex items-center gap-4">
        <span className="mono flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-lavender text-[17px] text-lavender">{(result.stars * 2).toFixed(1)}</span>
        <div className="flex flex-col gap-1">
          <p className="display text-[1.6rem] leading-none">#{result.rank} of {result.of} {noun}</p>
          <Link href={`/app/starboard?kind=${kind}`} className="text-[13px] font-semibold text-lavender">see your starboard →</Link>
        </div>
      </div>,
    );
  }

  if (!bucket) {
    return shell(
      <>
        <p className="display text-[1.5rem] leading-none">{mine ? `you gave it ${(mine * 2).toFixed(1)}. rank it again?` : "how was it?"}</p>
        <div className="grid grid-cols-3 gap-2">
          {BUCKETS.map((b) => (
            <button key={b.id} type="button" disabled={pending} onClick={() => pick(b.id)} className="flex flex-col items-center gap-2 rounded-2xl border border-line px-1 py-3.5 text-[12.5px] font-medium hover:border-lavender">
              <span className={`h-3.5 w-3.5 rounded-full ${b.id === "loved" ? "bg-lavender" : b.id === "fine" ? "bg-bone/70" : "bg-bone/25"}`} aria-hidden="true" />
              {b.label}
            </button>
          ))}
        </div>
      </>,
    );
  }

  const mid = Math.floor((lo + hi) / 2);
  const other = same[mid];
  if (!other) return shell(<p className="text-muted">saving…</p>);
  const card = (title: string, tag: string, onClick: () => void) => (
    <button type="button" disabled={pending} onClick={onClick} className="flex min-w-0 flex-1 flex-col items-start gap-2 rounded-2xl border border-line p-3 text-left hover:border-lavender">
      <span className="flex h-16 w-full items-center justify-center rounded-xl bg-wine"><KindIcon kind={kind} className="h-8 w-8 text-bone/60" /></span>
      <span className="mono text-[10px] text-lavender-soft">{tag}</span>
      <span className="display w-full truncate text-[1.2rem] leading-tight">{title.toLowerCase()}</span>
    </button>
  );
  return shell(
    <>
      <div className="flex items-baseline justify-between">
        <p className="display text-[1.4rem]">which did you like more?</p>
        <button type="button" onClick={() => setBucket(null)} className="text-[12px] text-muted-2">undo</button>
      </div>
      <div className="flex items-stretch gap-2.5">
        {card(place, "this one", () => answer(true))}
        <span className="display self-center text-muted-2">or</span>
        {card(other.place, `your #${better + mid + 1} ${kindLabel(kind)}`, () => answer(false))}
      </div>
      <button type="button" onClick={() => save(bucket, mid, same.length)} className="self-center text-[13px] text-muted underline underline-offset-4">too close to call</button>
    </>,
  );
}
