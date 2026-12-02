"use client";

import { useActionState, useState, useTransition } from "react";
import { acceptInvite, authAction, saveName, setPassword, type FormState } from "@/app/app/actions";

const field =
  "w-full rounded-2xl border border-line bg-ink-2 px-4 py-3.5 text-[17px] text-bone placeholder:text-muted-2 outline-none focus-visible:border-lavender focus-visible:ring-2 focus-visible:ring-lavender";
const primary =
  "mono min-h-14 rounded-full bg-bordeaux px-8 text-[15px] text-bone transition-colors hover:bg-lavender hover:text-ink disabled:opacity-60";

type AuthMode = "signin" | "signup" | "forgot" | "magic";

/** Email + password (sign in, create account, forgot), with the email link kept as an option. */
export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(authAction, {});
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  if (state.ok) {
    return (
      <div role="status" className="flex flex-col gap-3">
        <p className="display text-[2rem]">check your email.</p>
        <p className="text-muted">
          {mode === "forgot" ? "we sent a link to set a new password to " : mode === "signup" ? "confirm your account with the link we sent to " : "we sent a sign-in link to "}
          <span className="text-bone">{state.sentTo}</span>. it works once, so open it in this browser.
        </p>
        <button type="button" onClick={() => location.reload()} className="mono link-draw self-start text-lavender">back to sign in</button>
      </div>
    );
  }
  const err = state.fieldErrors ?? {};
  const go = (m: AuthMode) => () => setMode(m);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="mode" value={mode} />
      {mode !== "signin" ? (
        <p className="display text-[1.4rem] text-lavender">
          {mode === "signup" ? "create your account:" : mode === "forgot" ? "set a new password:" : "email me a sign-in link:"}
        </p>
      ) : null}
      <label htmlFor="li-email" className="mono text-muted-2">email</label>
      <input id="li-email" name="email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} aria-invalid={!!err.email} aria-describedby={err.email ? "li-email-e" : undefined} />
      {err.email ? <p id="li-email-e" className="mono text-lavender">{err.email}</p> : null}
      {mode === "signin" || mode === "signup" ? (
        <>
          <label htmlFor="li-pw" className="mono text-muted-2">{mode === "signup" ? "new password" : "password"}</label>
          <input id="li-pw" name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required className={field} aria-invalid={!!err.password} aria-describedby={err.password ? "li-pw-e" : undefined} />
          {err.password ? <p id="li-pw-e" className="mono text-lavender">{err.password}</p> : null}
        </>
      ) : null}
      {mode === "signup" ? (
        <>
          <label htmlFor="li-pw2" className="mono text-muted-2">confirm password</label>
          <input id="li-pw2" name="confirm" type="password" autoComplete="new-password" required className={field} aria-invalid={!!err.confirm} aria-describedby={err.confirm ? "li-pw2-e" : undefined} />
          {err.confirm ? <p id="li-pw2-e" className="mono text-lavender">{err.confirm}</p> : null}
        </>
      ) : null}
      {state.error ? <p role="alert" className="mono text-lavender">{state.error}</p> : null}
      <button type="submit" disabled={pending} className={`${primary} mt-1`}>
        {pending ? "one sec…" : mode === "signin" ? "sign in" : mode === "signup" ? "create account" : mode === "forgot" ? "send me a reset link" : "send me a sign-in link"}
      </button>
      <div className="flex flex-col items-start gap-2.5 pt-1 text-[15px] text-lavender-soft">
        {mode === "signin" ? (
          <>
            <button type="button" onClick={go("forgot")} className="link-draw">forgot password? (or create one)</button>
            <button type="button" onClick={go("magic")} className="link-draw">or email me a sign-in link</button>
          </>
        ) : (
          <button type="button" onClick={go("signin")} className="link-draw">back to sign in with password</button>
        )}
      </div>
      {mode !== "signup" ? (
        <p className="pt-3 text-[15px] text-muted">
          new here?{" "}
          <button type="button" onClick={go("signup")} className="link-draw text-lavender">create an account</button>
          {" "}with email and password. a friend&apos;s invite puts you in their orbit.
        </p>
      ) : (
        <p className="pt-3 text-[15px] text-muted">then a friend&apos;s invite puts you in their orbit.</p>
      )}
    </form>
  );
}

/** New password, confirmed. Used after "forgot password?" and in settings. */
export function SetPasswordForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, {});
  const err = state.fieldErrors ?? {};
  if (state.ok) return <p role="status" className="mono text-lavender">password saved. next time, sign in with your email and password.</p>;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label htmlFor="sp-pw" className="mono text-muted-2">new password</label>
      <input id="sp-pw" name="password" type="password" autoComplete="new-password" required className={field} aria-invalid={!!err.password} />
      {err.password ? <p className="mono text-lavender">{err.password}</p> : null}
      <label htmlFor="sp-pw2" className="mono text-muted-2">confirm password</label>
      <input id="sp-pw2" name="confirm" type="password" autoComplete="new-password" required className={field} aria-invalid={!!err.confirm} />
      {err.confirm ? <p className="mono text-lavender">{err.confirm}</p> : null}
      {state.error ? <p role="alert" className="mono text-lavender">{state.error}</p> : null}
      <button type="submit" disabled={pending} className={`${primary} mt-1`}>{pending ? "saving…" : "save password"}</button>
    </form>
  );
}

export function NameForm({ next, current = "", cta = "continue" }: { next?: string; current?: string; cta?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveName, {});
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label htmlFor="nf-name" className="mono text-muted-2">
        first name
      </label>
      <input id="nf-name" name="firstName" defaultValue={current} autoComplete="given-name" required maxLength={40} className={field} aria-invalid={!!state.fieldErrors?.firstName} aria-describedby={state.fieldErrors?.firstName ? "nf-name-e" : undefined} />
      {state.fieldErrors?.firstName ? <p id="nf-name-e" className="mono text-lavender">{state.fieldErrors.firstName}</p> : null}
      {state.error ? <p role="alert" className="mono text-lavender">{state.error}</p> : null}
      {state.ok ? <p role="status" className="mono text-lavender">saved.</p> : null}
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "saving…" : cta}
      </button>
    </form>
  );
}

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      (document.getElementById("cl-url") as HTMLInputElement | null)?.select();
    }
  };
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="cl-url" className="sr-only">
        your invite link
      </label>
      <input id="cl-url" readOnly value={url} className={`${field} mono text-[14px] text-lavender-soft`} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" onClick={copy} className={primary}>
        {copied ? "link copied" : "copy invite link"}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "invite link copied" : ""}
      </span>
    </div>
  );
}

export function AcceptInvite({ code, name }: { code: string; name: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await acceptInvite(code);
            if (res?.error) setError(res.error);
          })
        }
        className={primary}
      >
        {pending ? "connecting…" : `connect with ${name.toLowerCase()}`}
      </button>
      <p aria-live="polite" className="mono min-h-5 text-lavender">
        {error ?? ""}
      </p>
    </div>
  );
}
