import { JunoPlanner } from "@/components/app/JunoPlanner";
import { JunoTabs } from "@/components/app/JunoTabs";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** Juno, the little astronaut planner: for the moments nobody can decide. */
export default async function Juno() {
  await requireMe("/app/juno");
  return (
    <div className="flex flex-col gap-8">
      <JunoTabs current="juno" />
      <header className="flex flex-col gap-2">
        <h1 className="display text-[2.6rem] leading-none">nobody can decide?</h1>
        <p className="text-[15px] text-muted">
          juno is named after the nasa probe orbiting jupiter. it keeps your plans in orbit, so your friends never drift too far.
        </p>
      </header>
      <JunoPlanner />
    </div>
  );
}
