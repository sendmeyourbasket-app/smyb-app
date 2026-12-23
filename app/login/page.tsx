import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "./login-form";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Log in | Send Me Your Basket",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const nextValue = Array.isArray(next) ? (next[0] ?? null) : (next ?? null);

  return <LoginForm nextValue={nextValue} />;
}

function LoginFallback() {
  return (
    <div className={`${styles.meshBackground} flex min-h-screen flex-col px-5 py-5 text-[#2B363A]`}>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
        <header className="flex min-h-[54px] items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="inline-flex items-center gap-2 font-bold tracking-tight text-[#2B363A] no-underline sm:gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-white/30 text-sm ring-1 ring-white/50 sm:size-10" aria-hidden="true">
              S
            </span>
            <span className="text-xs sm:text-base">Send Me Your Basket</span>
          </Link>
          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Account navigation">
            <span className="rounded-full bg-white px-2.5 py-2 text-xs font-semibold text-[#2B363A] sm:px-4 sm:text-sm">
              Log In
            </span>
            <Link href="/signup" className="rounded-full border border-[#2B363A]/25 bg-white/15 px-2.5 py-2 text-xs font-semibold text-[#2B363A] no-underline sm:px-4 sm:text-sm">
              Sign Up
            </Link>
          </nav>
        </header>
        <main className="grid flex-1 place-items-center py-12">
          <section className="w-full max-w-md rounded-2xl bg-white p-8 text-center text-[#2B363A] shadow-2xl" aria-label="Loading login form">
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-[#F6F4EC]" />
            <p className="text-sm text-slate-600">Preparing your secure login...</p>
          </section>
        </main>
      </div>
    </div>
  );
}
