"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPlan, findPlace, type FormState } from "@/app/app/actions";
import { KindIcon } from "@/components/app/KindIcon";
import { PinPicker } from "@/components/app/map";
import type { LinkSource, PlanDraft } from "@/lib/app/fromLink";
import { KINDS, TOPICS } from "@/lib/app/kinds";
import { OCCASIONS } from "@/lib/app/occasions";

const PRICES = [
  { v: "0", label: "free" },
  { v: "1", label: "$" },
  { v: "2", label: "$$" },
  { v: "3", label: "$$$" },
];

const field =
  "w-full rounded-xl border border-line bg-ink px-4 py-3.5 text-[15px] text-bone placeholder:text-muted-2 outline-none focus-visible:border-lavender focus-visible:ring-2 focus-visible:ring-lavender";
// prototype chips: dark pill, lavender when picked
const chip =
  "flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-ink px-3.5 text-[13px] font-medium text-muted transition-colors peer-checked:border-lavender peer-checked:bg-lavender peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-lavender";
const legend = "mono mb-2 text-[11px] text-muted-2";

const TIMES = ["08:00", "11:00", "13:00", "17:00", "19:00", "20:00", "21:30"];
const timeLabel = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
};
/** the next 7 days, as local YYYY-MM-DD with a weekday and date for the chips */
function nextDays() {
  const pad = (n: number) => String(n).padStart(2, "0");
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() + i * 86400_000);
    return { ymd: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, dow: d.toLocaleDateString("en-US", { weekday: "short" }).toLowerCase(), date: d.getDate() };
  });
}

function defaultWhen() {
  const d = new Date(Date.now() + 2 * 86400_000);
  d.setHours(19, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function NewPlanForm({ initialKind = "", initialPlace = "", initialNeighborhood = "", initialNote = "", initialOccasion = "", draft, source }: {
  initialKind?: string; initialPlace?: string; initialNeighborhood?: string; initialNote?: string; initialOccasion?: string; draft?: PlanDraft; source?: LinkSource;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(createPlan, {});
  const [kind, setKind] = useState(draft?.kind ?? initialKind);
  // controlled, so what you typed survives a validation error (React resets uncontrolled fields after an action)
  const [place, setPlace] = useState(draft?.place ?? initialPlace);
  const [title, setTitle] = useState(draft?.title ?? "");
  const [neighborhood, setNeighborhood] = useState(draft?.neighborhood ?? initialNeighborhood);
  const [price, setPrice] = useState(draft?.priceLevel != null ? String(draft.priceLevel) : "");
  const [costNote, setCostNote] = useState("");
  const [occasion, setOccasion] = useState(initialOccasion);
  const [pin, setPin] = useState<{ lat: number | null; lng: number | null }>({ lat: draft?.lat ?? null, lng: draft?.lng ?? null });
  const [mapOpen, setMapOpen] = useState(!!draft);
  const [searching, startSearch] = useTransition();
  const [searchMsg, setSearchMsg] = useState("");
  const findOnMap = () =>
    startSearch(async () => {
      setSearchMsg("");
      const hit = await findPlace([place, neighborhood, "new york"].filter(Boolean).join(", "));
      if (hit) setPin({ lat: hit.lat, lng: hit.lng });
      else setSearchMsg("couldn't find that. tap the map to drop the pin.");
    });
  const [minPeople, setMinPeople] = useState(3);

  // as you type the place, try to pin it: waits for a pause in typing (the geocoder allows ~1 lookup a second)
  const lastQuery = useRef(draft?.lat != null ? [draft.place, draft.neighborhood, "new york"].filter(Boolean).join(", ") : "");
  const [autoMsg, setAutoMsg] = useState("");
  useEffect(() => {
    const q = [place.trim(), neighborhood.trim(), "new york"].filter(Boolean).join(", ");
    if (place.trim().length < 3 || q === lastQuery.current) return;
    const t = setTimeout(async () => {
      lastQuery.current = q;
      setAutoMsg("looking for it on the map…");
      const hit = await findPlace(q);
      if (lastQuery.current !== q) return; // you kept typing
      if (hit) {
        setPin({ lat: hit.lat, lng: hit.lng });
        setMapOpen(true);
        setAutoMsg(`pinned: ${hit.label}. drag it if it's not quite right.`);
      } else {
        setAutoMsg("couldn't find that yet. keep typing, or tap the map to drop the pin.");
      }
    }, 900);
    return () => clearTimeout(t);
  }, [place, neighborhood]);
  const [note, setNote] = useState(initialNote);
  const [topic, setTopic] = useState("");
  // total group (you included) and spots opened to mutuals; the rest are friends you bring
  const [total, setTotal] = useState(4);
  const [spots, setSpots] = useState(3);
  const [warn, setWarn] = useState<"min" | "max" | null>(null);
  const bringing = total - 1 - spots;
  const minShown = Math.min(minPeople, total);
  const lessTotal = () => {
    if (total <= 3) return setWarn("min");
    setTotal(total - 1);
    setSpots(Math.min(spots, total - 2));
    setWarn(null);
  };
  const moreTotal = () => {
    if (total >= 12) return;
    setTotal(total + 1);
    setWarn(null);
  };
  const lessSpots = () => {
    if (spots <= 1) return;
    setSpots(spots - 1);
    setWarn(null);
  };
  const moreSpots = () => {
    if (spots >= total - 1) return setWarn("max");
    setSpots(spots + 1);
    setWarn(null);
  };
  const [local, setLocal] = useState(() => draft?.startsAt ?? defaultWhen());
  const days = useMemo(() => nextDays(), []);
  // a day/time outside the chips (e.g. from a link) opens the full picker
  const [customWhen, setCustomWhen] = useState(() => {
    const start = draft?.startsAt ?? defaultWhen();
    return !nextDays().some((d) => d.ymd === start.slice(0, 10)) || !TIMES.includes(start.slice(11, 16));
  });
  // the picker gives a local time with no zone; send the exact moment instead
  const iso = useMemo(() => {
    const d = new Date(local);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString();
  }, [local]);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-8" noValidate>
      {source ? (
        <>
          <input type="hidden" name="sourceUrl" value={source.url} />
          <input type="hidden" name="sourceAuthor" value={source.author ?? ""} />
          <input type="hidden" name="thumbnailUrl" value={source.thumbnailUrl ?? ""} />
        </>
      ) : null}
      {draft ? (
        <div className="flex flex-col gap-2">
          <label htmlFor="np-title" className="mono text-muted-2">
            title
          </label>
          <input id="np-title" name="title" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} className={`${field} display text-[22px]`} aria-invalid={!!fe.title} />
          {fe.title ? <p className="mono text-lavender">{fe.title}</p> : null}
        </div>
      ) : null}
      <fieldset className="flex flex-col gap-1">
        <legend className={legend}>kind of plan</legend>
        <div className="-mx-5 flex gap-[7px] overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {KINDS.map((k) => (
            <label key={k.id} className="shrink-0 cursor-pointer">
              <input
                type="radio"
                name="kind"
                value={k.id}
                checked={kind === k.id}
                onChange={() => setKind(k.id)}
                className="peer sr-only"
              />
              <span className={chip}>
                <KindIcon kind={k.id} className="h-3.5 w-3.5" />
                {k.label}
              </span>
            </label>
          ))}
        </div>
        {kind === "networking" ? (
          <div className="mt-2 flex flex-col gap-3 rounded-2xl border border-line p-4">
            <span className="mono text-muted-2" id="np-topic">which field?</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="np-topic">
              {TOPICS.map((t) => (
                <label key={t.id} className="cursor-pointer">
                  <input type="radio" name="topic" value={t.id} checked={topic === t.id} onChange={() => setTopic(t.id)} className="peer sr-only" />
                  <span className="mono flex min-h-11 items-center rounded-full border border-line px-4 text-bone transition-colors peer-checked:border-lavender peer-checked:bg-lavender peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-lavender">
                    {t.label}
                  </span>
                </label>
              ))}
            </div>
            <p className="text-[15px] text-muted-2">still mutuals only, still 3 or more, still nobody knows who&apos;s coming until it starts.</p>
          </div>
        ) : null}
        {fe.kind ? <p className="mono text-lavender">{fe.kind}</p> : null}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="np-place" className={legend}>
          place or activity
        </label>
        <input id="np-place" name="place" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Monkey Bar, Prospect Park, a friend's studio" className={field} aria-invalid={!!fe.place} aria-describedby={fe.place ? "np-place-e" : undefined} />
        {fe.place ? <p id="np-place-e" className="mono text-lavender">{fe.place}</p> : null}
        {draft?.placeUnclear ? (
          <p className="rounded-2xl border border-lavender/40 px-4 py-3 text-[15px] text-lavender">
            the place isn&apos;t clear from the video{draft.unclearWhy ? `: ${draft.unclearWhy.replace(/\.$/, "")}` : ""}. check it before you post.
          </p>
        ) : null}
        <label htmlFor="np-hood" className="sr-only">neighborhood</label>
        <input id="np-hood" name="neighborhood" value={neighborhood} maxLength={40} onChange={(e) => setNeighborhood(e.target.value)} placeholder="neighborhood (west village, williamsburg…)" className={field} />
        <input type="hidden" name="lat" value={pin.lat ?? ""} />
        <input type="hidden" name="lng" value={pin.lng ?? ""} />
        {mapOpen ? (
          <div className="mt-2 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={findOnMap} disabled={searching || !place.trim()} className="mono min-h-11 rounded-full border border-line px-4 text-bone hover:border-lavender disabled:opacity-50">
                {searching ? "finding…" : "find it on the map"}
              </button>
              {pin.lat !== null ? (
                <button type="button" onClick={() => setPin({ lat: null, lng: null })} className="mono min-h-11 px-2 text-muted-2 hover:text-lavender">
                  remove pin
                </button>
              ) : null}
            </div>
            <PinPicker lat={pin.lat} lng={pin.lng} onChange={(lat, lng) => setPin({ lat, lng })} />
            <p className="text-[15px] text-muted-2" aria-live="polite">
              {searchMsg || autoMsg || (pin.lat !== null ? "drag the pin if it's not quite right." : "tap the map to drop a pin. only your mutuals see it.")}
            </p>
          </div>
        ) : (
          <>
            <button type="button" onClick={() => setMapOpen(true)} className="mono link-draw mt-1 self-start text-lavender">
              + put it on the map
            </button>
            {autoMsg ? <p className="text-[15px] text-muted-2" aria-live="polite">{autoMsg}</p> : null}
          </>
        )}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className={legend}>day</legend>
        <div className="flex gap-1.5" role="radiogroup" aria-label="day">
          {days.map((d) => {
            const on = !customWhen && local.slice(0, 10) === d.ymd;
            return (
              <button key={d.ymd} type="button" role="radio" aria-checked={on} onClick={() => { setCustomWhen(false); setLocal(`${d.ymd}T${local.slice(11, 16) || "19:00"}`); }} className={`flex flex-1 flex-col items-center rounded-xl border py-2 ${on ? "border-lavender bg-lavender text-ink" : "border-line bg-ink text-bone"}`}>
                <span className="mono text-[9.5px]">{d.dow}</span>
                <span className="display text-[1.2rem] leading-tight">{d.date}</span>
              </button>
            );
          })}
        </div>
        <span className={`${legend} mt-2`}>time</span>
        <div className="-mx-5 flex gap-[7px] overflow-x-auto px-5 pb-1 [scrollbar-width:none]" role="radiogroup" aria-label="time">
          {TIMES.map((t) => {
            const on = !customWhen && local.slice(11, 16) === t;
            return (
              <button key={t} type="button" role="radio" aria-checked={on} onClick={() => { setCustomWhen(false); setLocal(`${local.slice(0, 10)}T${t}`); }} className={`flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-medium ${on ? "border-lavender bg-lavender text-ink" : "border-line bg-ink text-muted"}`}>
                {timeLabel(t)}
              </button>
            );
          })}
        </div>
        {customWhen ? (
          <input id="np-when" type="datetime-local" value={local} onChange={(e) => setLocal(e.target.value)} className={`${field} [color-scheme:dark]`} aria-label="another day or time" aria-invalid={!!fe.startsAt} aria-describedby={fe.startsAt ? "np-when-e" : undefined} />
        ) : (
          <button type="button" onClick={() => setCustomWhen(true)} className="mono link-draw self-start text-[12px] text-lavender">another day or time</button>
        )}
        <input type="hidden" name="startsAt" value={iso} />
        {fe.startsAt ? <p id="np-when-e" className="mono text-lavender">{fe.startsAt}</p> : null}
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className={legend}>who&apos;s in</legend>
        <div className="grid grid-cols-3 gap-2">
          <Stepper value={total} label="the group" sub="you included" onLess={lessTotal} onMore={moreTotal} lessLabel="smaller group" moreLabel="bigger group" />
          <Stepper value={spots} label="open spots" sub="for mutuals" accent onLess={lessSpots} onMore={moreSpots} lessLabel="fewer open spots" moreLabel="more open spots" />
          <Stepper
            value={minShown}
            label="minimum"
            sub="to happen"
            onLess={() => setMinPeople(Math.max(3, minShown - 1))}
            onMore={() => setMinPeople(Math.min(total, minShown + 1))}
            lessLabel="lower minimum"
            moreLabel="higher minimum"
          />
        </div>
        <input type="hidden" name="openSpots" value={spots} />
        <input type="hidden" name="bringing" value={bringing} />
        <input type="hidden" name="minPeople" value={minShown} />
        <p className="text-[15px] text-muted">
          {bringing > 0
            ? `you + ${bringing} ${bringing === 1 ? "friend" : "friends"} already coming · ${spots} open to mutuals`
            : `just you so far · ${spots} open to mutuals`}
        </p>
        {warn ? (
          <p role="alert" className="rounded-2xl border border-lavender/40 px-4 py-3 text-[15px] text-lavender">
            {warn === "min"
              ? "plans start at 3: you plus at least 2."
              : `with ${total} people you can open up to ${total - 1} spots. one of them is you.`}
          </p>
        ) : null}
        <p className="text-[12.5px] text-muted-2">it&apos;s confirmed when {minShown} are in. if it doesn&apos;t get there by start time, it quietly doesn&apos;t happen.</p>
        {fe.openSpots ? <p className="mono text-lavender">{fe.openSpots}</p> : null}
      </fieldset>

      <fieldset className="flex flex-col gap-1">
        <legend className={legend}>the mood (optional)</legend>
        <div className="-mx-5 flex gap-[7px] overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {OCCASIONS.map((o) => (
            <label key={o} className="shrink-0 cursor-pointer">
              <input type="radio" name="occasion" value={o} checked={occasion === o} onChange={() => setOccasion(o)} onClick={() => occasion === o && setOccasion("")} className="peer sr-only" />
              <span className={chip}>{o}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className={legend}>price (optional)</legend>
        <div className="flex flex-wrap gap-[7px]">
          {PRICES.map((p) => (
            <label key={p.v} className="cursor-pointer">
              <input type="radio" name="priceLevel" value={p.v} checked={price === p.v} onChange={() => setPrice(p.v)} onClick={() => price === p.v && setPrice("")} className="peer sr-only" />
              <span className={`${chip} min-w-12 justify-center`}>{p.label}</span>
            </label>
          ))}
        </div>
        <label htmlFor="np-cost" className="sr-only">cost note</label>
        <input id="np-cost" name="costNote" value={costNote} maxLength={80} onChange={(e) => setCostNote(e.target.value)} placeholder="about $40 each, tickets $25…" className={field} />
        {fe.costNote ? <p className="mono text-lavender">{fe.costNote}</p> : null}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="np-note" className={legend}>
          a line for your mutuals (optional)
        </label>
        <textarea id="np-note" name="note" rows={3} maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} placeholder="what's the vibe?" className={`${field} display resize-none text-[17px]`} />
        {fe.note ? <p className="mono text-lavender">{fe.note}</p> : null}
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl bg-ink p-3.5 text-[12.5px] leading-snug text-muted">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-lavender" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>
        <span>your mutuals rsvp blind. they see &ldquo;someone with N mutuals is hosting&rdquo;. nobody sees who else is in, not even you.</span>
      </div>

      {state.error ? (
        <p role="alert" className="mono text-lavender">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="min-h-14 rounded-full bg-bone px-8 text-[15.5px] font-semibold text-ink transition-colors hover:bg-lavender disabled:opacity-60">
        {pending ? "posting…" : `post · needs ${minShown} to happen`}
      </button>
      <p className="-mt-5 text-center text-[12px] text-muted-2">{spots} {spots === 1 ? "spot" : "spots"} open to your mutuals</p>
    </form>
  );
}

/** the prototype's compact counter: label, − value +, small note */
function Stepper({ value, label, sub, accent, onLess, onMore, lessLabel, moreLabel }: {
  value: number; label: string; sub?: string; accent?: boolean; onLess: () => void; onMore: () => void; lessLabel: string; moreLabel: string;
}) {
  return (
    <div className="flex flex-col rounded-2xl bg-ink px-2.5 py-3">
      <p className="mono text-[10px] text-muted-2">{label}</p>
      <div className="mt-1.5 flex items-center justify-between">
        <button type="button" aria-label={lessLabel} onClick={onLess} className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-[17px] hover:border-lavender">−</button>
        <span className={`display text-[1.9rem] leading-none ${accent ? "text-lavender" : ""}`} aria-live="polite">{value}</span>
        <button type="button" aria-label={moreLabel} onClick={onMore} className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-[17px] hover:border-lavender">+</button>
      </div>
      {sub ? <p className="mt-1.5 text-center text-[10.5px] text-muted-2">{sub}</p> : null}
    </div>
  );
}
