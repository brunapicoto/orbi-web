import Link from "next/link";
import { PrefsForm } from "@/components/app/PrefsForm";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** "tell us what you're into": the prototype's three-step quiz. */
export default async function Preferences({ searchParams }: { searchParams: Promise<{ first?: string; next?: string }> }) {
  const { store } = await requireMe("/app/preferences");
  const { first, next } = await searchParams;
  const prefs = await store.prefs();
  const isFirst = Boolean(first);
  return (
    <div className="flex flex-col gap-6">
      {!isFirst ? (
        <Link href="/app/orbi" aria-label="back" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bone/10 text-bone">‹</Link>
      ) : null}
      <PrefsForm prefs={prefs} first={isFirst} next={isFirst ? (next?.startsWith("/app") ? next : "/app") : undefined} />
    </div>
  );
}
