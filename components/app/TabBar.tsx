"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Starboard: a small constellation, four stars joined by lines. Stars fill when the tab is active. */
export function StarboardIcon({ className = "", filled = false }: { className?: string; filled?: boolean }) {
  const star = (cx: number, cy: number, r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? r : r * 0.38;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
    }
    return <polygon points={pts.join(" ")} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" />;
  };
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M4.5 18L10 11.5L15.5 14.5L19.5 5" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
      {star(4.5, 18, 3)}
      {star(10, 11.5, 2.7)}
      {star(15.5, 14.5, 2.5)}
      {star(19.5, 5, 3.8)}
    </svg>
  );
}

type Tab = { href: string; label: string; match: (p: string) => boolean; icon: (active: boolean) => React.ReactNode };

const line = (d: string) => function LineIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
};
const CalendarIcon = line("M3.5 5h17v15h-17zM3.5 10h17M8 3v4M16 3v4");
const OrbiIcon = line("M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z");
const MemoriesIcon = line("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z");

const LEFT: Tab[] = [
  { href: "/app", label: "my calendar", match: (p) => p === "/app" || p.startsWith("/app/plan") || p.startsWith("/app/you") || p.startsWith("/app/pings"), icon: () => <CalendarIcon /> },
  { href: "/app/orbi", label: "your orbi", match: (p) => p.startsWith("/app/orbi") || p.startsWith("/app/map") || p.startsWith("/app/juno") || p.startsWith("/app/search") || p.startsWith("/app/lists"), icon: () => <OrbiIcon /> },
];
const RIGHT: Tab[] = [
  { href: "/app/starboard", label: "starboard", match: (p) => p.startsWith("/app/starboard"), icon: (a) => <StarboardIcon className="h-[22px] w-[22px]" filled={a} /> },
  { href: "/app/memories", label: "memories", match: (p) => p.startsWith("/app/memories"), icon: () => <MemoriesIcon /> },
];

export function TabBar() {
  const path = usePathname();
  if (["/app/login", "/app/welcome"].some((p) => path.startsWith(p)) || path.startsWith("/app/invite")) return null;
  return (
    <nav aria-label="app" className="fixed inset-x-0 bottom-0 z-40 px-4" style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom, 0px))" }}>
      <ul className="mx-auto flex h-[64px] max-w-md items-center justify-between rounded-[28px] bg-ink px-2.5 shadow-[0_14px_36px_-10px_rgba(0,0,0,0.6)]">
        {LEFT.map((t) => <TabItem key={t.href} tab={t} active={t.match(path)} />)}
        <li>
          <Link href="/app/new" aria-label="post a plan" className="flex h-12 w-12 items-center justify-center rounded-full bg-bone text-ink shadow-[0_6px_18px_-6px_rgba(244,241,241,0.6)] hover:bg-lavender">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </li>
        {RIGHT.map((t) => <TabItem key={t.href} tab={t} active={t.match(path)} />)}
      </ul>
    </nav>
  );
}

function TabItem({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <li>
      <Link
        href={tab.href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-12 min-w-[60px] flex-col items-center justify-center gap-[3px] text-[10.5px] font-medium ${active ? "text-bone" : "text-muted-2 hover:text-bone"}`}
      >
        {tab.icon(active)}
        <span className={active ? "" : "opacity-75"}>{tab.label}</span>
      </Link>
    </li>
  );
}
