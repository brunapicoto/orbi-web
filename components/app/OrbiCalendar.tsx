"use client";

import Link from "next/link";
import { useState } from "react";
import { KindIcon } from "@/components/app/KindIcon";
import { PlanThumb, progressLine } from "@/components/app/PlanThumb";
import { hostLine } from "@/lib/app/hostLine";
import { kindLabel } from "@/lib/app/kinds";
import type { PlanView } from "@/lib/app/types";
import type { WeekDay } from "@/components/app/MyCalendar";

export type DayPlan = { plan: PlanView; day: string; time: string };

/** Your orbi as a calendar: pick a day, see what's open that day. */
export function OrbiCalendar({ week, plans }: { week: WeekDay[]; plans: DayPlan[] }) {
  const [day, setDay] = useState(week[0].day);
  const [kind, setKind] = useState<string | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const idx = week.findIndex((w) => w.day === day);
  const w = week[idx];
  const ofDay = plans.filter((p) => p.day === day);
  const kinds = Array.from(new Set(ofDay.map((p) => p.plan.kind)));
  const list = ofDay
    .filter((p) => !kind || p.plan.kind === kind)
    .filter((p) => !openOnly || p.plan.openSpots - p.plan.taken > 0);
  const d = new Date(`${day}T12:00:00`);
  const month = d.toLocaleDateString("en-US", { month: "long" });
  const n = d.getDate();
  const ord = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";

  return (
    <div className="flex flex-col">
      <div className="-mx-1 flex justify-between pb-4">
        {week.map((x) => {
          const evs = plans.filter((p) => p.day === x.day);
          const sel = x.day === day;
          return (
            <button key={x.day} type="button" onClick={() => { setDay(x.day); setKind(null); }} aria-pressed={sel} className="flex w-[48px] flex-col items-center gap-1.5">
              <span className={`mono text-[9.5px] uppercase tracking-wider ${x.today ? "text-lavender" : "text-muted-2"}`}>{x.dow}</span>
              <span className={`display flex h-10 w-10 items-center justify-center rounded-full text-[1.3rem] ${sel ? "bg-bone text-ink" : ""}`}>{x.date}</span>
              <span className="flex h-1 gap-[3px]" aria-hidden="true">
                {evs.slice(0, 3).map((e) => <span key={e.plan.id} className={`h-1 w-1 rounded-full ${sel ? "bg-lavender" : "bg-bone/40"}`} />)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="-mx-5 flex min-h-[60vh] flex-col rounded-t-[26px] bg-ink px-5 pb-6 shadow-[0_-18px_40px_-24px_rgba(0,0,0,0.6)]">
        <span className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-bone/20" aria-hidden="true" />
        <div className="flex items-center justify-between py-3">
          <button type="button" onClick={() => idx > 0 && setDay(week[idx - 1].day)} disabled={idx === 0} aria-label="previous day" className="flex h-9 w-9 items-center justify-center text-bone disabled:text-bone/20">‹</button>
          <div className="text-center">
            <p className="display text-[1.55rem] leading-none">{w.long}, {month} {n}{ord}</p>
            <p className="mono mt-1 text-[9.5px] uppercase tracking-widest text-muted-2">{w.today ? "today · " : ""}{ofDay.length} {ofDay.length === 1 ? "plan" : "plans"} in your orbit</p>
          </div>
          <button type="button" onClick={() => idx < week.length - 1 && setDay(week[idx + 1].day)} disabled={idx === week.length - 1} aria-label="next day" className="flex h-9 w-9 items-center justify-center text-bone disabled:text-bone/20">›</button>
        </div>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          <button type="button" onClick={() => setOpenOnly((v) => !v)} className={`shrink-0 rounded-full border px-3 py-2 text-[12.5px] font-medium ${openOnly ? "border-bone bg-bone text-ink" : "border-line text-muted"}`}>spots open</button>
          {kinds.map((k) => (
            <button key={k} type="button" onClick={() => setKind(kind === k ? null : k)} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[12.5px] font-medium ${kind === k ? "border-bone bg-bone text-ink" : "border-line text-muted"}`}>
              <KindIcon kind={k} className="h-3.5 w-3.5" /> {kindLabel(k)}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="py-10 text-center">
            <p className="display text-[1.5rem]">a quiet day.</p>
            <p className="mt-1.5 text-[13px] text-muted">nothing open yet — be the one who opens a plan.</p>
            <Link href="/app/new" className="mt-4 inline-flex rounded-full bg-bone px-5 py-3 text-[13.5px] font-semibold text-ink">host something on {w.long}</Link>
          </div>
        ) : (
          <ul className="mt-1">
            {list.map(({ plan, time }) => (
              <li key={plan.id} className="border-b border-line">
                <Link href={`/app/plan/${plan.id}`} className={`flex items-center gap-3 py-2.5 ${plan.openSpots - plan.taken <= 0 && !plan.joined && !plan.isHost ? "opacity-60" : ""}`}>
                  <PlanThumb plan={plan} className="h-[62px] w-[62px] rounded-[14px]" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="display truncate text-[1.3rem] leading-tight">{plan.title || plan.place.split(",")[0]}</span>
                    <span className="mt-1 truncate text-[11.5px] text-muted-2">{w.today ? "today" : w.dow}, {time}{plan.neighborhood ? ` · ${plan.neighborhood}` : ""}</span>
                    <span className="mt-1 flex items-center justify-between gap-2">
                      <span className="truncate text-[11.5px] text-muted">{plan.isHost ? "you're hosting" : hostLine(plan.hostMutuals).replace(" is hosting", "")}</span>
                      <span className="mono shrink-0 text-[9.5px] text-lavender">{progressLine(plan)}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
