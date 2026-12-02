"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { planFromPrefs } from "@/app/app/actions";
import { JunoMascot } from "@/components/app/JunoMascot";
import { NewPlanForm } from "@/components/app/NewPlanForm";
import type { JunoPick } from "@/lib/app/juno";

/**
 * The "+" screen: the form, with Juno floating in the corner (like an assistant bubble in a chat app).
 * Tap Juno → a sheet: "want me to plan it?" → Juno reads what you're into, your lists and what's
 * popular in your orbit, and fills the form in for you to check and post.
 */
export function NewPlanScreen({ initialKind, initialPlace = "", initialNeighborhood = "", hasPrefs = true }: {
  initialKind: string; initialPlace?: string; initialNeighborhood?: string; hasPrefs?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<JunoPick | null>(null);
  const [round, setRound] = useState(0);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const ask = () =>
    start(async () => {
      setErr("");
      const res = await planFromPrefs();
      if (res.error || !res.pick) return setErr(res.error ?? "juno couldn't find one. try again.");
      setPick(res.pick);
      setRound((r) => r + 1);
      setOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

  return (
    <>
      {pick ? (
        <div className="flex items-center gap-3 rounded-2xl bg-lavender p-3 text-ink" role="status">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink"><JunoMascot className="h-8 w-8" /></span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[13.5px] font-semibold">juno picked: {pick.title.toLowerCase()}</span>
            <span className="line-clamp-2 text-[11.5px] leading-snug">{pick.why}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <button type="button" onClick={ask} disabled={pending} className="text-[12px] font-semibold underline underline-offset-2 disabled:opacity-60">{pending ? "…" : "another"}</button>
            <button type="button" onClick={() => setPick(null)} className="text-[12px] underline underline-offset-2">clear</button>
          </span>
        </div>
      ) : null}

      {pick ? (
        // a fresh form for each idea, filled in with juno's plan
        <NewPlanForm key={`juno-${round}`} draft={pick} initialNote={pick.note} initialOccasion={pick.occasion ?? ""} />
      ) : (
        <NewPlanForm initialKind={initialKind} initialPlace={initialPlace} initialNeighborhood={initialNeighborhood} />
      )}

      {/* juno, floating in the corner */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="ask juno to plan it"
        aria-expanded={open}
        className="fixed right-5 z-40 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-lavender shadow-[0_10px_28px_-8px_rgba(0,0,0,0.7)] ring-4 ring-lavender/25 transition-transform hover:scale-105"
        style={{ bottom: "calc(max(14px, env(safe-area-inset-bottom, 0px)) + 78px)" }}
      >
        <JunoMascot className="h-12 w-12" wave={!pending} />
      </button>

      {/* the sheet */}
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-[2px]" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="juno"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[26px] bg-ink px-5 pb-8 pt-3"
            style={{ paddingBottom: "max(32px, env(safe-area-inset-bottom, 0px))" }}
          >
            <span className="mx-auto block h-1 w-9 rounded-full bg-bone/20" aria-hidden="true" />
            <div className="mt-4 flex items-end gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lavender"><JunoMascot className="h-11 w-11" wave /></span>
              <p className="display rounded-[18px] rounded-bl-[4px] bg-wine px-4 py-3 text-[1.25rem] leading-tight">want me to plan it?</p>
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-muted">
              i&apos;ll use what you&apos;re into, your lists and what&apos;s popular in your orbit right now, and fill in the plan. you check it, then post.
            </p>
            {!hasPrefs ? (
              <Link href="/app/preferences" className="mt-2 inline-block text-[12.5px] font-semibold text-lavender underline underline-offset-2">tell me what you&apos;re into first, for better picks</Link>
            ) : null}
            {err ? <p role="alert" className="mono mt-3 text-[12px] text-lavender">{err}</p> : null}
            <button type="button" onClick={ask} disabled={pending} className="mt-5 min-h-[52px] w-full rounded-full bg-lavender text-[15px] font-semibold text-ink disabled:opacity-60">
              {pending ? "juno is thinking…" : "plan it for me"}
            </button>
            <div className="mt-3 flex justify-between text-[12.5px]">
              <Link href="/app/juno" className="text-muted underline underline-offset-2">pick the vibe myself</Link>
              <button type="button" onClick={() => setOpen(false)} className="text-muted">not now</button>
            </div>
            <p className="mono mt-4 text-center text-[10px] text-muted-2">juno suggests experiences, never people.</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
