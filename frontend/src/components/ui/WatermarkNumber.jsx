import React from "react";

/**
 * WatermarkNumber
 * Stylized large watermark number displayed in the corner of cards.
 */
export default function WatermarkNumber({
  number,
  position = "-bottom-3 -right-1 sm:-bottom-4 sm:-right-1.5",
  className = "",
  style = {},
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute select-none text-[clamp(4rem,8vw,6.25rem)] font-bold leading-none tracking-tighter ${position} ${className}`}
      style={{
        color: "rgba(255, 255, 255, 0.035)",
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)",
        ...style,
      }}
    >
      {number}
    </div>
  );
}
