import { JunoPlanner } from "@/components/app/JunoPlanner";
import { JunoTabs } from "@/components/app/JunoTabs";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** Juno, the little astronaut planner (named after the nasa probe orbiting jupiter): for the moments nobody can decide. */
export default async function Juno() {
  await requireMe("/app/juno");
  return (
    <div className="flex flex-col gap-5">
      <JunoTabs current="juno" />
      <h1 className="sr-only">ask juno</h1>
      <JunoPlanner />
    </div>
  );
}
