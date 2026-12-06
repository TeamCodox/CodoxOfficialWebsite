import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { Sparkles, X } from "lucide-react";
import { CheckIcon } from "../../ui";
import { PRICING_PLANS } from "../../../constants/pricing";

const EXIT_ANIMATIONS = new Set(["pricing-card-out", "pricing-fade-out"]);

/**
 * Nudges the modal's enter/exit a few px toward the pricing card that opened it.
 * Only sets CSS custom properties; the keyframes live in the stylesheet and only
 * ever translate/scale uniformly, so content never gets stretched.
 */
function applyOriginOffset(node, rect) {
  if (!node) return;
  let x = 0;
  let y = 0;
  if (rect && typeof window !== "undefined") {
    const dx = rect.left + rect.width / 2 - document.documentElement.clientWidth / 2;
    const dy = rect.top + rect.height / 2 - window.innerHeight / 2;
    x = Math.max(-56, Math.min(56, dx * 0.1));
    y = Math.max(-56, Math.min(56, dy * 0.1));
  }
  node.style.setProperty("--enter-x", `${x.toFixed(1)}px`);
  node.style.setProperty("--enter-y", `${y.toFixed(1)}px`);
}

/**
 * PricingModal
 * Native top-layer <dialog> displaying full deliverables and CTAs for a selected plan.
 */
export default function PricingModal({
  activePlan,
  sourceRectRef,
  sourceCardElRef,
  onClearPlan,
}) {
  const dialogRef = useRef(null);
  const modalCardRef = useRef(null);
  const isClosingRef = useRef(false);

  const closeModal = useCallback(
    async (navigateHref = null) => {
      const dialog = dialogRef.current;
      if (!dialog || !dialog.open || isClosingRef.current) return;
      isClosingRef.current = true;

      const cardNode = modalCardRef.current;
      if (cardNode) {
        const liveSource = sourceCardElRef.current;
        const targetRect =
          liveSource && liveSource.isConnected
            ? liveSource.getBoundingClientRect()
            : sourceRectRef.current;
        applyOriginOffset(cardNode, targetRect);
      }

      // The stylesheet plays the exit (card + backdrop) off this attribute.
      dialog.setAttribute("data-closing", "");

      const exitAnimations = cardNode
        ? cardNode.getAnimations().filter((a) => EXIT_ANIMATIONS.has(a.animationName))
        : [];
      if (exitAnimations.length > 0) {
        await Promise.race([
          Promise.allSettled(exitAnimations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 600)),
        ]);
      }

      if (dialog.open) {
        dialog.close();
      }
      dialog.removeAttribute("data-closing");
      isClosingRef.current = false;
      onClearPlan();

      if (navigateHref && navigateHref.startsWith("#")) {
        const targetEl = document.getElementById(navigateHref.slice(1));
        if (targetEl) {
          requestAnimationFrame(() => {
            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        }
      }
    },
    [onClearPlan, sourceCardElRef, sourceRectRef]
  );

  // Open the native modal dialog; the entrance itself is a CSS animation.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!activePlan || !dialog) return;

    isClosingRef.current = false;
    applyOriginOffset(modalCardRef.current, sourceRectRef.current);

    if (!dialog.open) {
      dialog.showModal();
    }
  }, [activePlan, sourceRectRef]);

  // Light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutsideModalCard = (event) => {
      const card = modalCardRef.current;
      if (!card) return false;
      const r = card.getBoundingClientRect();
      return (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      );
    };

    const onPointerDown = (event) => {
      pressedOutside = isOutsideModalCard(event);
    };
    const onPointerUp = (event) => {
      if (pressedOutside && isOutsideModalCard(event)) {
        closeModal();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [closeModal]);

  // Feeds the cursor-tracked spotlight + rim light (both read --mx / --my).
  const handleModalMouseMove = useCallback((event) => {
    const card = modalCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    card.style.setProperty("--my", `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="pricing-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      onClose={() => {
        if (!isClosingRef.current) {
          onClearPlan();
        }
      }}
      className="pricing-modal-dialog"
    >
      {activePlan && (
        <div
          ref={modalCardRef}
          onMouseMove={handleModalMouseMove}
          data-highlighted={activePlan.highlighted ? "true" : "false"}
          className="pricing-modal-card w-[94vw] sm:w-[min(90vw,520px)] md:w-[min(92vw,740px)] lg:w-[min(88vw,780px)] md:aspect-square max-h-[90dvh] flex flex-col"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          <div aria-hidden="true" className="pricing-modal-rim" />

          <div className="pricing-modal-core flex flex-col flex-1 min-h-0 overflow-hidden">
            <div aria-hidden="true" className="pricing-modal-spotlight" />
            <div aria-hidden="true" className="pricing-modal-grain" />

            {/* Two-Column Split on Desktop | Fixed-Header + Scrollable-List + Footer on Mobile */}
            <div className="pricing-modal-layout relative z-10 flex flex-col md:grid md:grid-cols-12 flex-1 min-h-0 overflow-hidden">
              {/* Left Column / Mobile Top Summary */}
              <div className="pricing-modal-aside shrink-0 md:shrink md:col-span-5 flex flex-col justify-between gap-3 md:gap-6 p-4 sm:p-6 md:p-8 overflow-hidden">
                {/* Giant Watermark Plan Number */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -bottom-3 -left-2 md:-bottom-6 md:-left-3 font-display-lg text-[5.5rem] sm:text-[7rem] md:text-[10.5rem] font-semibold leading-none tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent"
                >
                  {activePlan.number}
                </span>

                {/* Mobile Close Button (Pinned in non-scrolling top summary) */}
                <button
                  type="button"
                  onClick={() => closeModal()}
                  aria-label="Close plan details"
                  className="pricing-close-btn md:hidden absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="relative z-10 space-y-2.5 sm:space-y-3.5 md:space-y-5">
                  <div
                    className="pricing-rise flex flex-wrap items-center gap-1.5 sm:gap-2 pr-12 md:pr-0"
                    style={{ "--i": 0 }}
                  >
                    <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border border-white/10 bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] text-[10px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.18em] text-white/65">
                      Tier {activePlan.number}
                      {activePlan.tierTag ? ` • ${activePlan.tierTag}` : ""}
                    </span>
                    {activePlan.badge && (
                      <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-white text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_14px_-6px_rgba(255,255,255,0.35)] text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em]">
                        <Sparkles className="w-3 h-3" />
                        {activePlan.badge}
                      </span>
                    )}
                  </div>

                  <div className="pricing-rise" style={{ "--i": 1 }}>
                    <h1
                      id="pricing-modal-title"
                      className="text-white text-xl sm:text-2xl md:text-3xl font-semibold tracking-tight mb-1 md:mb-2"
                      style={{ fontFamily: '"Hanken Grotesk", sans-serif' }}
                    >
                      {activePlan.title}
                    </h1>
                    <p className="text-white/60 text-xs sm:text-sm leading-snug md:leading-relaxed">
                      {activePlan.description}
                    </p>
                  </div>

                  <div
                    className="pricing-modal-plate pricing-rise flex items-baseline justify-between gap-3 md:block"
                    style={{ "--i": 2 }}
                  >
                    {activePlan.currency ? (
                      <div
                        className="text-white text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tighter flex items-baseline gap-1"
                        style={{
                          fontFamily: '"Hanken Grotesk", sans-serif',
                          letterSpacing: "-0.05em",
                        }}
                      >
                        <span className="text-lg sm:text-xl md:text-2xl font-medium text-white/55 mr-0.5">
                          {activePlan.currency}
                        </span>
                        {activePlan.price}
                        {activePlan.plus && (
                          <span className="text-lg sm:text-xl md:text-2xl font-medium text-white/70 ml-0.5 self-center">
                            +
                          </span>
                        )}
                      </div>
                    ) : (
                      <div
                        className="text-white text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tighter"
                        style={{ fontFamily: '"Hanken Grotesk", sans-serif' }}
                      >
                        {activePlan.price}
                      </div>
                    )}
                    <div className="text-white/45 text-[10px] sm:text-[11px] uppercase tracking-widest md:mt-1.5 font-mono shrink-0">
                      {activePlan.period}
                    </div>
                  </div>
                </div>

                {/* Bottom Glass Snapshot Card */}
                <div
                  className="pricing-modal-raised pricing-rise relative z-10 max-md:hidden"
                  style={{ "--i": 3 }}
                >
                  <div className="flex items-center justify-between text-[11px] text-white/55 mb-2">
                    <span className="uppercase tracking-[0.16em] font-mono">Scope</span>
                    <span className="text-white font-medium">
                      {activePlan.features.length} Deliverables
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white/85">
                    <span className="w-2 h-2 rounded-full bg-white blink shrink-0" />
                    <span>Tailored architecture &amp; deployment</span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.06]">
                    <span className="uppercase tracking-[0.16em] font-mono text-[11px] text-white/55">
                      Tier
                    </span>
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {PRICING_PLANS.map((plan) => (
                        <span
                          key={plan.number}
                          className={`pricing-pip${plan.number === activePlan.number ? " is-active" : ""}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="md:col-span-7 relative flex flex-col flex-1 min-h-0 gap-2.5 sm:gap-3.5 md:gap-4 p-4 pt-3 sm:p-6 sm:pt-4 md:p-7">
                {/* Header Row */}
                <div className="flex items-center justify-between gap-3 shrink-0 pt-0.5 md:pt-1">
                  <div className="pricing-rise flex items-center gap-2.5" style={{ "--i": 0 }}>
                    <p className="text-white/60 font-medium text-[10px] sm:text-[11px] uppercase tracking-[0.22em]">
                      {activePlan.featuresLabel}
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] text-white/70 text-[10px] font-mono">
                      {activePlan.features.length} Included
                    </span>
                  </div>

                  {/* Desktop Close Button */}
                  <div className="hidden md:flex items-center gap-2.5">
                    <kbd className="pricing-kbd">Esc</kbd>
                    <button
                      type="button"
                      onClick={() => closeModal()}
                      aria-label="Close plan details"
                      className="pricing-close-btn flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* All Features List */}
                <div
                  className="pricing-modal-well pricing-rise flex flex-col flex-1 min-h-0"
                  style={{ "--i": 1 }}
                >
                  <div className="pricing-modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain">
                    <ul className="space-y-0.5">
                      {activePlan.features.map((feature, index) => (
                        <li
                          key={feature}
                          className="pricing-feature-item text-white/90 text-[13px] sm:text-[13.5px] leading-snug"
                          style={{ "--i": Math.min(index, 14) }}
                        >
                          <span className="pricing-check mt-0.5 shrink-0">
                            <CheckIcon />
                          </span>
                          <span className="flex-1">{feature}</span>
                          <span aria-hidden="true" className="pricing-feature-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 2 Action Buttons */}
                <div
                  className="pricing-modal-footer pricing-rise shrink-0 grid grid-cols-2 sm:flex sm:flex-row gap-2.5 sm:gap-3"
                  style={{ "--i": 2 }}
                >
                  <a
                    href={activePlan.getStartedHref}
                    onClick={(event) => {
                      event.preventDefault();
                      closeModal(activePlan.getStartedHref);
                    }}
                    className="pricing-btn pricing-btn-primary flex-1"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    <span>Get Started</span>
                    <span className="pricing-btn-icon">
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </span>
                  </a>

                  <a
                    href={activePlan.examplesHref}
                    onClick={(event) => {
                      event.preventDefault();
                      closeModal(activePlan.examplesHref);
                    }}
                    className="pricing-btn pricing-btn-secondary flex-1"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    <span>View Examples</span>
                    <span className="material-symbols-outlined">arrow_right_alt</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
