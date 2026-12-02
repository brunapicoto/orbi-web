"use client";

import { useState, useTransition } from "react";
import { toggleInterest } from "@/app/app/actions";

/** "i'm interested": save a plan without joining it. Shows up as "saved" on My calendar. */
export function InterestButton({ planId, saved: initial }: { planId: string; saved: boolean }) {
  const [saved, setSaved] = useState(initial);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-1 flex-col gap-1">
      <button
        type="button"
        aria-pressed={saved}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setErr("");
            setSaved((v) => !v);
            const res = await toggleInterest(planId);
            if (res.error) {
              setSaved((v) => !v);
              setErr(res.error);
            } else if (res.saved !== undefined) setSaved(res.saved);
          })
        }
        className={`flex min-h-12 items-center justify-center gap-2 rounded-full border text-[13.5px] font-medium ${saved ? "border-lavender bg-lavender text-ink" : "border-line bg-ink text-bone"}`}
      >
        <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z" strokeLinejoin="round" />
        </svg>
        {saved ? "interested" : "i'm interested"}
      </button>
      {err ? <p role="alert" className="mono text-center text-[11px] text-lavender">{err}</p> : null}
    </div>
  );
}
