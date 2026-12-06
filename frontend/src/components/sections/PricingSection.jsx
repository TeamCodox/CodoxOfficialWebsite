"use client";

import React, { useCallback, useRef, useState } from "react";
import { SectionHeader } from "../ui";
import { PRICING_PLANS } from "../../constants/pricing";
import PricingCard from "./pricing/PricingCard";
import PlanComparison from "./pricing/PlanComparison";
import PricingModal from "./pricing/PricingModal";

export default function PricingSection() {
  const [activePlan, setActivePlan] = useState(null);
  const sourceRectRef = useRef(null);
  const sourceCardElRef = useRef(null);

  const handleOpenModal = useCallback((plan, event) => {
    const cardEl = event.currentTarget.closest(".pricing-card");
    sourceCardElRef.current = cardEl;
    sourceRectRef.current = cardEl ? cardEl.getBoundingClientRect() : null;
    setActivePlan(plan);
  }, []);

  const handleClearPlan = useCallback(() => {
    setActivePlan(null);
  }, []);

  return (
    <section
      id="pricing"
      className="relative py-section-gap px-margin-mobile md:px-margin-desktop bg-[#0d0d0d] overflow-hidden"
      style={{ fontFamily: "Poppins, sans-serif" }}
    >
      <div
        aria-hidden="true"
        className="absolute top-2 left-1/2 -translate-x-1/2 text-[clamp(4.25rem,18vw,11.25rem)] font-bold pointer-events-none select-none z-0 uppercase bg-gradient-to-b from-white/5 to-transparent bg-clip-text text-transparent tracking-tighter whitespace-nowrap"
        style={{ fontFamily: '"Hanken Grotesk", sans-serif' }}
      >
        Pricing
      </div>

      <div className="relative z-10 max-w-container-max mx-auto">
        <SectionHeader
          badge="pricing plans"
          titlePrefix="Plans built for"
          titleHighlight="your growth"
          subtitleEyebrow="Choose your level"
          subtitleDescription="Simple, transparent plans, so you always know what you're paying for."
          titleSize="compact"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 relative z-10">
          {PRICING_PLANS.map((plan) => (
            <PricingCard key={plan.number} plan={plan} onOpenModal={handleOpenModal} />
          ))}
        </div>

        <PlanComparison />
      </div>

      <PricingModal
        activePlan={activePlan}
        sourceRectRef={sourceRectRef}
        sourceCardElRef={sourceCardElRef}
        onClearPlan={handleClearPlan}
      />
    </section>
  );
}
