"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { validatePassword } from "@/lib/auth/validation";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Reset failed.");
        return;
      }

      router.push("/login?reset=1");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <>
        <AuthAlert type="error" message="Invalid or missing reset link." />
        <p className="np-page-auth__footer">
          <Link href="/forgot-password">Request a new link</Link>
        </p>
      </>
    );
  }

  return (
    <>
      {error && <AuthAlert type="error" message={error} />}

      <form className="np-page-auth__form" onSubmit={handleSubmit}>
        <div className="np-page__field">
          <label htmlFor="password" className="np-page__label">
            New password
          </label>
          <input
            id="password"
            type="password"
            placeholder="At least 8 characters"
            className="np-page__input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
          />
        </div>
        <div className="np-page__field">
          <label htmlFor="confirm" className="np-page__label">
            Confirm password
          </label>
          <input
            id="confirm"
            type="password"
            placeholder="Repeat password"
            className="np-page__input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
          />
        </div>
        <button
          type="submit"
          className="np-page__btn np-page__btn--full"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update password"}
        </button>
      </form>
    </>
  );
}
