import { AppHeader, PageTitle } from "@/components/app/AppHeader";
import { MyCalendar, type MetPlan, type MyPlan, type ToRank, type WeekDay } from "@/components/app/MyCalendar";
import { TIME_ZONE, formatWhen } from "@/lib/app/kinds";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** My calendar: everything that's yours — your week, what's next, what you host, what to rank. */
export default async function MyCalendarPage() {
  const { store, me } = await requireMe("/app");
  const [plans, memories, interests] = await Promise.all([store.plans(), store.memories(), store.interests()]);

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

  // yours: hosting, going, and the ones you saved with "i'm interested"
  const mine: MyPlan[] = plans
    .filter((p) => (p.isHost || p.joined || interests.includes(p.id)) && p.status !== "past")
    .sort((a, b) => (a.status === "live" ? -1 : 0) - (b.status === "live" ? -1 : 0) || a.startsAt.localeCompare(b.startsAt))
    .map((p) => ({
      plan: p, day: nyDay(new Date(p.startsAt)), time: formatWhen(p.startsAt).split(" · ")[1],
      status: (p.isHost ? "hosting" : p.joined ? "going" : "saved") as MyPlan["status"],
    }));

  const unrated = memories.find((m) => m.inIt && m.myRating == null);
  const toRank: ToRank = unrated
    ? { id: unrated.id, place: unrated.place.split(",")[0], when: new Date(`${unrated.happenedOn}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toLowerCase() }
    : null;

  // after the plan: ones you checked in at in the last 2 weeks, so you can see who you met and keep them in your orbit
  const met: MetPlan[] = plans
    .filter((p) => p.status === "past" && (p.isHost || p.joined) && p.meCheckedIn && Date.now() - new Date(p.startsAt).getTime() < 14 * 86400_000)
    .reverse()
    .slice(0, 3)
    .map((p) => ({ id: p.id, place: (p.title || p.place).split(",")[0], when: formatWhen(p.startsAt).split(" · ")[0], arrived: p.arrived, kind: p.kind, thumbnailUrl: p.thumbnailUrl }));

  const hosting = mine.filter((m) => m.status === "hosting").length;
  const saved = mine.filter((m) => m.status === "saved").length;
  const committed = mine.length - saved;

  return (
    <div className="flex flex-col gap-6">
      <AppHeader neighborhood={me.neighborhood} photoUrl={me.photoUrl} initial={me.firstName.slice(0, 1).toLowerCase()} />
      <PageTitle kicker={`${committed} ${committed === 1 ? "plan" : "plans"} · ${hosting} hosting · ${saved} saved`} title="my calendar." />
      <MyCalendar week={week} mine={mine} toRank={toRank} met={met} />
    </div>
  );
}
