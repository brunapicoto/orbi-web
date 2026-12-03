"use client";

import { useEffect, useState, useTransition } from "react";
import { dropOrbitPick, keepInOrbit } from "@/app/app/actions";
import type { Person } from "@/lib/app/types";

/** "how would you feel about hanging with X again?": the first three mean yes, the rest mean no */
const FEELINGS = [
  "absolutely! i'd love to",
  "yes, i'd be interested",
  "i wouldn't be opposed",
  "i'd rather not see them again",
  "not sure, i don't remember them",
  "not sure, i didn't talk to them much",
] as const;
const WANTS_AGAIN = 3;

/**
 * After a plan: we learn who you want to see again, one person at a time,
 * then ask if you'd like to add the ones you'd see again to your orbit.
 * Two people who pick each other connect; a one-sided pick stays private.
 * Your answers stay on this device; only the orbit picks are saved.
 */
export function OrbitPicks({ planId, people, picked, connected }: { planId: string; people: Person[]; picked: string[]; connected: string[] }) {
  const [picks, setPicks] = useState(new Set(picked));
  const [conn, setConn] = useState(new Set(connected));
  const [feel, setFeel] = useState<Record<string, number>>({});
  const [justMatched, setJustMatched] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const key = `orbi-feel-${planId}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
      if (saved && typeof saved === "object") setFeel(saved);
    } catch {}
  }, [key]);

  const answer = (id: string, i: number | null) => {
    const next = { ...feel };
    if (i === null) delete next[id];
    else next[id] = i;
    setFeel(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  };

  const toggle = (p: Person) =>
    start(async () => {
      setError(null);
      if (picks.has(p.id)) {
        const res = await dropOrbitPick(planId, p.id);
        if (res.error) return setError(res.error);
        const next = new Set(picks);
        next.delete(p.id);
        setPicks(next);
        return;
      }
      const res = await keepInOrbit(planId, p.id);
      if (res.error) return setError(res.error);
      if (res.result === "connected") {
        setConn(new Set(conn).add(p.id));
        setJustMatched(p.firstName);
      } else {
        setPicks(new Set(picks).add(p.id));
      }
    });

  // already picked or connected: no need to ask
  const settled = (p: Person) => conn.has(p.id) || picks.has(p.id);
  const toAsk = people.filter((p) => !settled(p) && feel[p.id] === undefined);
  const current = toAsk[0];
  const step = people.length - toAsk.length + 1;
  const again = people.filter((p) => settled(p) || (feel[p.id] ?? 99) < WANTS_AGAIN);
  const notAgain = people.length - again.length;

  if (current) {
    return (
      <div className="flex flex-col gap-4 rounded-3xl bg-ink-2 p-5 ring-1 ring-line ring-inset">
        <div className="flex items-center justify-between">
          <p className="mono text-[11px] text-lavender-soft">we learn who you want to see again</p>
          <p className="mono text-[11px] text-muted-2">{step} of {people.length}</p>
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {people.map((p, i) => <span key={p.id} className={`h-[3px] flex-1 rounded-full ${i < step ? "bg-lavender" : "bg-bone/15"}`} />)}
        </div>
        <h3 className="display text-[2rem] leading-[1.05]">how would you feel about hanging with {current.firstName.toLowerCase()} again?</h3>
        <div className="flex items-center gap-3">
          {current.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <span className="display flex h-10 w-10 items-center justify-center rounded-full bg-wine text-[1.2rem]">{current.firstName.slice(0, 1).toLowerCase()}</span>
          )}
          <span className="text-[15px] font-semibold">{current.firstName}</span>
        </div>
        <ul className="flex flex-col gap-2">
          {FEELINGS.map((f, i) => (
            <li key={f}>
              <button
                type="button"
                onClick={() => answer(current.id, i)}
                className={`min-h-12 w-full rounded-2xl px-4 text-left text-[14px] transition-colors ${
                  i === 0 ? "bg-lavender font-semibold text-ink" : "border border-line text-bone hover:border-lavender"
                }`}
              >
                {f}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex justify-between text-[12.5px] text-muted">
          {step > 1 ? (
            <button type="button" className="underline underline-offset-2" onClick={() => { const prev = people[step - 2]; if (prev) answer(prev.id, null); }}>‹ back</button>
          ) : <span />}
          <span className="mono text-[10.5px] text-muted-2">only you see this. never them.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="display text-[1.8rem] leading-tight">
        {again.length ? "would you like to add them to your orbit?" : "nobody to keep this time."}
      </h3>
      {again.length ? (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-3xl bg-ink-2 ring-1 ring-line ring-inset">
          {again.map((p) => {
            const isConn = conn.has(p.id);
            const isPicked = picks.has(p.id);
            const f = feel[p.id];
            return (
              <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <span className="flex min-w-0 flex-col">
                  <span className="display text-[1.35rem]">{p.firstName.toLowerCase()}</span>
                  {f !== undefined ? <span className="mono truncate text-[10.5px] text-muted-2">you said: {FEELINGS[f]}</span> : null}
                </span>
                {isConn ? (
                  <span className="mono text-lavender">in your orbit</span>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => toggle(p)}
                    aria-pressed={isPicked}
                    className={`mono min-h-11 shrink-0 rounded-full border px-4 text-[13px] transition-colors disabled:opacity-60 ${
                      isPicked ? "border-lavender bg-lavender text-ink" : "border-line text-bone hover:border-lavender"
                    }`}
                  >
                    {isPicked ? "added" : "add to orbit"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
      {notAgain ? (
        <p className="mono text-[11px] text-muted-2">{notAgain} {notAgain === 1 ? "person" : "people"} you&apos;d rather skip. they won&apos;t see a thing.</p>
      ) : null}
      <p aria-live="polite" className="text-[15px] text-muted">
        {error ??
          (justMatched
            ? `you and ${justMatched.toLowerCase()} picked each other. you're connected now.`
            : "only mutual picks connect. if they don't pick you back, nothing happens: no notification, no trace.")}
      </p>
      <button
        type="button"
        onClick={() => { setFeel({}); try { localStorage.removeItem(key); } catch {} }}
        className="self-start text-[12.5px] text-muted underline underline-offset-2"
      >
        change my answers
      </button>
    </div>
  );
}
