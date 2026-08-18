"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { AuthSpamHint } from "@/components/auth/AuthSpamHint";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

const OAUTH_ERRORS: Record<string, string> = {
  cancelled: "Google sign-in was cancelled.",
  invalid_state: "Google sign-in expired. Please try again.",
  not_configured: "Google sign-in is temporarily unavailable.",
  rate_limited: "Too many sign-in attempts. Please wait and try again.",
  failed: "Google sign-in failed. Please try again.",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified") === "1";
  const reset = searchParams.get("reset") === "1";
  const oauthError = searchParams.get("oauth_error") ?? "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(OAUTH_ERRORS[oauthError] ?? "");
  const [info, setInfo] = useState(
    verified
      ? "Email verified! You can now sign in."
      : reset
        ? "Password updated. You can now sign in."
        : "",
  );
  const [loading, setLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo(verified || reset ? info : "");
    setResendMessage("");
    setUnverifiedEmail("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "EMAIL_NOT_VERIFIED") {
          setUnverifiedEmail(email.trim().toLowerCase());
        }
        setError(data.error ?? "Sign in failed.");
        return;
      }

      router.push(data.user?.role === "ADMIN" ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!unverifiedEmail) return;
    setResendLoading(true);
    setResendMessage("");

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const data = await res.json();
      setResendMessage(data.message ?? data.error ?? "Request completed.");
    } catch {
      setResendMessage("Failed to resend. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <>
      {info && <AuthAlert type="success" message={info} />}
      {error && <AuthAlert type="error" message={error} />}
      {resendMessage && <AuthAlert type="info" message={resendMessage} />}

      <GoogleAuthButton />

      <form className="np-page-auth__form" onSubmit={handleSubmit}>
        <div className="np-page__field">
          <label htmlFor="email" className="np-page__label">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            className="np-page__input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={254}
            autoComplete="email"
          />
        </div>
        <div className="np-page__field">
          <div className="np-auth-label-row">
            <label htmlFor="password" className="np-page__label">
              Password
            </label>
            <Link href="/forgot-password" className="np-auth-link">
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            placeholder="Your password"
            className="np-page__input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            maxLength={128}
            autoComplete="current-password"
          />
        </div>
        <button
          type="submit"
          className="np-page__btn np-page__btn--full"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      {unverifiedEmail && (
        <>
          <button
            type="button"
            className="np-auth-resend"
            onClick={handleResend}
            disabled={resendLoading}
          >
            {resendLoading ? "Sending..." : "Resend verification email"}
          </button>
          <AuthSpamHint />
        </>
      )}

      <p className="np-page-auth__footer">
        Don&apos;t have an account? <Link href="/signup">Sign up</Link>
      </p>
    </>
  );
}
