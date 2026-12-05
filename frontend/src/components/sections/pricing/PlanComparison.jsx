import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, Minus } from "lucide-react";
import { SectionHeader } from "../../ui";
import { COMPARISON_ROWS, PRICING_PLANS } from "../../../constants/pricing";

function ComparisonValue({ value }) {
  if (value === true) {
    return (
      <>
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
          <Check className="h-3 w-3 text-white" strokeWidth={3} aria-hidden="true" />
        </span>
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <Minus className="inline h-3.5 w-3.5 text-white/20" aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </>
    );
  }
  if (value === "Add-on") {
    return (
      <span className="inline-block rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        {value}
      </span>
    );
  }
  return <span className="text-[12.5px] font-medium text-white/80">{value}</span>;
}

/**
 * PlanComparison
 * Full-width feature comparison matrix on desktop/tablet and plan switcher on mobile.
 */
export default function PlanComparison() {
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      PRICING_PLANS.findIndex((plan) => plan.highlighted)
    )
  );
  const [expanded, setExpanded] = useState(false);
  const activePlan = PRICING_PLANS[activeIndex];

  const clampClass = (collapsed, open) =>
    `overflow-hidden transition-[max-height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
      expanded ? open : collapsed
    }`;

  const panelStyle = expanded ? undefined : { borderBottomColor: "transparent" };

  const fadeCta = (
    <div
      aria-hidden={expanded}
      className={`absolute inset-x-0 bottom-0 flex h-40 items-end justify-center bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/85 to-transparent pb-6 transition-opacity duration-500 ${
        expanded ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded(true)}
        tabIndex={expanded ? -1 : 0}
        aria-expanded={expanded}
        className="group/learn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_20px_-8px_rgba(0,0,0,0.7)] transition-all duration-300 hover:bg-white/[0.14] hover:border-white/25 active:scale-[0.97]"
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        Learn more
        <ChevronDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover/learn:translate-y-0.5" />
      </button>
    </div>
  );

  const showLess = (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        expanded ? "mt-5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden text-center">
        <button
          type="button"
          onClick={() => setExpanded(false)}
          tabIndex={expanded ? 0 : -1}
          aria-expanded={expanded}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white/55 transition-colors duration-200 hover:bg-white/5 hover:text-white"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Show less
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  const panelClass =
    "w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] via-white/[0.025] to-white/[0.01] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

  return (
    <div className="relative z-10 mt-16 w-full sm:mt-20">
      <SectionHeader
        centered
        badge="Plan Comparison"
        titlePrefix="Compare every"
        titleHighlight="feature"
        subtitleDescription="A transparent breakdown of what is included across Starter, Pro, and Enterprise."
        titleSize="compact"
        className="!mb-8 sm:!mb-10"
      />

      {/* Desktop / tablet: full-width table */}
      <div className={`relative hidden md:block ${panelClass}`} style={panelStyle}>
        <div className={clampClass("max-h-[340px]", "max-h-[1100px]")}>
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">
              Feature comparison across the Starter, Pro and Enterprise plans
            </caption>
            <colgroup>
              <col className="w-[40%]" />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="px-6 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/40 lg:px-8"
                >
                  Feature
                </th>
                {PRICING_PLANS.map((plan) => (
                  <th
                    key={plan.number}
                    scope="col"
                    className={`px-4 py-4 text-center ${plan.highlighted ? "bg-white/[0.04]" : ""}`}
                  >
                    <span
                      className="block text-sm font-bold tracking-tight text-white"
                      style={{ fontFamily: '"Hanken Grotesk", sans-serif' }}
                    >
                      {plan.title}
                    </span>
                    <span className="mt-1.5 flex h-4 items-center justify-center">
                      {plan.badge ? (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase leading-none tracking-[0.12em] text-black">
                          {plan.badge}
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] uppercase tracking-widest text-white/35">
                          {plan.tierTag}
                        </span>
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.feature}
                  className="border-t border-white/[0.06] transition-colors duration-200 hover:bg-white/[0.025]"
                >
                  <th
                    scope="row"
                    className="px-6 py-2.5 text-[13px] font-normal text-white/80 lg:px-8"
                  >
                    {row.feature}
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={PRICING_PLANS[index]?.number ?? index}
                      className={`px-4 py-2.5 text-center align-middle ${
                        PRICING_PLANS[index]?.highlighted ? "bg-white/[0.035]" : ""
                      }`}
                    >
                      <ComparisonValue value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {fadeCta}
      </div>

      {/* Mobile: plan switcher + list (no sideways scrolling) */}
      <div className="md:hidden">
        <div
          role="tablist"
          aria-label="Choose a plan to view its features"
          className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-black/30 p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.35),inset_0_0_0_1px_rgba(255,255,255,0.06)]"
        >
          {PRICING_PLANS.map((plan, index) => (
            <button
              key={plan.number}
              type="button"
              role="tab"
              id={`compare-tab-${plan.number}`}
              aria-selected={index === activeIndex}
              aria-controls="compare-panel"
              onClick={() => setActiveIndex(index)}
              className={`cursor-pointer rounded-full py-2 text-xs font-semibold transition-all duration-300 ${
                index === activeIndex
                  ? "bg-white text-black shadow-[0_2px_10px_-2px_rgba(255,255,255,0.3)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {plan.title}
            </button>
          ))}
        </div>

        <div
          id="compare-panel"
          role="tabpanel"
          aria-labelledby={`compare-tab-${activePlan.number}`}
          className={`relative ${panelClass}`}
          style={panelStyle}
        >
          <div className={clampClass("max-h-[340px]", "max-h-[1500px]")}>
            <div className="flex items-baseline justify-between gap-3 px-4 py-3.5">
              <span
                className="text-base font-bold tracking-tight text-white"
                style={{ fontFamily: '"Hanken Grotesk", sans-serif' }}
              >
                {activePlan.currency}
                {activePlan.price}
                {activePlan.plus ? "+" : ""}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
                {activePlan.period}
              </span>
            </div>
            <ul>
              {COMPARISON_ROWS.map((row) => (
                <li
                  key={row.feature}
                  className="flex items-center justify-between gap-4 border-t border-white/[0.06] px-4 py-3"
                >
                  <span className="text-[13px] leading-snug text-white/80">{row.feature}</span>
                  <span className="shrink-0 text-right">
                    <ComparisonValue value={row.values[activeIndex]} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {fadeCta}
        </div>
      </div>

      {showLess}
    </div>
  );
}
