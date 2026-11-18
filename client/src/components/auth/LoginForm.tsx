"use client";

import { authClient, useSession } from "@/lib/auth-client";
import { safeAuthRedirect, signupHref } from "@/lib/auth";
import {
  authCardStyles,
  authErrorStyles,
  authInputStyles,
  authLabelStyles,
  authPrimaryButtonStyles,
} from "@/components/auth/styles";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeAuthRedirect(searchParams.get("next"));
  const { data: session } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  useEffect(() => {
    if (!session?.user) return;
    if (!session.user.emailVerified) {
      router.replace(
        `/verify-email?email=${encodeURIComponent(session.user.email)}`,
      );
      return;
    }
    router.replace(nextPath);
  }, [session?.user, nextPath, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setUnverifiedEmail("");

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
        rememberMe: true,
      });

      if (signInError) {
        if (signInError.code === "EMAIL_NOT_VERIFIED") {
          setUnverifiedEmail(trimmedEmail);
          setError(
            "Confirm your email address before signing in. Check your inbox for the confirmation link.",
          );
          setIsSubmitting(false);
          return;
        }

        setError(
          signInError.message?.trim() ||
            "We could not sign you in. Check your details and try again.",
        );
        setIsSubmitting(false);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className={authCardStyles}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-brand-700 text-[10px] font-semibold tracking-[0.14em] uppercase">
            Welcome back
          </p>
          <h1 className="text-brand-900 mt-1.5 text-2xl font-semibold tracking-tight">
            Sign in to BluePrint
          </h1>
          <p className="text-brand-700 mt-1.5 text-xs leading-relaxed">
            Pick up where you left off and keep your projects moving.
          </p>
        </div>
        <span className="border-brand-500/70 bg-brand-200 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-indigo-600 sm:flex">
          <Lock className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className={authLabelStyles}>
            Email
          </label>
          <div className="relative">
            <Mail
              className="text-brand-700/70 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              className={`${authInputStyles} pl-10`}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className={authLabelStyles}>
            Password
          </label>
          <div className="relative">
            <Lock
              className="text-brand-700/70 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              className={`${authInputStyles} pr-11 pl-10`}
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="text-brand-700 hover:bg-brand-300 hover:text-brand-900 absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className={authErrorStyles}>
            {error}
          </p>
        )}

        {unverifiedEmail && (
          <Link
            href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
            className="text-brand-900 inline-flex items-center gap-1.5 text-xs font-semibold underline-offset-2 hover:underline"
          >
            Resend the confirmation email
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}

        <button
          type="submit"
          className={authPrimaryButtonStyles}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="h-4 w-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="bg-brand-500/80 h-px flex-1" />
        <span className="text-brand-700 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase">
          New here?
        </span>
        <span className="bg-brand-500/80 h-px flex-1" />
      </div>

      <p className="text-brand-700 mt-4 text-center text-xs">
        <Link
          href={signupHref(nextPath)}
          className="text-brand-900 font-semibold underline-offset-2 hover:underline"
        >
          Create an account
        </Link>{" "}
        and start with an empty workspace.
      </p>
    </div>
  );
};

export default LoginForm;
