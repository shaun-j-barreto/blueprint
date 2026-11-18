"use client";

import {
  authCardStyles,
  authErrorStyles,
  authInputStyles,
  authLabelStyles,
} from "@/components/auth/styles";
import { authClient, useSession } from "@/lib/auth-client";
import { loginHref, safeAuthRedirect, verifiedCallback } from "@/lib/auth";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MailCheck,
  Send,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Better Auth appends `?error=<code>` when a verification link fails. */
const VERIFICATION_ERRORS: Record<string, string> = {
  TOKEN_EXPIRED:
    "That confirmation link has expired. Send yourself a fresh one below.",
  INVALID_TOKEN:
    "That confirmation link is not valid. Send yourself a fresh one below.",
  USER_NOT_FOUND:
    "We could not find an account for that link. Try creating an account again.",
  EMAIL_ALREADY_VERIFIED:
    "That address is already confirmed. You can sign in instead.",
};

const VerifyEmail = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const nextPath = safeAuthRedirect(searchParams.get("next"));
  const errorCode = searchParams.get("error");
  // A failed token redirects back to the same callback with `error=...`, so the
  // error must take precedence over the `verified=1` flag.
  const isVerified = searchParams.get("verified") === "1" && errorCode === null;
  const sentParam = searchParams.get("sent") === "1";
  const emailParam = (searchParams.get("email") ?? "").trim();

  const [emailOverride, setEmailOverride] = useState<string | null>(
    emailParam || null,
  );
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(sentParam);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const signedInEmail = session?.user?.email ?? "";
  const signedInIsVerified = Boolean(session?.user?.emailVerified);
  // Prefer what the visitor typed; otherwise fall back to the link or session.
  const email = emailOverride ?? signedInEmail;

  // A confirmed session has no reason to stay on this page. The `verified=1`
  // state is exempt so the visitor sees the success confirmation first.
  useEffect(() => {
    if (isPending || isVerified) return;
    if (session?.user && signedInIsVerified) router.replace(nextPath);
  }, [
    isPending,
    isVerified,
    session?.user,
    signedInIsVerified,
    nextPath,
    router,
  ]);

  const handleResend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;

    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setFormError("Enter the email address you signed up with.");
      return;
    }

    setIsSending(true);
    setFormError("");
    setNotice("");

    try {
      const { error } = await authClient.sendVerificationEmail({
        email: trimmed,
        callbackURL: verifiedCallback(nextPath),
      });

      if (error) {
        setFormError(
          error.message?.trim() ||
            "We could not send the email. Try again in a moment.",
        );
        return;
      }

      setSent(true);
      setNotice(
        `If ${trimmed} still needs confirmation, a fresh link is on its way. Check your inbox and spam folder.`,
      );
    } catch {
      setFormError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setIsSending(false);
    }
  };

  if (isVerified) {
    return (
      <div className={authCardStyles}>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="text-brand-900 mt-4 text-2xl font-semibold tracking-tight">
          Email confirmed
        </h1>
        <p className="text-brand-700 mt-2 text-xs leading-relaxed">
          Your address is confirmed and you are signed in. Continue to your
          workspace to get started.
        </p>

        <Link
          href={nextPath}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Continue to BluePrint
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className={authCardStyles}>
      <span className="border-brand-500/80 bg-brand-200 text-brand-700 flex h-11 w-11 items-center justify-center rounded-xl border">
        {errorCode ? (
          <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
        ) : (
          <MailCheck className="h-5 w-5 text-indigo-500" aria-hidden="true" />
        )}
      </span>

      <h1 className="text-brand-900 mt-4 text-2xl font-semibold tracking-tight">
        {errorCode ? "Confirmation link problem" : "Confirm your email"}
      </h1>
      <p className="text-brand-700 mt-2 text-xs leading-relaxed">
        {errorCode
          ? "This link could not be used, but you can request a fresh one."
          : "One quick step before your workspace opens: confirm that this email address belongs to you."}
      </p>

      {errorCode && (
        <p role="alert" className={`${authErrorStyles} mt-4`}>
          {VERIFICATION_ERRORS[errorCode] ??
            "That confirmation link could not be used. Send yourself a fresh one below."}
        </p>
      )}

      {!errorCode && (
        <div className="border-brand-500/70 bg-brand-200/60 mt-4 rounded-xl border p-3.5">
          <p className="text-brand-800 flex items-center gap-1.5 text-xs font-semibold">
            <MailCheck
              className="h-3.5 w-3.5 text-indigo-500"
              aria-hidden="true"
            />
            {sent ? "Check your inbox" : "Open the link we sent"}
          </p>
          <p className="text-brand-700 mt-1 text-[11px] leading-relaxed">
            {sent ? (
              <>
                We sent a confirmation link
                {email ? (
                  <>
                    {" "}
                    to <strong className="text-brand-900">{email}</strong>
                  </>
                ) : null}
                . It expires in one hour.
              </>
            ) : (
              "The email contains a link that confirms your address. It expires in one hour and can only be used once."
            )}
          </p>
        </div>
      )}

      <form className="mt-5 space-y-3.5" onSubmit={handleResend}>
        <div>
          <label htmlFor="verify-email" className={authLabelStyles}>
            Email address
          </label>
          <div className="relative">
            <Mail
              className="text-brand-700/70 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="verify-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmailOverride(event.target.value)}
              placeholder="you@company.com"
              className={`${authInputStyles} pl-10`}
              disabled={isSending}
            />
          </div>
        </div>

        {formError && (
          <p role="alert" className={authErrorStyles}>
            {formError}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"
          >
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isSending}
          className="border-brand-500 bg-brand-100 text-brand-900 hover:bg-brand-300 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {isSending
            ? "Sending…"
            : sent
              ? "Send another link"
              : "Send confirmation link"}
        </button>
      </form>

      <p className="text-brand-700 mt-5 text-center text-xs">
        Already confirmed?{" "}
        <Link
          href={loginHref(nextPath)}
          className="text-brand-900 font-semibold underline-offset-2 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default VerifyEmail;
