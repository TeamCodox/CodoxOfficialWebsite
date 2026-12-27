"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeader } from "../ui";
import { TESTIMONIALS } from "../../constants/testimonials";

const MOBILE_AUTO_ADVANCE_MS = 2800;

function TestimonialCard({ item, className = "" }) {
  return (
    <div
      className={`group relative isolate flex flex-shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.035] to-white/[0.015] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-all duration-300 before:absolute before:right-6 before:top-2 before:font-serif before:text-7xl before:leading-none before:text-primary/10 before:content-['“'] hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)] md:p-8 md:before:right-7 md:before:text-8xl ${className}`}
    >
      <p className="relative z-10 mb-6 text-[15px] leading-7 text-white/85 md:mb-8 md:text-base">
        &ldquo;{item.quotePrefix}
        <span className="rounded-sm bg-primary/20 px-1 text-primary">
          {item.highlight}
        </span>
        {item.quoteSuffix}&rdquo;
      </p>
      <div className="flex items-center gap-3.5 md:gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-bright text-sm font-bold text-primary md:h-12 md:w-12 md:text-base">
          {item.initials}
        </div>
        <div>
          <h4 className="text-[14px] font-bold text-white">{item.name}</h4>
          <p className="text-[12px] text-secondary/50">{item.role}</p>
        </div>
      </div>
    </div>
  );
}

function MobileTestimonialsCarousel({ items }) {
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const rafRef = useRef(null);
  const settleTimerRef = useRef(null);
  const pendingTargetRef = useRef(null);

  const initialIndex = items.length > 1 ? 1 : 0;
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [announcement, setAnnouncement] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  // Center the 2nd card on initial mount so both adjacent cards peek on either side
  useEffect(() => {
    const track = trackRef.current;
    const slide = slideRefs.current[initialIndex];
    if (!track || !slide) return;

    const targetLeft =
      slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: "auto" });
  }, [initialIndex]);

  const getNearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    slideRefs.current.forEach((slide, idx) => {
      if (!slide) return;
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    return closestIdx;
  }, []);

  const scrollToSlide = useCallback(
    (index) => {
      const track = trackRef.current;
      const slide = slideRefs.current[index];
      if (!track || !slide) return;

      const targetLeft =
        slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      pendingTargetRef.current = index;
      setActiveIndex(index);

      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      if (prefersReducedMotion) {
        pendingTargetRef.current = null;
        setAnnouncement(`Slide ${index + 1} of ${items.length}`);
      }
    },
    [items.length]
  );

  const handleStep = useCallback(
    (direction) => {
      const baseIndex =
        pendingTargetRef.current !== null
          ? pendingTargetRef.current
          : activeIndex;
      const nextIndex = (baseIndex + direction + items.length) % items.length;
      scrollToSlide(nextIndex);
    },
    [activeIndex, items.length, scrollToSlide]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleSettle = () => {
      const settledIdx = getNearestIndex();
      pendingTargetRef.current = null;
      setActiveIndex((prev) => {
        if (prev !== settledIdx) {
          setAnnouncement(`Slide ${settledIdx + 1} of ${items.length}`);
        }
        return settledIdx;
      });
    };

    const handleScroll = () => {
      if (pendingTargetRef.current === null) {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
          const nearest = getNearestIndex();
          setActiveIndex((prev) => (prev !== nearest ? nearest : prev));
        });
      }

      if (!("onscrollend" in window)) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = setTimeout(handleSettle, 120);
      }
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    if ("onscrollend" in window) {
      track.addEventListener("scrollend", handleSettle, { passive: true });
    }

    return () => {
      track.removeEventListener("scroll", handleScroll);
      if ("onscrollend" in window) {
        track.removeEventListener("scrollend", handleSettle);
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      clearTimeout(settleTimerRef.current);
    };
  }, [getNearestIndex, items.length]);

  // Auto-advance between cards on smaller viewports with a comfortable reading gap
  useEffect(() => {
    if (isPaused || items.length < 2) return;
    if (typeof window === "undefined") return;

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (!mobileQuery.matches || reducedMotionQuery.matches) return;

    const timer = setInterval(() => {
      if (mobileQuery.matches && !reducedMotionQuery.matches) {
        handleStep(1);
      }
    }, MOBILE_AUTO_ADVANCE_MS);

    return () => clearInterval(timer);
  }, [isPaused, items.length, handleStep]);

  return (
    <div
      className="md:hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onTouchCancel={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Testimonials"
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[max(1.125rem,calc((100vw-min(80vw,360px))/2))] py-2 touch-pan-x focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {items.map((item, idx) => (
          <div
            key={`mobile-${item.id}`}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${items.length}`}
            className="w-[min(80vw,360px)] shrink-0 snap-center"
          >
            <TestimonialCard
              item={item}
              className={`h-full w-full ${
                activeIndex === idx ? "border-white/20" : "opacity-75"
              }`}
            />
          </div>
        ))}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Controls & Slide Markers */}
      <div className="mt-6 flex items-center justify-center gap-4 px-margin-mobile">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Previous testimonial"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 transition hover:border-primary/40 hover:bg-white/[0.12] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          style={{ touchAction: "manipulation" }}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <nav className="flex items-center gap-1" aria-label="Choose a testimonial">
          {items.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={`marker-${item.id}`}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Go to testimonial ${idx + 1}: ${item.name}`}
                aria-current={isActive ? "true" : undefined}
                className="flex h-7 min-w-[24px] items-center justify-center px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                style={{ touchAction: "manipulation" }}
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-6 bg-primary"
                      : "w-2 bg-white/25 hover:bg-white/45"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Next testimonial"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 transition hover:border-primary/40 hover:bg-white/[0.12] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          style={{ touchAction: "manipulation" }}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  // Split testimonials into two distinct sets so Row 1 and Row 2 never show the same cards
  const midpoint = Math.ceil(TESTIMONIALS.length / 2);
  const row1Base = TESTIMONIALS.slice(0, midpoint);
  const row2Base = TESTIMONIALS.slice(midpoint);

  // Repeat each half-set 4x per half-track so wide viewports loop seamlessly
  const row1Items = [...row1Base, ...row1Base, ...row1Base, ...row1Base];
  const row2Items = [...row2Base, ...row2Base, ...row2Base, ...row2Base];

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-black py-16 sm:py-20 md:py-28"
      style={{ fontFamily: "Poppins, sans-serif" }}
    >
      {/* Background ambient lighting */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[80%] bg-[radial-gradient(circle_at_center,rgba(173,198,255,0.15)_0%,transparent_70%)] blur-[32px] md:blur-[100px] duration-[8s] ease-in-out infinite" />
        <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[80%] bg-[radial-gradient(circle_at_center,rgba(173,198,255,0.12)_0%,transparent_70%)] blur-[32px] md:blur-[100px] duration-[10s] ease-in-out infinite delay-1000" />
      </div>
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      </div>

      <div className="relative z-10 px-margin-mobile md:px-margin-desktop">
        <SectionHeader
          centered
          badge="CLIENT STORIES"
          titlePrefix="Voice of our"
          titleHighlight="Clients"
          subtitleDescription="Great work is nice, but a smooth process matters more. Hear it from the people we've worked with."
        />
      </div>

      {/* Mobile & Small Tablet View: Animated + Swipeable Snap Carousel */}
      <div className="relative z-10">
        <MobileTestimonialsCarousel items={TESTIMONIALS} />
      </div>

      {/* Desktop View: Wide Dual-Row Infinite Marquee with distinct rows & narrow edge fade */}
      <div className="relative z-10 mx-auto hidden w-full max-w-[1520px] space-y-5 px-6 md:block">
        {/* Row 1: Forward Marquee (First set of testimonials) */}
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="flex w-fit gap-6 py-2 animate-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
            <div className="flex gap-6">
              {row1Items.map((item, idx) => (
                <TestimonialCard
                  key={`track1-a-${item.id}-${idx}`}
                  item={item}
                  className="w-[400px]"
                />
              ))}
            </div>
            <div className="flex gap-6" aria-hidden="true">
              {row1Items.map((item, idx) => (
                <TestimonialCard
                  key={`track1-b-${item.id}-${idx}`}
                  item={item}
                  className="w-[400px]"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Reverse Marquee (Second set of testimonials) */}
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="flex w-fit gap-6 py-2 animate-marquee-reverse hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
            <div className="flex gap-6">
              {row2Items.map((item, idx) => (
                <TestimonialCard
                  key={`track2-a-${item.id}-${idx}`}
                  item={item}
                  className="w-[400px]"
                />
              ))}
            </div>
            <div className="flex gap-6" aria-hidden="true">
              {row2Items.map((item, idx) => (
                <TestimonialCard
                  key={`track2-b-${item.id}-${idx}`}
                  item={item}
                  className="w-[400px]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
