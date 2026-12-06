import Link from "next/link";
import Header from "@/components/common/Header";
import SiteFooter from "@/components/sections/SiteFooter";

export const metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main className="min-h-screen bg-black text-on-surface flex flex-col justify-between">
      <Header position="fixed" />
      <section className="flex flex-1 flex-col items-center justify-center px-6 pt-36 pb-24 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-primary/80 mb-4">
          Error 404
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-4">
          Page not found
        </h1>
        <p className="max-w-md text-sm sm:text-base text-secondary/70 mb-8">
          The page you are looking for might have been moved, renamed, or no longer exists.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#e2e2e2] to-[#c6c6c7] px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[0.98]"
          >
            Back to Home
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08]"
          >
            View Portfolio
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
