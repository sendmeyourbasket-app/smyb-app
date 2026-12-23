"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../utils/supabase";
import styles from "./login.module.css";

function getSafeNextPath(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
    ? value
    : null;
}

async function resolveLoginEmail(identifier: string) {
  const response = await fetch("/api/auth/lookup-username", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier }),
  });
  const result: { email?: unknown; error?: unknown } = await response.json();

  if (!response.ok || typeof result.email !== "string" || !result.email) {
    throw new Error(
      typeof result.error === "string" ? result.error : "Invalid login credentials."
    );
  }

  return result.email;
}

export default function LoginForm({ nextValue }: { nextValue: string | null }) {
  const [loginMethod, setLoginMethod] = useState<"handle" | "email">("handle");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signupHref = nextValue === null
    ? "/signup"
    : `/signup?${new URLSearchParams([["next", nextValue]])}`;
  const loginHref = nextValue === null
    ? "/login"
    : `/login?${new URLSearchParams([["next", nextValue]])}`;

  useEffect(() => {
    let isMounted = true;

    const redirectExistingSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        const nextPath = getSafeNextPath(nextValue);
        if (isMounted && data.session && nextPath) {
          window.location.assign(nextPath);
        }
      } catch (error: unknown) {
        if (!isMounted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to check your login session. Please try again."
        );
      }
    };

    void redirectExistingSession();

    return () => {
      isMounted = false;
    };
  }, [nextValue]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setAuthNotice(null);
    setIsSubmitting(true);

    try {
      const email = await resolveLoginEmail(identifier.trim());
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      window.location.assign(getSafeNextPath(nextValue) ?? "/");
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to log in. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage(null);
    setAuthNotice(null);
    setIsSubmitting(true);

    try {
      if (!identifier.trim()) {
        throw new Error(
          loginMethod === "email"
            ? "Enter your email address to receive a password reset link."
            : "Enter your basket handle, or switch to Email Address."
        );
      }

      const email = await resolveLoginEmail(identifier.trim());
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;

      setAuthNotice({
        type: "success",
        message: "If an account matches those details, password reset instructions have been sent.",
      });
    } catch (error: unknown) {
      setAuthNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to send a password reset link.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`${styles.pageShell} flex flex-col px-5 py-5 text-[#2B363A] sm:px-8`}
      style={{
        backgroundColor: "#F47C48",
        backgroundImage: [
          "radial-gradient(at 0% 0%, #F47C48 0px, transparent 58%)",
          "radial-gradient(at 100% 0%, #F7B05B 0px, transparent 58%)",
          "radial-gradient(at 100% 100%, #2B363A 0px, transparent 62%)",
          "radial-gradient(at 0% 100%, #3E5654 0px, transparent 60%)",
          "radial-gradient(at 50% 45%, rgba(246, 244, 236, 0.45) 0px, transparent 60%)",
        ].join(", "),
      }}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
        <header className="relative z-10 flex min-h-[54px] items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="inline-flex items-center gap-2 font-bold tracking-tight text-[#2B363A] no-underline sm:gap-3">
            <Image
              src="/logo.png"
              alt="SMYB logo"
              width={72}
              height={40}
              priority
              className="h-10 w-[72px] rounded-lg bg-[#F6F4EC] object-cover object-center ring-1 ring-white/60"
            />
            <span className="text-xs sm:text-base">Send Me Your Basket</span>
          </Link>
          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Account navigation">
            <Link
              href={loginHref}
              aria-current="page"
              className="rounded-full bg-white px-2.5 py-2 text-xs font-semibold text-[#2B363A] no-underline transition hover:bg-[#F6F4EC] sm:px-4 sm:text-sm"
            >
              Log In
            </Link>
            <Link
              href={signupHref}
              className="rounded-full border border-[#2B363A]/25 bg-white/15 px-2.5 py-2 text-xs font-semibold text-[#2B363A] no-underline transition hover:border-[#2B363A]/45 hover:bg-white/30 sm:px-4 sm:text-sm"
            >
              Sign Up
            </Link>
          </nav>
        </header>

        <main className="relative z-10 grid flex-1 place-items-center py-12">
          <section
            className={`${styles.cardSurface} w-full max-w-md rounded-2xl p-8`}
            aria-labelledby="login-heading"
          >
            <h1 id="login-heading" className="mb-2 text-3xl font-bold tracking-tight text-[#2B363A]">
              Welcome back to SMYB
            </h1>
            <p className="mb-7 text-sm leading-relaxed text-slate-600">
              Sign in to manage your baskets, split requests, and privacy boundaries.
            </p>

            {errorMessage && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                {errorMessage}
              </div>
            )}
            {authNotice && (
              <div
                className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
                  authNotice.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
                role={authNotice.type === "error" ? "alert" : "status"}
              >
                {authNotice.message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div
                className="grid grid-cols-2 gap-1 rounded-xl bg-[#F6F4EC] p-1"
                role="group"
                aria-label="Choose login method"
              >
                <button
                  type="button"
                  aria-pressed={loginMethod === "handle"}
                  onClick={() => {
                    setLoginMethod("handle");
                    setIdentifier("");
                    setErrorMessage(null);
                    setAuthNotice(null);
                  }}
                  className={`rounded-lg px-2 py-2.5 text-[0.68rem] font-bold tracking-wider transition sm:text-xs ${
                    loginMethod === "handle"
                      ? "bg-[#2B363A] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#2B363A]"
                  }`}
                >
                  <span className="inline-flex items-center justify-center gap-1.5">
                    <svg
                      className={`h-4 w-4 ${
                        loginMethod === "handle" ? "text-[#F47C48]" : "text-slate-500"
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L22 9H6" />
                      <circle cx="10.5" cy="20" r="1" />
                      <circle cx="18.5" cy="20" r="1" />
                    </svg>
                    BASKET HANDLE
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={loginMethod === "email"}
                  onClick={() => {
                    setLoginMethod("email");
                    setIdentifier("");
                    setErrorMessage(null);
                    setAuthNotice(null);
                  }}
                  className={`rounded-lg px-2 py-2.5 text-[0.68rem] font-bold tracking-wider transition sm:text-xs ${
                    loginMethod === "email"
                      ? "bg-[#2B363A] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#2B363A]"
                  }`}
                >
                  EMAIL ADDRESS
                </button>
              </div>

              <div>
                <label htmlFor="login-identifier" className="mb-2 block text-sm font-semibold text-[#2B363A]">
                  {loginMethod === "handle" ? "Basket Handle" : "Email address"}
                </label>
                {loginMethod === "handle" ? (
                  <div className="flex w-full items-center overflow-hidden rounded-xl border border-slate-200 bg-[#F6F4EC] transition focus-within:border-[#F47C48] focus-within:ring-4 focus-within:ring-[#F47C48]/20">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center border-r border-slate-200 bg-[#2B363A] text-[#F47C48]" aria-hidden="true">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L22 9H6" />
                        <circle cx="10.5" cy="20" r="1" />
                        <circle cx="18.5" cy="20" r="1" />
                      </svg>
                    </span>
                    <input
                      id="login-identifier"
                      type="text"
                      autoComplete="username"
                      placeholder="alex"
                      value={identifier}
                      onChange={(event) => setIdentifier(event.target.value)}
                      required
                      className="min-w-0 w-full bg-transparent px-4 py-3 text-sm text-[#2B363A] outline-none placeholder:text-slate-400"
                    />
                  </div>
                ) : (
                  <input
                    id="login-identifier"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-[#F6F4EC] px-4 py-3 text-sm text-[#2B363A] outline-none transition placeholder:text-slate-400 focus:border-[#F47C48] focus:ring-4 focus:ring-[#F47C48]/20"
                  />
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="mb-2 block text-sm font-semibold text-[#2B363A]">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-[#F6F4EC] px-4 py-3 text-sm text-[#2B363A] outline-none transition placeholder:text-slate-400 focus:border-[#F47C48] focus:ring-4 focus:ring-[#F47C48]/20"
                />
                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={isSubmitting}
                    className="text-xs font-medium text-[#F6F4EC] underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-[#2B363A] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#3b494e] focus:outline-none focus:ring-4 focus:ring-[#F47C48]/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#F6F4EC]">
              New to SMYB?{" "}
              <Link href={signupHref} className="font-semibold text-white underline underline-offset-4 hover:text-[#F6F4EC]">
                Create an account
              </Link>
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
