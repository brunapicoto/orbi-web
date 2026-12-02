"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/app/EmptyState";
import { PlanThumb, ProgressBars, progressLine } from "@/components/app/PlanThumb";
import type { PlanView } from "@/lib/app/types";

export type MyPlan = { plan: PlanView; day: string; time: string; status: "hosting" | "going" | "saved" };
export type WeekDay = { day: string; dow: string; date: number; long: string; today: boolean };
export type ToRank = { id: string; place: string; when: string } | null;
/** a plan you checked in at: who was there is revealed, and you pick who to keep in your orbit */
export type MetPlan = { id: string; place: string; when: string; arrived: number; kind: string; thumbnailUrl: string | null };

function StatusPill({ status }: { status: MyPlan["status"] }) {
  return (
    <span className={`mono inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-[3px] text-[9.5px] ${status === "hosting" ? "bg-lavender text-ink" : status === "going" ? "bg-bone/10 text-bone" : "border border-dashed border-bone/40 text-muted-2"}`}>
      {status === "hosting" ? "hosting" : status === "going" ? "✓ going" : "★ saved"}
    </span>
  );
}

export function MyCalendar({ week, mine, toRank, met = [] }: { week: WeekDay[]; mine: MyPlan[]; toRank: ToRank; met?: MetPlan[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const hosting = mine.filter((m) => m.status === "hosting" && m.plan.status !== "live");
  // next up is something you're in; saved plans only show in the agenda
  const next = mine.find((m) => m.status !== "saved") ?? null;
  const shown = picked ? mine.filter((m) => m.day === picked) : mine;
  const days = Array.from(new Set(shown.map((m) => m.day)));
  const label = (day: string) => {
    const w = week.find((x) => x.day === day);
    if (w) return { dow: w.dow, date: w.date, today: w.today };
    const d = new Date(`${day}T12:00:00`);
    return { dow: d.toLocaleDateString("en-US", { weekday: "short" }).toLowerCase(), date: d.getDate(), today: false };
  };

  return (
    <div className="flex flex-col gap-7">
      {/* your week */}
      <div className="-mx-1 flex justify-between">
        {week.map((w) => {
          const items = mine.filter((m) => m.day === w.day);
          const lead = items.find((m) => m.status !== "saved");
          const sel = picked === w.day;
          return (
            <button
              key={w.day}
              type="button"
              onClick={() => setPicked(sel ? null : w.day)}
              aria-pressed={sel}
              aria-label={`${w.long}${items.length ? `, ${items.length} ${items.length === 1 ? "plan" : "plans"}` : ""}`}
              className="flex w-[48px] flex-col items-center gap-1.5"
            >
              <span className={`mono text-[9.5px] uppercase tracking-wider ${w.today ? "text-lavender" : "text-muted-2"}`}>{w.dow}</span>
              <span className={`relative flex h-[42px] w-[42px] items-center justify-center overflow-hidden rounded-[14px] ${sel ? "ring-2 ring-lavender" : ""} ${lead ? "" : sel ? "bg-bone text-ink" : "bg-bone/10"} ${items.length || sel ? "" : "opacity-55"}`}>
                {lead ? (
                  <>
                    <PlanThumb plan={lead.plan} className="absolute inset-0 h-full w-full" />
                    <span className="absolute inset-0 bg-ink/45" />
                  </>
                ) : null}
                <span className={`display relative text-[1.25rem] ${lead ? "text-bone" : ""}`}>{w.date}</span>
              </span>
              <span className="flex h-1 gap-[3px]" aria-hidden="true">
                {items.slice(0, 3).map((m) => <span key={m.plan.id} className={`h-1 w-1 rounded-full ${m.status === "saved" ? "bg-bone/40" : "bg-lavender"}`} />)}
              </span>
            </button>
          );
        })}
      </div>

      {/* next up */}
      {next && !picked ? (
        <Link href={`/app/plan/${next.plan.id}`} className="relative block h-[190px] overflow-hidden rounded-[22px]">
          <PlanThumb plan={next.plan} className="absolute inset-0 h-full w-full" iconClass="h-28 w-28" />
          <span className="absolute inset-0 bg-gradient-to-b from-ink/15 to-ink/90" />
          <span className="absolute left-3 top-3 flex gap-1.5">
            <span className="mono rounded-full bg-lavender px-2.5 py-1 text-[10px] text-ink">{next.plan.status === "live" ? "happening now" : "next up"}</span>
            <StatusPill status={next.status} />
          </span>
          <span className="absolute inset-x-3.5 bottom-3 flex flex-col text-bone">
            <span className="mono text-[10.5px] opacity-85">{label(next.day).today ? "today" : label(next.day).dow} · {next.time}{next.plan.neighborhood ? ` · ${next.plan.neighborhood.toLowerCase()}` : ""}</span>
            <span className="display mt-0.5 truncate text-[1.9rem] leading-none">{next.plan.title || next.plan.place.split(",")[0]}</span>
            <span className="mt-2.5 flex items-center gap-2">
              <span className="mono text-[11px]">{progressLine(next.plan)}</span>
              <span className={`ml-auto rounded-full px-3 py-2 text-[12.5px] font-semibold ${label(next.day).today ? "bg-bone text-ink" : "bg-bone/15"}`}>
                {label(next.day).today ? "check in" : `check-in opens ${label(next.day).dow}`}
              </span>
            </span>
          </span>
        </Link>
      ) : null}

      {/* hosting: how close each one is to happening */}
      {hosting.length > 0 && !picked ? (
        <section aria-labelledby="hosting-title" className="flex flex-col gap-2">
          <h2 id="hosting-title" className="display text-[1.4rem]">you&apos;re hosting</h2>
          {hosting.map(({ plan, day, time }) => (
            <Link key={plan.id} href={`/app/plan/${plan.id}`} className="flex flex-col gap-2.5 rounded-2xl bg-ink p-3">
              <span className="flex items-baseline justify-between gap-3">
                <span className="truncate text-[14.5px] font-semibold">{plan.title || plan.place.split(",")[0]}</span>
                <span className="mono shrink-0 text-[10.5px] text-muted-2">{label(day).dow} · {time}</span>
              </span>
              <ProgressBars p={plan} />
              <span className="mono flex justify-between text-[11px]">
                <span>{progressLine(plan)}</span>
                <span className="text-lavender">share →</span>
              </span>
            </Link>
          ))}
        </section>
      ) : null}

      {/* agenda by day */}
      <section aria-labelledby="week-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="week-title" className="display text-[1.4rem]">{picked ? week.find((w) => w.day === picked)?.long.toLowerCase() : "coming up"}</h2>
          {picked ? <button type="button" onClick={() => setPicked(null)} className="text-[12.5px] font-semibold text-lavender">whole week</button> : null}
        </div>
        {days.length === 0 ? (
          <EmptyState
            compact={Boolean(picked)}
            title={picked ? "a free day." : "your calendar is open."}
            text={picked ? "nothing yet. be the one who opens a plan." : "save a spot in something your orbit is doing, or open a few spots yourself. it only happens if 3 or more say yes."}
            actions={[{ href: "/app/orbi", label: "explore your orbi" }, { href: "/app/new", label: "host something", primary: true }]}
          />
        ) : (
          days.map((day) => {
            const l = label(day);
            return (
              <div key={day} className="flex gap-3">
                <div className="w-10 shrink-0 pt-1 text-center">
                  <p className={`mono text-[9.5px] uppercase ${l.today ? "text-lavender" : "text-muted-2"}`}>{l.dow}</p>
                  <p className="display text-[1.6rem] leading-none">{l.date}</p>
                </div>
                <ul className="flex min-w-0 flex-1 flex-col gap-2">
                  {shown.filter((m) => m.day === day).map(({ plan, time, status }) => (
                    <li key={plan.id}>
                      <Link href={`/app/plan/${plan.id}`} className={`flex items-center gap-3 rounded-2xl p-2.5 ${status === "saved" ? "border border-dashed border-line" : "bg-ink"}`}>
                        <PlanThumb plan={plan} className="h-[46px] w-[46px] rounded-xl" />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-[14px] font-semibold">{plan.title || plan.place.split(",")[0]}</span>
                          <span className="truncate text-[11.5px] text-muted-2">{time}{plan.neighborhood ? ` · ${plan.neighborhood}` : ""}</span>
                          <span className="mono mt-0.5 text-[10px] text-lavender">{progressLine(plan)}</span>
                        </span>
                        <StatusPill status={status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </section>

      {/* after the plan */}
      {!picked ? (
        <section aria-labelledby="after-title" className="flex flex-col gap-2">
          <h2 id="after-title" className="display text-[1.4rem]">after the plan</h2>
          {met.map((m) => (
            <Link key={m.id} href={`/app/plan/${m.id}#orbit-title`} className="flex items-center gap-3 rounded-2xl bg-lavender p-3 text-ink">
              <span className="relative h-[46px] w-[46px] shrink-0">
                <PlanThumb plan={m} className="h-[46px] w-[46px] rounded-xl" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14px] font-semibold">who did you meet at {m.place.toLowerCase()}?</span>
                <span className="text-[12px]">{m.arrived} showed up · keep the ones you clicked with in your orbit</span>
              </span>
              <span aria-hidden="true">›</span>
            </Link>
          ))}
          {toRank ? (
            <Link href={`/app/memories/${toRank.id}`} className="flex items-center gap-3 rounded-2xl bg-ink p-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14px] font-semibold">{toRank.place} · {toRank.when}</span>
                <span className="text-[12px] text-lavender">how was it? put it on your starboard</span>
              </span>
              <span aria-hidden="true" className="text-muted-2">›</span>
            </Link>
          ) : null}
          <Link href="/app/starboard" className="flex items-center gap-3 rounded-2xl border border-line px-3.5 py-3 text-[13px]">
            <span className="font-semibold">your starboard</span>
            <span className="text-muted-2">· your best plans, by type</span>
            <span aria-hidden="true" className="ml-auto text-muted-2">›</span>
          </Link>
        </section>
      ) : null}
    </div>
  );
}
