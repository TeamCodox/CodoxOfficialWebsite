import React from "react";
import { ArrowRight } from "lucide-react";
import { SectionHeader, BentoCard, WatermarkNumber } from "../ui";
import { SERVICES } from "../../constants/services";

export default function ServicesSection() {
  return (
    <section
      className="relative overflow-hidden bg-[#000000] px-margin-mobile py-14 sm:py-16 md:px-margin-desktop md:py-24"
      style={{ fontFamily: "Poppins, sans-serif" }}
      id="services"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-primary/[0.07] blur-[120px]"
      />

      <div className="relative z-10 max-w-container-max mx-auto">
        <SectionHeader
          badge="our services"
          titlePrefix="Solutions We"
          titleHighlight="Provide"
          subtitleEyebrow="Made for what's next"
          subtitleDescription="From first sketch to final launch, we build polished digital products that move your business forward."
        />

        <div className="grid auto-rows-fr grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-10 lg:gap-5">
          {SERVICES.map(({ slug, number, colSpan, icon: Icon, code, title, description }) => (
            <BentoCard key={number} colSpan={colSpan}>
              <WatermarkNumber number={number} />

              <div className="relative z-10 flex h-full flex-col">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/[0.08] text-primary transition-all duration-500 group-hover:border-primary/30 group-hover:bg-primary/[0.14] group-hover:shadow-[0_0_24px_rgba(173,198,255,0.12)]">
                    <Icon
                      aria-hidden="true"
                      size={18}
                      strokeWidth={1.7}
                      className="transition-transform duration-500 group-hover:scale-110"
                    />
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-secondary/55">
                    {code}
                  </span>
                </div>

                <div className="mt-auto pt-5 sm:pt-6">
                  <h3 className="mb-1.5 sm:mb-2 text-lg font-semibold tracking-tight text-white md:text-xl">
                    {title}
                  </h3>
                  <p className="max-w-md text-[13px] leading-relaxed text-secondary/75 sm:text-sm">
                    {description}
                  </p>
                </div>

                <a
                  href={`/services/${slug}`}
                  className="group/btn mt-3.5 sm:mt-4 inline-flex w-fit min-h-[32px] items-center gap-1.5 text-xs sm:text-sm font-medium text-primary/90 transition-colors hover:text-white"
                >
                  Learn More
                  <ArrowRight
                    aria-hidden="true"
                    size={15}
                    strokeWidth={1.8}
                    className="transition-transform duration-300 group-hover/btn:translate-x-1"
                  />
                </a>
              </div>
            </BentoCard>
          ))}
        </div>
      </div>
    </section>
  );
}
