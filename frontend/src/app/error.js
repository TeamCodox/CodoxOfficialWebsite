"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-black text-on-surface flex flex-col items-center justify-center px-6 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-primary/80 mb-4">
        Something went wrong
      </p>
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
        Unexpected error
      </h1>
      <p className="max-w-md text-sm sm:text-base text-secondary/70 mb-8">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#e2e2e2] to-[#c6c6c7] px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[0.98] cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08]"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
