import { Suspense } from "react";
import { redirect } from "next/navigation";

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#F47C48] to-[#F7B05B] text-[#2B363A]">Loading sign up...</main>}>
      <SignupRedirect searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupRedirect({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}): Promise<never> {
  const { next } = await searchParams;
  const nextValue = Array.isArray(next) ? next[0] : next;
  const query = new URLSearchParams({ signup: "1" });

  if (nextValue !== undefined) {
    query.set("next", nextValue);
  }

  redirect(`/?${query.toString()}`);
}
