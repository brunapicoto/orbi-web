"use client";

import { useActionState, useState } from "react";
import { planWithJuno, type JunoState } from "@/app/app/actions";
import { JunoMascot } from "@/components/app/JunoMascot";
import { NewPlanForm } from "@/components/app/NewPlanForm";
import { formatWhen } from "@/lib/app/kinds";

const VIBES = ["chill", "active", "food", "culture", "celebrate", "outdoors", "late night"];
const HOODS = ["williamsburg", "west village", "lower east side", "greenpoint", "east village", "upper east side"];
// prototype chips: dark pill, lavender when picked
const chip = "flex min-h-9 shrink-0 items-center rounded-full border border-line bg-ink px-3.5 text-[13px] font-medium text-muted peer-checked:border-lavender peer-checked:bg-lavender peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-lavender";
const field = "w-full rounded-xl border border-line bg-ink px-4 py-3 text-[14px] text-bone placeholder:text-muted-2 outline-none focus-visible:border-lavender focus-visible:ring-2 focus-visible:ring-lavender";
const legend = "mono mb-1.5 text-[10.5px] text-muted-2";

/** Juno: size, budget, day or night, the vibe, the neighborhood. One plan back, ready to post. */
export function JunoPlanner() {
  const [state, action, pending] = useActionState<JunoState, FormData>(planWithJuno, {});
  const [size, setSize] = useState<"small" | "medium" | "big">("small");
  const [budget, setBudget] = useState("$$");
  const [when, setWhen] = useState<"day" | "night">("night");
  const [vibe, setVibe] = useState("");
  const [hood, setHood] = useState("");
  const [extra, setExtra] = useState("");
  const [posting, setPosting] = useState(false);
  const pick = state.pick;

  if (pick && posting) {
    return (
      <div className="flex flex-col gap-6">
        <button type="button" onClick={() => setPosting(false)} className="mono link-draw self-start text-muted-2">← back to juno</button>
        <NewPlanForm draft={pick} initialNote={pick.note} initialOccasion={pick.occasion ?? ""} />
      </div>
    );
  }

  const row = (label: string, name: string, opts: readonly string[], value: string, set: (v: string) => void, toggle = false) => (
    <fieldset className="flex flex-col">
      <legend className={legend}>{label}</legend>
      <div className="-mx-5 flex gap-[7px] overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {opts.map((v) => (
          <label key={v} className="shrink-0 cursor-pointer">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => set(v)} onClick={() => toggle && value === v && set("")} className="peer sr-only" />
            <span className={chip}>{v}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lavender"><JunoMascot className="h-11 w-11" wave={!pending} /></span>
        <p className="display rounded-[18px] rounded-bl-[4px] bg-ink px-4 py-3 text-[1.3rem] leading-tight">
          {pending ? "looking at your lists…" : pick ? "here's one for you." : "hi, i'm juno. what's the vibe?"}
        </p>
      </div>

      <form id="juno-form" action={action} className="flex flex-col gap-3.5">
        {row("size", "size", ["small", "medium", "big"], size, (v) => setSize(v as typeof size))}
        {row("budget", "budget", ["free", "$", "$$", "$$$"], budget, setBudget)}
        {row("day or night", "when", ["day", "night"], when, (v) => setWhen(v as typeof when))}
        {row("what", "vibe", VIBES, vibe, setVibe, true)}
        <fieldset className="flex flex-col">
          <legend className={legend}>neighborhood</legend>
          <div className="-mx-5 flex gap-[7px] overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
            {HOODS.map((h) => (
              <button key={h} type="button" onClick={() => setHood(hood === h ? "" : h)} aria-pressed={hood === h} className={`flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-medium ${hood === h ? "border-lavender bg-lavender text-ink" : "border-line bg-ink text-muted"}`}>
                {h}
              </button>
            ))}
          </div>
          <input name="neighborhood" value={hood} onChange={(e) => setHood(e.target.value)} maxLength={40} placeholder="or type one: anywhere, astoria…" aria-label="neighborhood" className={`${field} mt-2`} />
        </fieldset>
        <label className="flex flex-col">
          <span className={legend}>anything else? (optional)</span>
          <input name="extra" value={extra} onChange={(e) => setExtra(e.target.value)} maxLength={200} placeholder="someone's birthday, no meat, near the L…" className={field} />
        </label>
        {state.error ? <p role="alert" className="mono text-lavender">{state.error}</p> : null}
        <button type="submit" disabled={pending} className="mt-1 min-h-[52px] rounded-full bg-bone px-8 text-[15px] font-semibold text-ink hover:bg-lavender disabled:opacity-60">
          {pending ? "juno is thinking…" : pick ? "another idea" : "ask juno"}
        </button>
      </form>

      {pick ? (
        <section aria-label="juno's plan" className="flex flex-col gap-2 overflow-hidden rounded-[20px] bg-ink p-4">
          <p className="mono text-[10px] uppercase tracking-wider text-lavender">{pick.fromYourLists ? "from your lists" : "loved in your network"}{pick.occasion ? ` · ${pick.occasion}` : ""}</p>
          <h2 className="display text-[1.9rem] leading-none">{pick.title.toLowerCase()}</h2>
          <p className="text-[13px] text-muted">
            {(pick.place || "pick the spot").toLowerCase()}
            {pick.neighborhood ? ` · ${pick.neighborhood.toLowerCase()}` : ""} · {formatWhen(new Date(pick.startsAt).toISOString())}
          </p>
          <p className="text-[13px] leading-snug text-bone">{pick.why}</p>
          <button type="button" onClick={() => setPosting(true)} className="mt-1.5 min-h-12 rounded-full bg-lavender px-6 text-[14.5px] font-semibold text-ink">make it a plan</button>
        </section>
      ) : null}

      <p className="mono text-center text-[10.5px] text-muted-2">juno suggests experiences, never people.</p>
    </div>
  );
}
