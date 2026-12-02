"use client";

import { useState } from "react";

/** The prototype's "share with friends" pill: same public link, sits next to "i'm interested". */
export function ShareButton({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/p/${slug}`;
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // cancelled
    }
  };
  return (
    <button type="button" onClick={share} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-ink text-[13.5px] font-medium text-bone">
      <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M12 4v12M7 9l5-5 5 5M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" /></svg>
      {copied ? "link copied" : "share with friends"}
    </button>
  );
}

/** Share a plan with a link (WhatsApp, iMessage...). The link shows a preview, never who's in. */
export function ShareLink({ slug, isHost }: { slug: string; isHost: boolean }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/p/${slug}`;
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // cancelled
    }
  };
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-line p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="mono text-muted-2">/p/{slug}</span>
        <button type="button" onClick={share} className="mono min-h-11 rounded-full bg-bone px-5 text-[13px] text-ink hover:bg-lavender">
          {copied ? "copied" : "share link"}
        </button>
      </div>
      <p className="text-[14px] text-muted-2">
        {isHost
          ? "send it to friends. people outside your orbit join it by connecting with you first."
          : "anyone with it sees the plan and the count, never who's in."}
      </p>
    </div>
  );
}
