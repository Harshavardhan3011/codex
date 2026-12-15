"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PasswordField } from "./PasswordField";
import { authentication } from "../../services/authentication";
import type { AuthMode } from "../../config/navigation.config";
export function Auth({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const registration = mode === "register",
    reset = mode === "forgot-password";
  return (
    <section className="wrap auth-wrap">
      <div className="panel auth">
        <h1>
          {reset
            ? "Get back into your account"
            : registration
              ? "Create your account"
              : "Sign in"}
        </h1>
        <p>Sign-in and registration are unavailable in this preview.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(authentication.preview(mode).message);
          }}
        >
          {registration && (
            <label className="field">
              Full name
              <input required placeholder="Full name" />
            </label>
          )}
          <label className="field">
            Email
            <input required type="email" placeholder="name@example.com" />
          </label>
          {!reset && <PasswordField />}
          <button className="button" type="submit">
            {reset ? "Request reset" : registration ? "Register" : "Sign in"} →
          </button>
        </form>
        {message && (
          <p role="status" className="notice">
            {message}
          </p>
        )}
        <button
          className="button secondary"
          onClick={() => router.push("/dashboard")}
        >
          View applicant dashboard →
        </button>
        <div className="auth-links">
          <Link href="/login">Sign in</Link>
          <Link href="/register">Register</Link>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
      </div>
    </section>
  );
}
