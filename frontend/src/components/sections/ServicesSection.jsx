"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { ArrowUpRight, Scissors } from "lucide-react";
import { SectionHeader } from "../ui";
import { SERVICE_CONTENT, SERVICES } from "../../constants/services";

const AUTO_INTERVAL_MS = 4200;
const TEAR_DURATION_MS = 900;

// Hover tuning
const MAX_TILT_DEG = 5; // how far the ticket leans toward the cursor
const SEAM_RADIUS_PX = 150; // how close the cursor must be to the seam to "tug" it
const CTA_MAGNET_RADIUS_PX = 140; // pull radius for the Learn more button

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const formatDetailTitle = (rawTitle = "") =>
  rawTitle.replace(/<br\s*\/?>/gi, " ");

// A small barcode derived from the service slug, so every ticket gets its own
const buildBars = (seed = "") =>
  Array.from({ length: 34 }, (_, i) => {
    const code = seed.charCodeAt(i % Math.max(seed.length, 1)) || 7;
    return 1 + ((code + i * 5) % 3);
  });

/*
  Left navigation styling.
  Each row is a mini boarding pass: a number stub, a dashed perforation, a body.
  One sliding highlight (.nav-indicator) glides between rows and carries the
  same notch cut-outs as the big ticket.
*/
const NAV_CSS = `
.nav-list { --stub: 44px; }
@media (min-width: 1024px) {
  .nav-list { --stub: 56px; }
}

/* Sliding ticket highlight */
.nav-indicator {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 0;
  pointer-events: none;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.12);
  background: linear-gradient(90deg, rgba(255,255,255,0.11), rgba(255,255,255,0.04));
  will-change: transform, width, height;
  -webkit-mask:
    radial-gradient(circle 6px at var(--stub) 0, #0000 98%, #000),
    radial-gradient(circle 6px at var(--stub) 100%, #0000 98%, #000);
  mask:
    radial-gradient(circle 6px at var(--stub) 0, #0000 98%, #000),
    radial-gradient(circle 6px at var(--stub) 100%, #0000 98%, #000);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
.nav-indicator::after {
  content: "";
  position: absolute;
  top: 8px;
  bottom: 8px;
  left: calc(var(--stub) - 1px);
  border-left: 1px dashed rgba(255,255,255,0.22);
}
.nav-indicator.is-ready {
  transition:
    transform 0.6s cubic-bezier(0.65, 0, 0.2, 1),
    width 0.6s cubic-bezier(0.65, 0, 0.2, 1),
    height 0.6s cubic-bezier(0.65, 0, 0.2, 1);
}

/* Row */
.nav-tab {
  --mx: 50%;
  --my: 50%;
}
.nav-num {
  display: flex;
  width: var(--stub);
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
}

/* Cursor-lit border ring */
.nav-tab::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  background: radial-gradient(
    120px circle at var(--mx) var(--my),
    rgba(255,255,255,0.6),
    transparent 70%
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}
/* Cursor-lit soft fill */
.nav-tab::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  background: radial-gradient(
    150px circle at var(--mx) var(--my),
    rgba(255,255,255,0.07),
    transparent 70%
  );
}
.nav-tab:hover::before,
.nav-tab:hover::after { opacity: 1; }

.nav-title {
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.nav-tab:hover .nav-title { transform: translateX(3px); }

@media (prefers-reduced-motion: reduce) {
  .nav-indicator.is-ready { transition: none; }
  .nav-tab:hover .nav-title { transform: none; }
}
`;

/*
  Ticket styling.
  The ticket is two separate pieces (main + stub). The half-circle notches are
  cut out with a mask, so there is no border or ring drawn around them.
  Mobile: pieces are stacked, seam is horizontal.
  Desktop (lg): pieces are side by side, seam is vertical.

  Hover effects are driven by CSS variables that JS sets on .ticket
  (no React re-renders on mouse move).
*/
const TICKET_CSS = `
.ticket {
  position: relative;
  --mx: -999px; --my: -999px;
  --sx: 0px; --sy: 0px;
  --nx: 0;
  --rx: 0deg; --ry: 0deg;
  --seam: 0; --ax: 1; --ay: 0;
  --scx: 0px; --scy: 0px; --scrot: 90deg;
  --bx: -999px; --scan: 0;
  --cx: 0px; --cy: 0px;
  transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.ticket[data-hover="true"] {
  transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.15s ease-out;
}

.ticket-main, .ticket-stub {
  --notch: 10px;
  position: relative;
  will-change: transform, opacity;
  transition: translate 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* The halves pull apart a little as the cursor nears the seam.
   Uses the separate "translate" property so it never clashes with the
   transform-based tear / enter animations. */
.ticket-main {
  translate: calc(var(--seam) * var(--ax) * -5px) calc(var(--seam) * var(--ay) * -5px);
}
.ticket-stub {
  translate: calc(var(--seam) * var(--ax) * 5px) calc(var(--seam) * var(--ay) * 5px);
}

/* Mobile: seam is the bottom of main / top of stub */
.ticket-main {
  transform-origin: left bottom;
  -webkit-mask:
    radial-gradient(circle var(--notch) at 0 100%, #0000 98%, #000),
    radial-gradient(circle var(--notch) at 100% 100%, #0000 98%, #000);
  mask:
    radial-gradient(circle var(--notch) at 0 100%, #0000 98%, #000),
    radial-gradient(circle var(--notch) at 100% 100%, #0000 98%, #000);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
.ticket-stub {
  transform-origin: right top;
  -webkit-mask:
    radial-gradient(circle var(--notch) at 0 0, #0000 98%, #000),
    radial-gradient(circle var(--notch) at 100% 0, #0000 98%, #000);
  mask:
    radial-gradient(circle var(--notch) at 0 0, #0000 98%, #000),
    radial-gradient(circle var(--notch) at 100% 0, #0000 98%, #000);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
.ticket-main.ticket-main { border-bottom: 1px dashed rgba(255,255,255,0.18); }
.ticket-stub.ticket-stub {
  border-top-color: transparent;
  transition: border-color 0.3s ease, translate 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* Desktop: seam is the right of main / left of stub */
@media (min-width: 1024px) {
  .ticket-main {
    transform-origin: left bottom;
    -webkit-mask:
      radial-gradient(circle var(--notch) at 100% 0, #0000 98%, #000),
      radial-gradient(circle var(--notch) at 100% 100%, #0000 98%, #000);
    mask:
      radial-gradient(circle var(--notch) at 100% 0, #0000 98%, #000),
      radial-gradient(circle var(--notch) at 100% 100%, #0000 98%, #000);
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
  }
  .ticket-stub {
    transform-origin: right bottom;
    -webkit-mask:
      radial-gradient(circle var(--notch) at 0 0, #0000 98%, #000),
      radial-gradient(circle var(--notch) at 0 100%, #0000 98%, #000);
    mask:
      radial-gradient(circle var(--notch) at 0 0, #0000 98%, #000),
      radial-gradient(circle var(--notch) at 0 100%, #0000 98%, #000);
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
  }
  .ticket-main.ticket-main {
    border-bottom: 1px solid rgba(255,255,255,0.1);
    border-right: 1px dashed rgba(255,255,255,0.18);
  }
  .ticket-stub.ticket-stub { border-top-color: rgba(255,255,255,0.1); border-left-color: transparent; }
}

/* ---------- Hover: cursor spotlight (+ holo foil on the stub) ---------- */
.ticket-main::before, .ticket-stub::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.35s ease;
}
.ticket-main::before {
  background: radial-gradient(
    280px circle at var(--mx) var(--my),
    rgba(255,255,255,0.10),
    transparent 70%
  );
}
.ticket-stub::before {
  background:
    radial-gradient(
      240px circle at calc(var(--mx) - var(--sx)) calc(var(--my) - var(--sy)),
      rgba(255,255,255,0.10),
      transparent 70%
    ),
    linear-gradient(
      115deg,
      transparent 35%,
      rgba(120,180,255,0.10) 44%,
      rgba(255,150,220,0.10) 50%,
      rgba(255,230,140,0.08) 56%,
      transparent 65%
    );
  background-repeat: no-repeat;
  background-size: auto, 260% 100%;
  background-position: 0 0, calc(50% + var(--nx) * 50%) 0;
}
.ticket[data-hover="true"] .ticket-main::before,
.ticket[data-hover="true"] .ticket-stub::before { opacity: 1; }

/* ---------- Hover: the perforation lights up near the cursor ---------- */
.ticket-stub::after {
  content: "";
  position: absolute;
  pointer-events: none;
  opacity: calc(var(--seam) * 0.9);
  transition: opacity 0.2s ease;
  left: 14px; right: 14px; top: 0; height: 1px;
  background: repeating-linear-gradient(to right, rgba(255,255,255,0.85) 0 4px, transparent 4px 9px);
}
@media (min-width: 1024px) {
  .ticket-stub::after {
    left: 0; right: auto; width: 1px;
    top: 14px; bottom: 14px; height: auto;
    background: repeating-linear-gradient(to bottom, rgba(255,255,255,0.85) 0 4px, transparent 4px 9px);
  }
}

/* ---------- Hover: scissors that ride the seam ---------- */
.ticket-scissors {
  position: absolute;
  left: 0; top: 0;
  z-index: 30;
  display: flex;
  height: 28px; width: 28px;
  align-items: center; justify-content: center;
  border-radius: 9999px;
  background: #fff;
  color: #000;
  pointer-events: none;
  opacity: var(--seam);
  transform: translate3d(calc(var(--scx) - 14px), calc(var(--scy) - 14px), 0) scale(calc(0.6 + var(--seam) * 0.4));
  transition: transform 0.18s ease-out, opacity 0.25s ease;
}
.ticket-scissors svg { rotate: var(--scrot); }

/* ---------- Hover: barcode scanner ---------- */
.ticket-scan { position: relative; }
.ticket-bars {
  -webkit-mask-image: radial-gradient(circle 90px at var(--bx) 50%, #000 0, rgba(0,0,0,calc(1 - var(--scan) * 0.7)) 100%);
  mask-image: radial-gradient(circle 90px at var(--bx) 50%, #000 0, rgba(0,0,0,calc(1 - var(--scan) * 0.7)) 100%);
}
.ticket-scan::after {
  content: "";
  position: absolute;
  top: -6px; bottom: -6px;
  left: var(--bx);
  width: 1px;
  background: #fff;
  box-shadow: 0 0 8px 1px rgba(255,255,255,0.7);
  opacity: var(--scan);
  pointer-events: none;
  transition: opacity 0.25s ease;
}

/* ---------- Hover: magnetic Learn more button ---------- */
.ticket .ticket-cta {
  translate: var(--cx) var(--cy);
  transition: translate 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.3s ease;
}

/* Tear animation */
@keyframes ticket-tear-main-y {
  0%   { transform: translate3d(0,0,0) rotate(0); opacity: 1; }
  18%  { transform: translate3d(-2px,1px,0) rotate(-0.4deg); opacity: 1; }
  100% { transform: translate3d(-10px,-30px,0) rotate(-3deg); opacity: 0; }
}
@keyframes ticket-tear-stub-y {
  0%   { transform: translate3d(0,0,0) rotate(0); opacity: 1; }
  18%  { transform: translate3d(2px,-1px,0) rotate(0.4deg); opacity: 1; }
  100% { transform: translate3d(12px,34px,0) rotate(3.5deg); opacity: 0; }
}
@keyframes ticket-tear-main-x {
  0%   { transform: translate3d(0,0,0) rotate(0); opacity: 1; }
  18%  { transform: translate3d(-2px,1px,0) rotate(-0.4deg); opacity: 1; }
  100% { transform: translate3d(-42px,-8px,0) rotate(-3.5deg); opacity: 0; }
}
@keyframes ticket-tear-stub-x {
  0%   { transform: translate3d(0,0,0) rotate(0); opacity: 1; }
  18%  { transform: translate3d(2px,-1px,0) rotate(0.5deg); opacity: 1; }
  100% { transform: translate3d(54px,10px,0) rotate(5deg); opacity: 0; }
}

.ticket.is-tearing { pointer-events: none; }
.ticket.is-tearing .ticket-main.ticket-main {
  animation: ticket-tear-main-y ${TEAR_DURATION_MS}ms cubic-bezier(0.5, 0, 0.2, 1) forwards;
}
.ticket.is-tearing .ticket-stub.ticket-stub {
  animation: ticket-tear-stub-y ${TEAR_DURATION_MS}ms cubic-bezier(0.5, 0, 0.2, 1) forwards;
  border-top-color: rgba(255,255,255,0.1);
}
@media (min-width: 1024px) {
  .ticket.is-tearing .ticket-main.ticket-main {
    animation-name: ticket-tear-main-x;
  }
  .ticket.is-tearing .ticket-stub.ticket-stub {
    animation-name: ticket-tear-stub-x;
    border-top-color: rgba(255,255,255,0.1);
    border-left-color: rgba(255,255,255,0.1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ticket.is-tearing .ticket-main.ticket-main,
  .ticket.is-tearing .ticket-stub.ticket-stub { animation: none; }
}
`;

export default function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTearing, setIsTearing] = useState(false);
  const tabRefs = useRef([]);
  const tearTimeoutRef = useRef(null);

  // Left nav: sliding highlight
  const listRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const [indicatorReady, setIndicatorReady] = useState(false);

  // Hover interaction refs
  const panelRef = useRef(null); // stable (un-tilted) hit area
  const ticketRef = useRef(null); // element that receives the CSS variables
  const pointerRef = useRef(null);
  const rafRef = useRef(0);
  const motionAllowedRef = useRef(true);

  useEffect(() => {
    if (!isAutoPlaying) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERVICES.length);
    }, AUTO_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isAutoPlaying]);

  // Measure the active row so the highlight can slide to it
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabRefs.current[activeIndex];
      if (!tab) return;

      const next = {
        x: tab.offsetLeft,
        y: tab.offsetTop,
        w: tab.offsetWidth,
        h: tab.offsetHeight,
      };

      setIndicator((prev) =>
        prev &&
        prev.x === next.x &&
        prev.y === next.y &&
        prev.w === next.w &&
        prev.h === next.h
          ? prev
          : next,
      );
    };

    measure();

    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      if (listRef.current) observer.observe(listRef.current);
      tabRefs.current.forEach((tab) => {
        if (tab) observer.observe(tab);
      });
    }

    window.addEventListener("resize", measure);
    document.fonts?.ready?.then(measure);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeIndex]);

  // Only animate the highlight after its first position has been painted
  useEffect(() => {
    if (!indicator || indicatorReady) return undefined;
    const id = window.requestAnimationFrame(() => setIndicatorReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [indicator, indicatorReady]);

  // On mobile the list scrolls sideways: keep the active pill centered.
  // This only scrolls the list itself, never the page.
  useEffect(() => {
    const list = listRef.current;
    const tab = tabRefs.current[activeIndex];
    if (!list || !tab) return;
    if (list.scrollWidth <= list.clientWidth + 1) return;

    const target = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [activeIndex]);

  // Track the reduced-motion preference for the hover effects
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      motionAllowedRef.current = !query.matches;
    };
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  // Clean up the pending navigation, and reset if the page is restored from
  // the back/forward cache (otherwise the ticket would stay torn)
  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) setIsTearing(false);
    };
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.clearTimeout(tearTimeoutRef.current);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  /* ---------------- Hover interaction (ticket) ---------------- */

  const resetHover = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pointerRef.current = null;

    const ticket = ticketRef.current;
    if (!ticket) return;

    ticket.removeAttribute("data-hover");
    ticket.style.setProperty("--rx", "0deg");
    ticket.style.setProperty("--ry", "0deg");
    ticket.style.setProperty("--seam", "0");
    ticket.style.setProperty("--scan", "0");
    ticket.style.setProperty("--cx", "0px");
    ticket.style.setProperty("--cy", "0px");
  };

  const applyHover = () => {
    rafRef.current = 0;

    const pointer = pointerRef.current;
    const panel = panelRef.current;
    const ticket = ticketRef.current;
    if (!pointer || !panel || !ticket) return;

    const rect = panel.getBoundingClientRect();
    const width = rect.width || 1;
    const height = rect.height || 1;
    const mx = pointer.x - rect.left;
    const my = pointer.y - rect.top;
    const nx = clamp((mx / width) * 2 - 1, -1, 1);
    const ny = clamp((my / height) * 2 - 1, -1, 1);

    const stub = ticket.querySelector(".ticket-stub");
    const scan = ticket.querySelector(".ticket-scan");
    const cta = ticket.querySelector(".ticket-cta");
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

    const stubX = stub ? stub.offsetLeft : 0;
    const stubY = stub ? stub.offsetTop : 0;

    // How close is the cursor to the perforation? (0 far, 1 on the seam)
    const seamDistance = isDesktop ? Math.abs(mx - stubX) : Math.abs(my - stubY);
    const linear = clamp(1 - seamDistance / SEAM_RADIUS_PX, 0, 1);
    const seam = linear * linear * (3 - 2 * linear);

    // Scissors ride the seam and follow the cursor along it
    const scx = isDesktop ? stubX : clamp(mx, 18, width - 18);
    const scy = isDesktop ? clamp(my, 18, height - 18) : stubY;

    // Barcode scanner position (relative to the barcode itself)
    let bx = -999;
    let scanStrength = 0;
    if (stub && scan) {
      const insideStub = isDesktop ? mx >= stubX : my >= stubY;
      bx = mx - stubX - scan.offsetLeft;
      const barsCenterY = stubY + scan.offsetTop + scan.offsetHeight / 2;
      scanStrength = insideStub
        ? clamp(1 - Math.abs(my - barsCenterY) / 120, 0, 1)
        : 0;
    }

    // Magnetic Learn more button
    let pullX = 0;
    let pullY = 0;
    if (cta) {
      const ctaCx = cta.offsetLeft + cta.offsetWidth / 2;
      const ctaCy = cta.offsetTop + cta.offsetHeight / 2;
      const dx = mx - ctaCx;
      const dy = my - ctaCy;
      const distance = Math.hypot(dx, dy);
      if (distance < CTA_MAGNET_RADIUS_PX) {
        const strength = 1 - distance / CTA_MAGNET_RADIUS_PX;
        pullX = dx * strength * 0.25;
        pullY = dy * strength * 0.25;
      }
    }

    const set = (name, value) => ticket.style.setProperty(name, value);
    set("--mx", `${mx.toFixed(1)}px`);
    set("--my", `${my.toFixed(1)}px`);
    set("--sx", `${stubX}px`);
    set("--sy", `${stubY}px`);
    set("--nx", nx.toFixed(3));
    set("--rx", `${(-ny * MAX_TILT_DEG).toFixed(2)}deg`);
    set("--ry", `${(nx * MAX_TILT_DEG).toFixed(2)}deg`);
    set("--seam", seam.toFixed(3));
    set("--ax", isDesktop ? "1" : "0");
    set("--ay", isDesktop ? "0" : "1");
    set("--scx", `${scx.toFixed(1)}px`);
    set("--scy", `${scy.toFixed(1)}px`);
    set("--scrot", isDesktop ? "90deg" : "0deg");
    set("--bx", `${bx.toFixed(1)}px`);
    set("--scan", scanStrength.toFixed(3));
    set("--cx", `${pullX.toFixed(1)}px`);
    set("--cy", `${pullY.toFixed(1)}px`);
  };

  const handlePanelPointerMove = (event) => {
    if (isTearing || !motionAllowedRef.current) return;
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

    pointerRef.current = { x: event.clientX, y: event.clientY };
    ticketRef.current?.setAttribute("data-hover", "true");

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(applyHover);
    }
  };

  /* ---------------- Left nav hover ---------------- */

  // Feeds the cursor position (relative to the row) to the glow in CSS
  const handleTabPointerMove = (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  /* ---------------- Tabs / navigation ---------------- */

  const handleSelectService = (index) => {
    if (isTearing) return;
    setIsAutoPlaying(false);
    setActiveIndex(index);
  };

  const handleTabKeyDown = (event) => {
    const total = SERVICES.length;
    let nextIndex = null;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (activeIndex + 1) % total;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (activeIndex - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    handleSelectService(nextIndex);
    tabRefs.current[nextIndex]?.focus({ preventScroll: true });
  };

  const handleLearnMore = (event) => {
    // Let the browser handle new-tab / modified clicks normally
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (isTearing) {
      event.preventDefault();
      return;
    }

    // Skip the animation for people who prefer reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    const href = event.currentTarget.getAttribute("href");

    resetHover();
    setIsAutoPlaying(false);
    setIsTearing(true);

    tearTimeoutRef.current = window.setTimeout(() => {
      window.location.assign(href);
    }, TEAR_DURATION_MS);
  };

  const activeService = SERVICES[activeIndex];
  const ActiveIcon = activeService.icon;
  const activeDetails = SERVICE_CONTENT[activeService.slug] || {};
  const pillars = [
    {
      label: activeDetails.label2,
      title: activeDetails.title2b,
      copy: activeDetails.copy2,
    },
    {
      label: activeDetails.label3,
      title: activeDetails.title3,
      copy: activeDetails.copy3,
    },
  ].filter((pillar) => pillar.title);
  const bars = buildBars(activeService.slug);
  const routeProgress =
    SERVICES.length > 1 ? (activeIndex / (SERVICES.length - 1)) * 100 : 0;
  const totalLabel = String(SERVICES.length).padStart(2, "0");

  return (
    <section
      className="relative overflow-hidden bg-[#000000] px-margin-mobile py-14 sm:py-16 md:px-margin-desktop md:py-24"
      style={{ fontFamily: "Poppins, sans-serif" }}
      id="services"
    >
      <style>{NAV_CSS}</style>
      <style>{TICKET_CSS}</style>

      {/* Subtle ambient glow + faded dot grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 62% 58%, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0.015) 42%, transparent 75%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse 75% 65% at 55% 55%, #000 15%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 55% 55%, #000 15%, transparent 78%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-container-max">
        <SectionHeader
          badge="our services"
          titlePrefix="Solutions We"
          titleHighlight="Provide"
          subtitleEyebrow="Made for what's next"
          subtitleDescription="From first sketch to final launch, we build polished digital products that move your business forward."
        />

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Left: boarding-pass index */}
          <div className="lg:col-span-4">
            {/* Index header (desktop) */}
            <div
              aria-hidden="true"
              className="mb-2 hidden items-center gap-3 px-1 text-xs text-white/35 lg:flex"
            >
              <span>Select a destination</span>
              <span className="h-px flex-1 border-t border-dashed border-white/15" />
              <span className="tabular-nums text-white/60">
                {String(activeIndex + 1).padStart(2, "0")}
                <span className="text-white/25"> / {totalLabel}</span>
              </span>
            </div>

            <div
              ref={listRef}
              role="tablist"
              aria-label="Our services"
              onKeyDown={handleTabKeyDown}
              className="nav-list no-scrollbar relative flex flex-row gap-2 overflow-x-auto lg:flex-col lg:gap-1 lg:overflow-visible"
            >
              {/* One highlight that slides between rows */}
              {indicator && (
                <span
                  aria-hidden="true"
                  className={`nav-indicator ${indicatorReady ? "is-ready" : ""}`}
                  style={{
                    width: `${indicator.w}px`,
                    height: `${indicator.h}px`,
                    transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
                  }}
                />
              )}

              {SERVICES.map((service, index) => {
                const isActive = index === activeIndex;

                return (
                  <button
                    key={service.slug}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`service-tab-${service.slug}`}
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => handleSelectService(index)}
                    onPointerMove={handleTabPointerMove}
                    className={`nav-tab group/tab relative z-10 flex shrink-0 items-center overflow-hidden rounded-xl py-2.5 pr-4 text-left transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 lg:w-full lg:py-3 lg:pr-3 ${
                      isActive
                        ? "text-white"
                        : "text-white/45 hover:text-white/90"
                    }`}
                  >
                    {/* Stub: the number */}
                    <span
                      className={`nav-num text-xs tabular-nums transition-colors duration-500 ${
                        isActive ? "text-white" : "text-white/30"
                      }`}
                    >
                      {service.number}
                    </span>

                    {/* Body: the title */}
                    <span className="nav-title whitespace-nowrap pl-4 text-[15px] font-medium tracking-tight lg:whitespace-normal">
                      {service.title}
                    </span>

                    {isActive && isAutoPlaying && (
                      <span
                        key={`progress-${activeService.slug}`}
                        aria-hidden="true"
                        className="service-progress-bar pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/60"
                      />
                    )}

                    {isActive && !isAutoPlaying && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/30"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: the service ticket, two pieces that tear apart on click */}
          <div
            ref={panelRef}
            role="tabpanel"
            aria-labelledby={`service-tab-${activeService.slug}`}
            onPointerMove={handlePanelPointerMove}
            onPointerLeave={resetHover}
            className="flex lg:col-span-8"
          >
            <div
              ref={ticketRef}
              className={`ticket flex w-full flex-col lg:min-h-full lg:flex-row ${
                isTearing ? "is-tearing" : ""
              }`}
            >
              {/* Main body */}
              <div className="ticket-main flex flex-1 flex-col justify-between gap-6 rounded-t-3xl border border-white/10 bg-[#0d0d0e] p-6 sm:p-8 lg:rounded-l-3xl lg:rounded-tr-none lg:p-8">
                <div
                  key={activeService.slug}
                  className="service-panel-enter space-y-5"
                >
                  <div className="flex items-center gap-3 text-sm text-white/55">
                    <span aria-hidden="true" className="h-px w-8 bg-white/25" />
                    {activeDetails.eyebrow || activeService.code}
                  </div>

                  <h3 className="max-w-xl text-3xl font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-4xl">
                    {activeService.title}
                  </h3>

                  <p className="max-w-md text-[15px] leading-[1.75] text-white/55">
                    {activeService.description}
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Route: every service is a stop, the badge travels to the active one */}
                  <div aria-hidden="true">
                    <div className="relative mx-5 h-10">
                      <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/20" />
                      <span
                        className="absolute left-0 top-1/2 h-px bg-white/70 transition-[width] duration-700 ease-out"
                        style={{ width: `${routeProgress}%` }}
                      />

                      {SERVICES.map((service, index) => {
                        const stopLeft =
                          SERVICES.length > 1
                            ? (index / (SERVICES.length - 1)) * 100
                            : 0;

                        return (
                          <button
                            key={service.slug}
                            type="button"
                            tabIndex={-1}
                            onClick={() => handleSelectService(index)}
                            className="group absolute top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                            style={{ left: `${stopLeft}%` }}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                                index <= activeIndex
                                  ? "bg-white"
                                  : "bg-white/25 group-hover:bg-white/50"
                              }`}
                            />
                          </button>
                        );
                      })}

                      <span
                        className="pointer-events-none absolute top-1/2 z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black transition-[left] duration-700 ease-out"
                        style={{ left: `${routeProgress}%` }}
                      >
                        <ActiveIcon size={17} strokeWidth={1.8} />
                      </span>
                    </div>

                    <div className="mt-1 flex justify-between text-xs text-white/35">
                      <span>Pick a lane</span>
                      <span>Any destination</span>
                    </div>
                  </div>

                  <Link
                    href={`/services/${activeService.slug}`}
                    onClick={handleLearnMore}
                    className="ticket-cta group/btn inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-5 pr-2 text-sm font-semibold text-black transition-colors duration-300 hover:bg-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Learn more about {activeService.title}
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white transition-transform duration-300 group-hover/btn:rotate-45">
                      <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2} />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Stub */}
              <div
                key={`stub-${activeService.slug}`}
                className="ticket-stub service-panel-enter flex flex-col justify-between gap-6 rounded-b-3xl border border-white/10 bg-[#121213] p-6 sm:p-8 lg:w-[300px] lg:shrink-0 lg:rounded-r-3xl lg:rounded-bl-none lg:p-6"
              >
                <div className="flex items-end justify-between">
                  <span className="text-5xl font-semibold leading-none tracking-tighter text-white">
                    {activeService.number}
                  </span>
                  <span className="pb-1 text-xs tabular-nums text-white/40">
                    of {totalLabel}
                  </span>
                </div>

                <div className="divide-y divide-dashed divide-white/15">
                  {pillars.map((pillar) => (
                    <div
                      key={pillar.label || pillar.title}
                      className="py-3 first:pt-0 last:pb-0"
                    >
                      <span className="mb-1 block text-xs text-white/40">
                        {pillar.label}
                      </span>
                      <h4 className="mb-1 text-sm font-medium text-white">
                        {formatDetailTitle(pillar.title)}
                      </h4>
                      <p className="line-clamp-2 text-xs leading-relaxed text-white/50">
                        {pillar.copy}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2" aria-hidden="true">
                  <div className="ticket-scan">
                    <div className="ticket-bars flex h-7 items-stretch gap-[2px]">
                      {bars.map((width, i) => (
                        <span
                          key={i}
                          className="bg-white/55"
                          style={{ width: `${width}px` }}
                        />
                      ))}
                    </div>
                  </div>
                  {activeService.code && (
                    <span className="block text-[11px] tracking-wide text-white/35">
                      {activeService.code}
                    </span>
                  )}
                </div>
              </div>

              {/* Scissors that ride the perforation and trail the cursor */}
              <span aria-hidden="true" className="ticket-scissors">
                <Scissors size={15} strokeWidth={2} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}