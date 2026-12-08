"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CheckIcon } from "../../ui";

/**
 * PricingCard
 * Individual pricing tier card with top-level features preview and modal trigger.
 */
export default function PricingCard({ plan, onOpenModal }) {
  return (
    <div
      className="pricing-card-wrapper group relative h-full md:last:col-span-2 md:last:w-full md:last:max-w-[calc(50%-0.75rem)] md:last:justify-self-center lg:last:col-span-1 lg:last:max-w-none"
      style={{
        perspective: "2000px",
        transition: "opacity 0.8s ease-out, transform 0.8s ease-out",
      }}
    >
      <div
        className={
          plan.highlighted
            ? "pricing-card relative isolate h-full overflow-visible rounded-2xl border border-primary/30 bg-gradient-to-br from-white/[0.07] via-white/[0.035] to-white/[0.015] p-5 sm:p-7 md:p-8 xl:p-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] md:backdrop-blur-xl transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.1)] flex flex-col"
            : "pricing-card relative isolate h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.035] to-white/[0.015] p-5 sm:p-7 md:p-8 xl:p-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] md:backdrop-blur-xl transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:border-primary/20 group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.1)] flex flex-col"
        }
        style={{
          transform: "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        }}
      >
        {plan.badge && (
          <div className="absolute -top-3.5 right-4 sm:right-5 z-50">
            <div className="bg-primary text-on-primary px-3.5 py-2 rounded-full shadow-lg flex items-center justify-center transition-transform duration-500 hover:scale-105 rotate-2">
              <span className="font-bold text-[10px] uppercase tracking-[0.14em] leading-none whitespace-nowrap">
                {plan.badge}
              </span>
            </div>
          </div>
        )}

        <div
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-15 transition-opacity duration-500 group-hover:opacity-30"
          style={{
            background:
              "radial-gradient(circle at 0% 0%, rgba(255, 255, 255, 0.08) 0%, transparent 50%)",
          }}
        />
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")',
          }}
        />

        <div className="flex justify-between items-start mb-8 sm:mb-10 relative z-10">
          <div className="z-10">
            <span
              aria-hidden="true"
              className={
                plan.highlighted
                  ? "absolute -top-5 -left-4 sm:-top-7 sm:-left-6 font-display-lg text-[clamp(5.5rem,9vw,9.5rem)] font-bold leading-none tracking-tighter select-none pointer-events-none z-0 bg-clip-text text-transparent bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent"
                  : "absolute -top-5 -left-4 sm:-top-7 sm:-left-6 font-display-lg text-[clamp(5.5rem,9vw,9.5rem)] font-bold leading-none tracking-tighter select-none pointer-events-none z-0 bg-clip-text text-transparent bg-gradient-to-b from-white/10 via-white/5 to-transparent"
              }
            >
              {plan.number}
            </span>
          </div>

          <div className="text-right ml-auto relative z-10">
            {plan.currency ? (
              <div
                className="text-white text-[clamp(1.875rem,1.25rem+2.2vw,2.75rem)] leading-none font-bold tracking-tighter font-display-lg flex items-baseline justify-end gap-1"
                style={{
                  fontFamily: '"Hanken Grotesk", sans-serif',
                  letterSpacing: "-0.05em",
                }}
              >
                <span className="text-lg sm:text-xl font-medium text-white/55 mr-0.5">
                  {plan.currency}
                </span>
                {plan.price}
                {plan.plus && (
                  <span className="text-lg sm:text-xl font-bold text-primary/80 ml-0.5 self-center">
                    +
                  </span>
                )}
              </div>
            ) : (
              <div className="text-white text-[clamp(1.875rem,1.25rem+2.2vw,2.75rem)] leading-none font-bold tracking-tighter font-display-lg">
                {plan.price}
              </div>
            )}
            <div
              className={
                plan.highlighted
                  ? "text-secondary/50 text-[11px] uppercase tracking-widest mt-1.5 opacity-60 font-mono"
                  : "text-secondary/50 text-[11px] uppercase tracking-widest mt-1.5 font-mono"
              }
            >
              {plan.period}
            </div>
          </div>
        </div>

        <h3 className="text-white text-xl sm:text-headline-md font-bold mb-2.5 sm:mb-3 tracking-tight relative z-10">
          {plan.title}
        </h3>
        <p className="text-secondary/70 text-sm sm:text-body-md mb-8 sm:mb-10 leading-relaxed relative z-10">
          {plan.description}
        </p>

        <div className="space-y-4 sm:space-y-5 mb-8 sm:mb-10 flex-grow relative z-10">
          <p className="text-primary/50 font-bold text-[10px] uppercase tracking-[0.22em] mb-4 sm:mb-6">
            {plan.featuresLabel}
          </p>
          <ul className="space-y-3 sm:space-y-4">
            {plan.features.slice(0, 4).map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-3.5 text-white/90 text-[13.5px] sm:text-[14px] group/item transition-all duration-300 hover:text-white hover:drop-shadow-[0_0_8px_rgba(173,198,255,0.3)]"
              >
                <CheckIcon />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {plan.features.length > 4 && (
            <button
              type="button"
              onClick={(e) => onOpenModal(plan, e)}
              className="pt-1 inline-flex items-center gap-1.5 text-xs font-medium text-primary/85 hover:text-primary transition-colors duration-200 group/more cursor-pointer"
            >
              <span className="underline decoration-primary/35 underline-offset-4 group-hover/more:decoration-primary transition-colors">
                Know more
              </span>
              <span className="text-[11px] text-secondary/50 font-mono">
                (+{plan.features.length - 4})
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/more:translate-x-0.5 group-hover/more:-translate-y-0.5" />
            </button>
          )}
        </div>

        <Link
          href={plan.getStartedHref}
          className={
            plan.highlighted
              ? "bg-white text-black w-full py-3.5 sm:py-4 rounded-full font-body-md font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[0.98] relative z-10 text-sm sm:text-base"
              : "bg-surface-container/40 text-white border border-white/10 w-full py-3.5 sm:py-4 rounded-full font-body-md font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:bg-surface-container/60 hover:scale-[0.98] relative z-10 text-sm sm:text-base"
          }
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Get Started
          <span className="material-symbols-outlined text-[20px] transition-transform duration-300 group-hover:translate-x-1">
            arrow_forward
          </span>
        </Link>

        {plan.sampleProjects?.length > 0 && (
          <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-white/[0.08] relative z-10">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-secondary/60 text-center mb-2.5">
              View Examples
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              {plan.sampleProjects.map((project) => (
                <a
                  key={project.fullTitle}
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.fullTitle} live example (opens in new tab)`}
                  title={project.fullTitle}
                  className="group/thumb relative block w-16 h-10 sm:w-[72px] sm:h-11 shrink-0 rounded-md overflow-hidden border border-white/15 bg-black/40 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-primary/60 hover:shadow-[0_6px_16px_rgba(0,0,0,0.45),0_0_10px_rgba(173,198,255,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <Image
                    src={project.image}
                    alt={project.fullTitle}
                    fill
                    sizes="72px"
                    className="object-cover object-top"
                  />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
