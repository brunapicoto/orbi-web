import { KindIcon } from "@/components/app/KindIcon";

/** A plan's picture: the link's cover if it has one, otherwise the kind of plan on bordeaux. */
export function PlanThumb({ plan, className = "", iconClass = "h-1/2 w-1/2" }: { plan: { kind: string; thumbnailUrl: string | null }; className?: string; iconClass?: string }) {
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} shrink-0 overflow-hidden bg-wine ${className}`}>
      {plan.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={plan.thumbnailUrl} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(120%_90%_at_80%_10%,#9b2a40_0%,#7a1428_45%,#2a0a12_100%)]">
          <KindIcon kind={plan.kind} className={`text-bone/35 ${iconClass}`} />
        </div>
      )}
    </div>
  );
}

/** "2 of 4 in · 1 more to confirm", "confirmed · 3 open", "full". Host and the friends they bring count. */
export function progressLine(p: { openSpots: number; taken: number; bringing: number; minPeople: number; status: string }) {
  const inNow = p.taken + 1 + p.bringing;
  const total = p.openSpots + 1 + p.bringing;
  if (p.status === "live") return "happening now";
  if (p.status === "past") return "it happened";
  if (p.openSpots - p.taken <= 0) return "full";
  if (inNow < p.minPeople) return `${inNow} of ${total} in · ${p.minPeople - inNow} more to confirm`;
  return `confirmed · ${total - inNow} open`;
}

/** Bars: lavender for people in, darker up to the minimum, faint after it. */
export function ProgressBars({ p }: { p: { openSpots: number; taken: number; bringing: number; minPeople: number } }) {
  const inNow = p.taken + 1 + p.bringing;
  const total = p.openSpots + 1 + p.bringing;
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < inNow ? "bg-lavender" : i < p.minPeople ? "bg-wine" : "bg-bone/10"}`} />
      ))}
    </div>
  );
}
