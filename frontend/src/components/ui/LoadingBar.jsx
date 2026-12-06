"use client";

import { useEffect, useState } from "react";
import codoxLoader from "../../assets/codox-loader.svg";

const INTRO_DURATION = 2000;
const EXIT_DURATION = 700;

export default function LoadingBar({ runId = 0, onComplete, onExitComplete }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const introDuration = reducedMotion ? 0 : INTRO_DURATION;
    const exitDuration = reducedMotion ? 0 : EXIT_DURATION;

    const introTimer = window.setTimeout(() => {
      setIsLeaving(true);
    }, introDuration);
    const revealTimer = window.setTimeout(() => {
      onComplete?.();
    }, introDuration + (reducedMotion ? 0 : 120));
    const removeTimer = window.setTimeout(() => {
      setIsVisible(false);
      onExitComplete?.();
    }, introDuration + exitDuration);

    return () => {
      window.clearTimeout(introTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(removeTimer);
    };
  }, [onComplete, onExitComplete]);

  if (!isVisible) return null;

  const loaderSrc = runId > 0 ? `${codoxLoader.src}?v=${runId}` : codoxLoader.src;

  return (
    <div
      className={`loading-screen${isLeaving ? " loading-screen--leaving" : ""}`}
      role="status"
      aria-label="Loading Codox"
      aria-live="polite"
    >
      <div className="loading-content">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="loading-logo"
          src={loaderSrc}
          width={codoxLoader.width}
          height={codoxLoader.height}
          alt="Codox logo animation"
          fetchPriority="high"
          decoding="sync"
        />
      </div>
    </div>
  );
}
