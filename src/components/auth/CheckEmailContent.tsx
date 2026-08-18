"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { AuthSpamHint } from "@/components/auth/AuthSpamHint";

type CheckEmailContentProps = {
  email: string;
};

export function CheckEmailContent({ email }: CheckEmailContentProps) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    if (!email) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to resend.");
        return;
      }

      setMessage(data.message);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <AuthAlert type="error" message={error} />}
      {message && <AuthAlert type="success" message={message} />}

      <p className="np-page-auth__subtitle">
        {email ? (
          <>
            We sent a verification link to <strong>{email}</strong>. Click the link in
            the email to activate your account.
          </>
        ) : (
          <>Check your inbox for a verification link to activate your account.</>
        )}
      </p>

      <AuthSpamHint />

      {email && (
        <button
          type="button"
          className="np-page__btn np-page__btn--full np-auth-resend-btn"
          onClick={handleResend}
          disabled={loading}
        >
          {loading ? "Sending..." : "Resend verification email"}
        </button>
      )}

      <p className="np-page-auth__footer">
        <Link href="/login">Back to sign in</Link>
      </p>
    </>
  );
}
