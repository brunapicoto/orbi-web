"use client";

import { NewPlanForm } from "@/components/app/NewPlanForm";

/** The "+" screen: the form. Pasting a link lives in the box at the top of the page (→ /app/new/link). */
export function NewPlanScreen({ initialKind, initialPlace = "", initialNeighborhood = "" }: { initialKind: string; initialPlace?: string; initialNeighborhood?: string }) {
  return <NewPlanForm initialKind={initialKind} initialPlace={initialPlace} initialNeighborhood={initialNeighborhood} />;
}
