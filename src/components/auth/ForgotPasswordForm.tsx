"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthAlert } from "@/components/auth/AuthAlert";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Request failed.");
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
        <button
          type="submit"
          className="np-page__btn np-page__btn--full"
          disabled={loading}
        >
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>

      <p className="np-page-auth__footer">
        <Link href="/login">Back to sign in</Link>
      </p>
    </>
  );
}
