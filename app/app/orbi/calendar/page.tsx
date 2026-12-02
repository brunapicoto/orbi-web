import { AppHeader, PageTitle } from "@/components/app/AppHeader";
import type { WeekDay } from "@/components/app/MyCalendar";
import { OrbiCalendar, type DayPlan } from "@/components/app/OrbiCalendar";
import { ViewToggle } from "@/components/app/ViewToggle";
import { TIME_ZONE, formatWhen } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** Your orbi, as a calendar: the next 7 days of plans you can see. */
export default async function OrbiCalendarPage() {
  const { store, me } = await requireMe("/app/orbi/calendar");
  const plans = await store.plans();
  const nyDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() + i * 86400_000);
    return {
      day: nyDay(d),
      dow: d.toLocaleDateString("en-US", { weekday: "short", timeZone: TIME_ZONE }).toLowerCase(),
      date: Number(d.toLocaleDateString("en-US", { day: "numeric", timeZone: TIME_ZONE })),
      long: d.toLocaleDateString("en-US", { weekday: "long", timeZone: TIME_ZONE }),
      today: i === 0,
    };
  });
  const inWeek = new Set(week.map((w) => w.day));
  const dayPlans: DayPlan[] = plans
    .filter((p) => p.status !== "past" && inWeek.has(nyDay(new Date(p.startsAt))))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((p) => ({ plan: p, day: nyDay(new Date(p.startsAt)), time: formatWhen(p.startsAt).split(" · ")[1] }));

  return (
    <div className="flex flex-col gap-5">
      <AppHeader neighborhood={me.neighborhood} photoUrl={me.photoUrl} initial={me.firstName.slice(0, 1).toLowerCase()} />
      <PageTitle kicker="pick a day" title="what's your orbi into?" right={<ViewToggle current="calendar" />} />
      <OrbiCalendar week={week} plans={dayPlans} />
    </div>
  );
}
