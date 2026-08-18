"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import {
  isValidEmail,
  validateName,
  validatePassword,
} from "@/lib/auth/validation";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError =
      validateName(name) ||
      (!isValidEmail(email) ? "Please enter a valid email." : null) ||
      validatePassword(password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Registration failed.");
        return;
      }

      router.push(`/check-email?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <AuthAlert type="error" message={error} />}

      <GoogleAuthButton />

      <form className="np-page-auth__form" onSubmit={handleSubmit}>
        <div className="np-page__field">
          <label htmlFor="name" className="np-page__label">
            Full name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Your name"
            className="np-page__input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
          />
        </div>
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
          <label htmlFor="password" className="np-page__label">
            Password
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
          <p className="np-auth-hint">Use 8+ characters with at least one letter and one number.</p>
        </div>
        <button
          type="submit"
          className="np-page__btn np-page__btn--full"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="np-page-auth__footer">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </>
  );
}
