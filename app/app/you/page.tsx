import Link from "next/link";
import { signOut } from "@/app/app/actions";
import { NameForm } from "@/components/app/Forms";
import { AvatarPicker, ProfileForm } from "@/components/app/ProfileBits";
import { StarboardIcon } from "@/components/app/TabBar";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** You: your numbers, your orbit, about you. Your plans themselves live on My calendar. */
export default async function You() {
  const { store, me } = await requireMe("/app/you");
  const [plans, mutuals, memories] = await Promise.all([store.plans(), store.mutuals(), store.memories()]);
  const went = plans.filter((p) => p.status === "past" && (p.isHost || p.joined)).length;
  const hosted = plans.filter((p) => p.isHost).length;
  const upcoming = plans.filter((p) => p.joined && (p.status === "open" || p.status === "on")).length;
  const hosting = plans.filter((p) => p.isHost && (p.status === "open" || p.status === "on")).length;
  const ranked = memories.filter((m) => m.inIt && m.myRating != null).length;
  const since = me.since ? new Date(me.since).toLocaleDateString("en-US", { month: "long", year: "numeric" }).toLowerCase() : null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <Link href="/app" aria-label="back" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bone/10 text-bone">‹</Link>
        <p className="mono text-[11px] tracking-wider text-muted-2">you</p>
        <Link href="/app/settings" aria-label="settings" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bone/10 text-bone">
          <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
        </Link>
      </div>

      <header className="flex items-center gap-5">
        <AvatarPicker url={me.photoUrl} initial={me.firstName.slice(0, 1).toLowerCase()} />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="display text-[2.6rem] leading-none">{me.firstName.toLowerCase()}</h1>
          <p className="mono text-[10.5px] uppercase tracking-widest text-muted-2">
            {[me.neighborhood, since ? `since ${since}` : null].filter(Boolean).join(" · ") || me.email}
          </p>
        </div>
      </header>

      <ul className="grid grid-cols-3 gap-2.5" aria-label="your numbers">
        {[
          [went, "plans"],
          [hosted, "hosted"],
          [mutuals.length, "in orbit"],
        ].map(([v, k]) => (
          <li key={k} className="flex flex-col items-center gap-1 rounded-2xl bg-ink px-2 py-4">
            <span className="display text-[2.2rem] leading-none">{v}</span>
            <span className="mono text-[10px] uppercase tracking-widest text-muted-2">{k}</span>
          </li>
        ))}
      </ul>

      {me.bio ? <p className="display rounded-2xl bg-ink px-5 py-4 text-[1.3rem] leading-snug">&ldquo;{me.bio}&rdquo;</p> : null}

      <section className="flex flex-col gap-2" aria-labelledby="plans-title">
        <h2 id="plans-title" className="mono text-[10.5px] uppercase tracking-widest text-muted-2">your plans</h2>
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl bg-ink">
          <Row href="/app" label="my calendar" value={`${upcoming} going · ${hosting} hosting`} />
          <Row href="/app/starboard" label="your starboard" value={`${ranked} ranked`} icon />
          <Row href="/app/memories" label="memories" value={`${went} past`} />
          <Row href="/app/lists" label="your lists" value="places worth a plan" />
        </ul>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="orbit-title">
        <h2 id="orbit-title" className="mono text-[10.5px] uppercase tracking-widest text-muted-2">your orbit</h2>
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl bg-ink">
          <Row href="/app/mutuals" label="in your orbit" value={`${mutuals.length} ${mutuals.length === 1 ? "person" : "people"}`} />
          <Row href="/app/mutuals" label="invite from outside" value="your link" />
        </ul>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="about-title">
        <h2 id="about-title" className="mono text-[10.5px] uppercase tracking-widest text-muted-2">about you</h2>
        <NameForm current={me.firstName} cta="save name" />
        <ProfileForm bio={me.bio ?? ""} neighborhood={me.neighborhood ?? ""} />
      </section>

      <section className="flex flex-col gap-2" aria-label="more">
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl bg-ink">
          <Row href="/app/settings" label="settings" value="password · privacy · blocked" />
          <Row href="/app/preferences" label="what you're into" value="orders your plans" />
        </ul>
        <Link href="/app/welcome?intro=1" className="mono link-draw mt-2 self-start text-[12px] text-muted-2">replay the intro</Link>
      </section>

      <form action={signOut}>
        <button type="submit" className="mono link-draw text-[12px] text-muted-2">{store.demo ? "reset the demo" : "sign out"}</button>
      </form>
    </div>
  );
}

function Row({ href, label, value, icon }: { href: string; label: string; value: string; icon?: boolean }) {
  return (
    <li>
      <Link href={href} className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-bone/5">
        <span className="flex items-center gap-2 text-[14.5px] text-bone">
          {icon ? <StarboardIcon className="h-4 w-4 text-lavender" filled /> : null}
          {label}
        </span>
        <span className="flex items-center gap-2 text-[12.5px] text-lavender">
          {value} <span aria-hidden="true" className="text-muted-2">›</span>
        </span>
      </Link>
    </li>
  );
}
