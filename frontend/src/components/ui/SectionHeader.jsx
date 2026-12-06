"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/**
 * SectionHeader
 *
 * Concept: your studio turns sketches into products, so the title is staged
 * like a frame selected on a design-tool canvas.
 *
 *  - The badge is the frame label above the frame.
 *  - A selection box draws itself around the title, corner by corner, with
 *    square handles popping in. The box fades out towards the bottom, just
 *    like the title does.
 *  - A size readout under the frame shows the real rendered size.
 *  - A teammate's cursor lands on the top-right corner (hidden on phones).
 *  - The title is one weight, one line. Its letters fade from bright at the
 *    top to faint at the bottom, and a wash of light pours down through them
 *    when the sequence plays.
 *  - Right side: your original design, untouched (primary border, eyebrow,
 *    description).
 *
 * Title width: the font size is fitted with JavaScript to the exact width of
 * the text, so the frame is always exactly as wide as the title (no empty
 * space). If a title is so long that it would get too small, it wraps to
 * two or more lines and the frame is trimmed to the longest line.
 *
 * The sequence plays once, when the header is scrolled into view (not on
 * page load). Reduced-motion visitors get the finished state straight away.
 *
 * Props are the same as before, plus one optional prop:
 *   cursorLabel  text on the cursor tag (default "Our team", "" hides it)
 *
 * Retheme from outside with CSS variables:
 *   --sh-ink  text and line colour (default #fff)
 *   --sh-bg   section background   (default #000)
 */

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Smallest / largest title size in px, per titleSize */
const SIZE_LIMITS = {
  small: { min: 15, max: 44 },
  normal: { min: 20, max: 62 },
  large: { min: 24, max: 78 },
};

const HEADER_CSS = `
/* Custom palette for Aref Ruqaa Ink (COLRv1 color font) using website primary (#adc6ff) */
@font-palette-values --sh-ruqaa-primary {
  font-family: "Aref Ruqaa Ink";
  base-palette: 0;
  override-colors:
    0 #adc6ff,
    1 #7aa3ff,
    2 #d8e2ff,
    3 #4b8eff;
}

.sh-root {
  --ink: var(--sh-ink, #fff);
  --bg: var(--sh-bg, #000);
  --sh-primary: #adc6ff;
  --edge: color-mix(in srgb, var(--ink) 55%, transparent);
  /* space beside the frame (right side leaves room for the cursor) */
  --ml: 14px;
  --mr: 18px;
  color: var(--ink);
}
@media (min-width: 640px) {
  .sh-root { --mr: 88px; }
}
.sh-root--center { --ml: var(--mr); }

/* Column the title is fitted into */
.sh-col {
  min-width: 0;
}
.sh-root--center .sh-col {
  display: flex;
  justify-content: center;
}

/* ------------------------------- Title ------------------------------- */
.sh-title {
  display: block;
  width: max-content;
  margin: 0;
  padding-top: 0.03em;
  padding-bottom: 0.06em;
  white-space: nowrap;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.045em;

  /* Subtle top-to-bottom sheen so the title stays bold and crisp.
     The gradient is twice as tall as the text; the animation slides the
     full-bright upper half into view. */
  background-image: linear-gradient(
    180deg,
    var(--ink) 0%,
    var(--ink) 28%,
    color-mix(in oklab, var(--ink) 84%, transparent) 48%,
    color-mix(in oklab, var(--ink) 55%, transparent) 62%,
    color-mix(in oklab, var(--ink) 55%, transparent) 100%
  );
  background-size: 100% 200%;
  background-position: 0 100%;
  background-repeat: no-repeat;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.sh-highlight {
  font-family: "Aref Ruqaa Ink", serif;
  font-weight: 700;
  font-style: normal;
  font-size: 1.08em;
  line-height: 1;
  letter-spacing: 0.01em;
  font-palette: --sh-ruqaa-primary;
  color: var(--sh-primary);
  -webkit-text-fill-color: var(--sh-primary);
  background-image: none;
  -webkit-background-clip: border-box;
  background-clip: border-box;
  filter: drop-shadow(0 0 18px color-mix(in srgb, var(--sh-primary) 26%, transparent));
}

/* Fallback sizes until the script has fitted the title */
.sh-title--small  { font-size: clamp(0.9375rem, 3.8vw, 2.75rem); }
.sh-title--normal { font-size: clamp(1.25rem, 5vw, 3.875rem); }
.sh-title--large  { font-size: clamp(1.5rem, 6.2vw, 4.875rem); }

/* ----------------------------- Frame + box ----------------------------- */
.sh-frame {
  position: relative;
  display: block;
  width: fit-content;
  max-width: calc(100% - var(--ml) - var(--mr));
  margin: 36px var(--mr) 36px var(--ml);
}

.sh-outline {
  position: absolute;
  inset: -12px;
  pointer-events: none;
}

/* Frame label (the badge) */
.sh-label {
  position: absolute;
  left: 0;
  bottom: calc(100% + 6px);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  color: color-mix(in srgb, var(--ink) 62%, transparent);
}
.sh-label span { display: inline-block; }
.sh-label span::first-letter { text-transform: uppercase; }

/* Four edges, drawn clockwise; the box fades towards the bottom */
.sh-edge {
  position: absolute;
  background: var(--edge);
}
.sh-edge--t { left: 0; right: 0; top: 0; height: 1px; transform-origin: left;   transform: scaleX(0); }
.sh-edge--r { top: 0; bottom: 0; right: 0; width: 1px; transform-origin: top;    transform: scaleY(0);
  background: linear-gradient(to bottom, var(--edge), color-mix(in srgb, var(--ink) 10%, transparent)); }
.sh-edge--b { left: 0; right: 0; bottom: 0; height: 1px; transform-origin: right; transform: scaleX(0);
  background: color-mix(in srgb, var(--ink) 20%, transparent); }
.sh-edge--l { top: 0; bottom: 0; left: 0; width: 1px; transform-origin: bottom;  transform: scaleY(0);
  background: linear-gradient(to top, color-mix(in srgb, var(--ink) 10%, transparent), var(--edge)); }

/* Corner handles */
.sh-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  box-sizing: border-box;
  border: 1.5px solid var(--ink);
  background: var(--bg);
  transform: scale(0);
}
.sh-handle--br,
.sh-handle--bl { border-color: color-mix(in srgb, var(--ink) 40%, transparent); }
.sh-handle--tl { left: -4px;  top: -4px; }
.sh-handle--tr { right: -4px; top: -4px; }
.sh-handle--br { right: -4px; bottom: -4px; }
.sh-handle--bl { left: -4px;  bottom: -4px; }

/* Size readout */
.sh-dim {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
}
.sh-dim span {
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
  white-space: nowrap;
  background: var(--ink);
  color: var(--bg);
  opacity: 0;
}

/* Cursor + name tag (phones: hidden, no room) */
.sh-cursor {
  display: none;
  position: absolute;
  left: 100%;
  top: 0;
  margin: -1px 0 0 -1px;
  opacity: 0;
  z-index: 5;
}
@media (min-width: 640px) {
  .sh-cursor { display: block; }
}
.sh-cursor svg { display: block; }
.sh-cursor-tag {
  position: absolute;
  left: 13px;
  top: 17px;
  border-radius: 9999px;
  padding: 3px 10px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  background: var(--ink);
  color: var(--bg);
}

/* ------------------------------ The moment ----------------------------- */
.sh-root[data-play="true"] .sh-edge--t { animation: sh-x 0.22s ease-out 0.15s forwards; }
.sh-root[data-play="true"] .sh-edge--r { animation: sh-y 0.22s ease-out 0.37s forwards; }
.sh-root[data-play="true"] .sh-edge--b { animation: sh-x 0.22s ease-out 0.59s forwards; }
.sh-root[data-play="true"] .sh-edge--l { animation: sh-y 0.22s ease-out 0.81s forwards; }

.sh-root[data-play="true"] .sh-handle--tl { animation: sh-pop 0.28s cubic-bezier(0.3, 1.6, 0.5, 1) 0.12s forwards; }
.sh-root[data-play="true"] .sh-handle--tr { animation: sh-pop 0.28s cubic-bezier(0.3, 1.6, 0.5, 1) 0.34s forwards; }
.sh-root[data-play="true"] .sh-handle--br { animation: sh-pop 0.28s cubic-bezier(0.3, 1.6, 0.5, 1) 0.56s forwards; }
.sh-root[data-play="true"] .sh-handle--bl { animation: sh-pop 0.28s cubic-bezier(0.3, 1.6, 0.5, 1) 0.78s forwards; }

.sh-root[data-play="true"] .sh-cursor { animation: sh-cursor 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.55s forwards; }
.sh-root[data-play="true"] .sh-dim span { animation: sh-dim 0.35s ease-out 1.1s forwards; }
.sh-root[data-play="true"] .sh-title { animation: sh-light 1.6s cubic-bezier(0.3, 0.6, 0.2, 1) 0.35s forwards; }

@keyframes sh-x { to { transform: scaleX(1); } }
@keyframes sh-y { to { transform: scaleY(1); } }
@keyframes sh-pop { to { transform: scale(1); } }
@keyframes sh-light { to { background-position: 0 0; } }
@keyframes sh-cursor {
  from { opacity: 0; transform: translate(76px, 62px); }
  to   { opacity: 1; transform: translate(0, 0); }
}
@keyframes sh-dim {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .sh-edge--t, .sh-edge--b { transform: scaleX(1); }
  .sh-edge--r, .sh-edge--l { transform: scaleY(1); }
  .sh-handle { transform: scale(1); }
  .sh-cursor, .sh-dim span { opacity: 1; }
  .sh-title { background-position: 0 0; }
  .sh-root[data-play="true"] .sh-edge,
  .sh-root[data-play="true"] .sh-handle,
  .sh-root[data-play="true"] .sh-cursor,
  .sh-root[data-play="true"] .sh-dim span,
  .sh-root[data-play="true"] .sh-title { animation: none; }
}
`;

/* Starts the sequence the first time the header is scrolled into view */
function usePlayOnView() {
  const ref = useRef(null);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    let cancelled = false;
    const start = () => {
      const go = () => {
        if (!cancelled) setPlayed(true);
      };
      if (document.fonts?.ready) document.fonts.ready.then(go);
      else go();
    };

    if (typeof IntersectionObserver === "undefined") {
      start();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      // The header has to be well inside the screen before it plays
      { threshold: 0.5, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  return [ref, played];
}

function FrameIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M4.2 1.2 3.2 10.8M8.8 1.2 7.8 10.8M1.2 4.2h9.6M1.2 7.8h9.6"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Cursor({ label }) {
  return (
    <span className="sh-cursor" aria-hidden="true">
      <svg width="16" height="20" viewBox="0 0 16 20" fill="none">
        <path
          d="M1.2 1.2v14.1l3.6-3.4 2.6 6.4 2.3-1-2.6-6.3h5.1L1.2 1.2Z"
          fill="var(--ink)"
          stroke="var(--bg)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sh-cursor-tag">{label}</span>
    </span>
  );
}

/* The title: fitted to its exact width, shown as a selected frame */
function FramedTitle({ badge, prefix, highlight, suffix, size, cursorLabel }) {
  const frameRef = useRef(null);
  const titleRef = useRef(null);
  const [dims, setDims] = useState(null);
  const sizeKey = size === "small" || size === "large" ? size : "normal";
  const titleSignature = `${prefix || ""}|${highlight || ""}|${suffix || ""}`;

  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    const title = titleRef.current;
    const col = frame?.parentElement;
    if (!frame || !title || !col) return undefined;

    const limits = SIZE_LIMITS[sizeKey];

    const fit = () => {
      const cs = window.getComputedStyle(frame);
      const avail =
        col.clientWidth -
        (parseFloat(cs.marginLeft) || 0) -
        (parseFloat(cs.marginRight) || 0);
      if (avail <= 0) return;

      // Measure the one-line width at a known size, then scale to fit
      title.style.whiteSpace = "";
      title.style.width = "";
      title.style.maxWidth = "";
      title.style.fontSize = "100px";
      const widthAt100 = title.getBoundingClientRect().width;
      if (!widthAt100) return;

      const fitted = (avail / widthAt100) * 100;

      if (fitted >= limits.min) {
        title.style.fontSize = `${Math.min(fitted, limits.max)}px`;
      } else {
        // Too long for one line: wrap, then trim the frame to the longest line
        title.style.fontSize = `${limits.min}px`;
        title.style.whiteSpace = "normal";
        title.style.width = `${avail}px`;
        title.style.maxWidth = `${avail}px`;

        const range = document.createRange();
        range.selectNodeContents(title);
        const rects = Array.from(range.getClientRects()).filter(
          (rect) => rect.width > 0,
        );
        if (rects.length) {
          const left = Math.min(...rects.map((rect) => rect.left));
          const right = Math.max(...rects.map((rect) => rect.right));
          title.style.width = `${Math.min(avail, Math.ceil(right - left) + 2)}px`;
        }
      }
    };

    const measure = () => {
      const w = Math.round(frame.offsetWidth);
      const h = Math.round(frame.offsetHeight);
      setDims((prev) =>
        prev && prev.w === w && prev.h === h ? prev : { w, h },
      );
    };

    const run = () => {
      fit();
      measure();
    };

    run();

    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      let lastWidth = col.clientWidth;
      observer = new ResizeObserver(() => {
        // Only refit when the column width really changed (avoids loops)
        if (col.clientWidth !== lastWidth) {
          lastWidth = col.clientWidth;
          run();
        } else {
          measure();
        }
      });
      observer.observe(col);
      observer.observe(frame);
    }
    window.addEventListener("resize", run);

    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) run();
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", run);
    };
  }, [titleSignature, sizeKey]);

  const suffixNeedsSpace = suffix && !/^[.,!?;:]/.test(suffix);

  return (
    <div ref={frameRef} className="sh-frame">
      <span className="sh-outline" aria-hidden="true">
        {badge && (
          <span className="sh-label">
            <FrameIcon />
            <span>{badge}</span>
          </span>
        )}

        <span className="sh-edge sh-edge--t" />
        <span className="sh-edge sh-edge--r" />
        <span className="sh-edge sh-edge--b" />
        <span className="sh-edge sh-edge--l" />

        <span className="sh-handle sh-handle--tl" />
        <span className="sh-handle sh-handle--tr" />
        <span className="sh-handle sh-handle--br" />
        <span className="sh-handle sh-handle--bl" />

        {dims && (
          <span className="sh-dim">
            <span>
              {dims.w} × {dims.h}
            </span>
          </span>
        )}

        {cursorLabel ? <Cursor label={cursorLabel} /> : null}
      </span>

      <h2 ref={titleRef} className={`sh-title sh-title--${sizeKey}`}>
        {prefix}
        {prefix && highlight ? " " : null}
        {highlight ? <span className="sh-highlight">{highlight}</span> : null}
        {suffixNeedsSpace ? " " : null}
        {suffix || null}
      </h2>
    </div>
  );
}

export default function SectionHeader({
  badge,
  titlePrefix,
  titleHighlight,
  titleSuffix = "",
  subtitleEyebrow,
  subtitleDescription,
  centered = false,
  titleSize = "normal",
  cursorLabel = "Our team",
  className = "",
  children,
}) {
  const [rootRef, played] = usePlayOnView();

  /* ------------------------------ Centered ------------------------------ */
  if (centered) {
    return (
      <div
        ref={rootRef}
        data-play={played ? "true" : "false"}
        className={`sh-root sh-root--center relative z-10 mx-auto mb-4 flex w-full max-w-container-max flex-col items-center text-center sm:mb-6 md:mb-8 ${className}`}
      >
        <style>{HEADER_CSS}</style>

        <div className="sh-col w-full">
          <FramedTitle
            badge={badge}
            prefix={titlePrefix}
            highlight={titleHighlight}
            suffix={titleSuffix}
            size={titleSize}
            cursorLabel={cursorLabel}
          />
        </div>

        {subtitleDescription && (
          <p
            className="relative z-20 max-w-2xl text-sm leading-relaxed text-secondary/80 md:text-base"
            style={{ textWrap: "pretty" }}
          >
            {subtitleDescription}
          </p>
        )}

        {children}
      </div>
    );
  }

  /* ------------------------------- Split ------------------------------- */
  return (
    <div
      ref={rootRef}
      data-play={played ? "true" : "false"}
      className={`sh-root relative mb-2 sm:mb-4 md:mb-6 ${className}`}
    >
      <style>{HEADER_CSS}</style>

      <div className="flex flex-col items-start justify-between gap-1 sm:gap-2 md:flex-row md:items-end md:gap-8 lg:gap-12">
        <div className="sh-col w-full min-w-0 md:w-auto md:flex-1">
          <FramedTitle
            badge={badge}
            prefix={titlePrefix}
            highlight={titleHighlight}
            suffix={titleSuffix}
            size={titleSize}
            cursorLabel={cursorLabel}
          />
        </div>

        {(subtitleEyebrow || subtitleDescription) && (
          <div className="ml-[14px] flex w-[calc(100%-14px)] shrink-0 flex-col items-start border-l border-primary/25 pl-3.5 sm:pl-4 md:mb-[38px] md:ml-0 md:w-[clamp(220px,28%,330px)] md:pl-5">
            {subtitleEyebrow && (
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/75 sm:mb-1.5">
                {subtitleEyebrow}
              </p>
            )}
            {subtitleDescription && (
              <p
                className="font-body-md text-xs leading-relaxed text-secondary/75 md:text-[13px]"
                style={{ textWrap: "pretty" }}
              >
                {subtitleDescription}
              </p>
            )}
          </div>
        )}
      </div>

      {children}
    </div>
  );
}