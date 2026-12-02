import { SetPasswordForm } from "@/components/app/Forms";
import { requireMe } from "@/lib/app/session";

export const dynamic = "force-dynamic";

/** Where "forgot password?" lands (signed in by the email link): pick a new password. */
export default async function ResetPassword() {
  await requireMe("/app/reset-password");
  return (
    <div className="flex flex-col gap-6 pt-6">
      <header className="flex flex-col gap-2">
        <h1 className="display text-[2.6rem] leading-none text-lavender">set your password.</h1>
        <p className="text-muted">from now on, sign in with your email and this password.</p>
      </header>
      <SetPasswordForm next="/app" />
    </div>
  );
}
