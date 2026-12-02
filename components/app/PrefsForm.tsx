"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { savePrefs, type FormState } from "@/app/app/actions";
import { KindIcon } from "@/components/app/KindIcon";
import { KINDS, TOPICS } from "@/lib/app/kinds";
import { AREAS, SIZES, TIMES } from "@/lib/app/rank";
import type { Prefs } from "@/lib/app/types";

// prototype chips: dark pill, lavender with a check when picked
const chip =
  "flex min-h-11 items-center gap-2 rounded-full border border-line bg-ink px-4 text-[14px] font-medium text-bone transition-colors peer-checked:border-lavender peer-checked:bg-lavender peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-lavender";

const STEPS = [
  { q: "what are you into?" },
  { q: "when are you free?" },
  { q: "where do you go?" },
] as const;

/** "tell us what you're into": three steps, one form. Private, only orders the plans you already see. */
export function PrefsForm({ prefs, next, first }: { prefs: Prefs | null; next?: string; first?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(savePrefs, {});
  const [step, setStep] = useState(0);
  const has = (list: string[] | undefined, v: string) => Boolean(list?.includes(v));
  const last = step === STEPS.length - 1;
  const show = (i: number) => (i === step ? "flex" : "hidden");

  return (
    <form action={action} className="flex min-h-[70dvh] flex-col">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <div className="flex gap-1.5" aria-hidden="true">
        {STEPS.map((_, i) => <span key={i} className={`h-[3px] flex-1 rounded-full ${i <= step ? "bg-lavender" : "bg-bone/15"}`} />)}
      </div>
      <p className="mono mt-6 text-[11px] text-lavender-soft">0{step} · tell us what you&apos;re into</p>
      <h1 className="display mt-2 text-[2.6rem] leading-none" aria-live="polite">{STEPS[step].q}</h1>
      <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">pick as many as you like. plans show up in the order that fits you. only you see your answers.</p>

      <div className="mt-6 flex-1">
        {/* step 1: kinds, and the field for networking */}
        <fieldset className={`${show(0)} flex-col gap-6`}>
          <legend className="sr-only">what are you into</legend>
          <div className="flex flex-wrap gap-[9px]">
            {KINDS.filter((k) => k.id !== "other").map((k) => (
              <label key={k.id} className="cursor-pointer">
                <input type="checkbox" name="kinds" value={k.id} defaultChecked={has(prefs?.kinds, k.id)} className="peer sr-only" />
                <span className={chip}>
                  <KindIcon kind={k.id} className="h-4 w-4" />
                  {k.label}
                </span>
              </label>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="mono text-[11px] text-muted-2">your field · for networking plans · optional</span>
            <div className="flex flex-wrap gap-[9px]">
              {TOPICS.map((t) => (
                <label key={t.id} className="cursor-pointer">
                  <input type="checkbox" name="topics" value={t.id} defaultChecked={has(prefs?.topics, t.id)} className="peer sr-only" />
                  <span className={chip}>{t.label}</span>
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        {/* step 2: when, and the size of group */}
        <fieldset className={`${show(1)} flex-col gap-6`}>
          <legend className="sr-only">when are you free</legend>
          <div className="flex flex-wrap gap-[9px]">
            {TIMES.map((t) => (
              <label key={t.id} className="cursor-pointer">
                <input type="checkbox" name="times" value={t.id} defaultChecked={has(prefs?.times, t.id)} className="peer sr-only" />
                <span className={chip}>{t.label}</span>
              </label>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="mono text-[11px] text-muted-2">your kind of group</span>
            <div className="flex flex-wrap gap-[9px]">
              {SIZES.map((sz) => (
                <label key={sz.id} className="cursor-pointer">
                  <input type="radio" name="groupSize" value={sz.id} defaultChecked={prefs?.groupSize === sz.id} className="peer sr-only" />
                  <span className={chip}>{sz.label}</span>
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        {/* step 3: where */}
        <fieldset className={`${show(2)} flex-col gap-6`}>
          <legend className="sr-only">where do you go</legend>
          <div className="flex flex-wrap gap-[9px]">
            {AREAS.map((a) => (
              <label key={a.id} className="cursor-pointer">
                <input type="checkbox" name="areas" value={a.id} defaultChecked={has(prefs?.areas, a.id)} className="peer sr-only" />
                <span className={chip}>{a.label}</span>
              </label>
            ))}
          </div>
          <p className="text-[13px] text-muted-2">orbi never hides a plan, and it never looks at who&apos;s going.</p>
        </fieldset>
      </div>

      {state.error ? <p role="alert" className="mono mb-3 text-lavender">{state.error}</p> : null}
      {state.ok ? <p role="status" className="mono mb-3 text-lavender">saved. your plans are re-ordered.</p> : null}

      <div className="mt-6 flex gap-2.5">
        {step > 0 ? (
          <button type="button" onClick={() => setStep(step - 1)} className="min-h-[52px] rounded-full border border-line px-5 text-[14px] text-bone">back</button>
        ) : null}
        {last ? (
          <button type="submit" disabled={pending} className="min-h-[52px] flex-1 rounded-full bg-bone px-8 text-[15px] font-semibold text-ink hover:bg-lavender disabled:opacity-60">
            {pending ? "saving…" : first ? "show me plans" : "save"}
          </button>
        ) : (
          <button type="button" onClick={() => setStep(step + 1)} className="min-h-[52px] flex-1 rounded-full bg-bone px-8 text-[15px] font-semibold text-ink hover:bg-lavender">next</button>
        )}
      </div>
      {first ? (
        <Link href={next ?? "/app"} className="mono link-draw mt-4 self-center text-[12px] text-muted-2">skip for now</Link>
      ) : null}
    </form>
  );
}
