const CALENDLY_SCRIPT_ID = "calendly-widget-script";
const CALENDLY_STYLE_ID = "calendly-widget-style";
const CALENDLY_SCRIPT_SRC =
  "https://assets.calendly.com/assets/external/widget.js";
const CALENDLY_STYLE_HREF =
  "https://assets.calendly.com/assets/external/widget.css";

export const DEFAULT_CALENDLY_URL = "https://calendly.com/codoxofficial/30min";
export const CALENDLY_URL =
  import.meta.env.VITE_CALENDLY_URL?.trim() || DEFAULT_CALENDLY_URL;

let calendlyLoadPromise = null;
let stopScrollLock = null;

function lockBackgroundScroll() {
  if (stopScrollLock) {
    stopScrollLock();
  }

  const html = document.documentElement;
  const body = document.body;
  const prevHtmlOverflow = html.style.overflow;
  const prevBodyOverflow = body.style.overflow;
  const prevHtmlOverscroll = html.style.overscrollBehavior;

  html.style.overflow = "hidden";
  body.style.overflow = "hidden";
  html.style.overscrollBehavior = "none";

  let sawOverlay = Boolean(document.querySelector(".calendly-overlay"));
  let cleanedUp = false;

  const unlock = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    observer.disconnect();
    clearTimeout(safetyTimer);
    html.style.overflow = prevHtmlOverflow;
    body.style.overflow = prevBodyOverflow;
    html.style.overscrollBehavior = prevHtmlOverscroll;
    if (stopScrollLock === unlock) {
      stopScrollLock = null;
    }
  };

  const observer = new MutationObserver(() => {
    const hasOverlay = Boolean(document.querySelector(".calendly-overlay"));
    if (hasOverlay) {
      sawOverlay = true;
    } else if (sawOverlay) {
      unlock();
    }
  });

  observer.observe(body, { childList: true });

  // Safety fallback in case the overlay never mounts
  const safetyTimer = setTimeout(() => {
    if (!sawOverlay && !document.querySelector(".calendly-overlay")) {
      unlock();
    }
  }, 5000);

  stopScrollLock = unlock;
}

function ensureCalendlyStyles() {
  if (document.getElementById(CALENDLY_STYLE_ID)) return;

  const link = document.createElement("link");
  link.id = CALENDLY_STYLE_ID;
  link.rel = "stylesheet";
  link.href = CALENDLY_STYLE_HREF;
  document.head.appendChild(link);
}

function loadCalendlyScript() {
  if (window.Calendly) {
    return Promise.resolve(window.Calendly);
  }

  if (calendlyLoadPromise) {
    return calendlyLoadPromise;
  }

  ensureCalendlyStyles();

  calendlyLoadPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById(CALENDLY_SCRIPT_ID);
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.Calendly), {
        once: true,
      });
      existingScript.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = CALENDLY_SCRIPT_ID;
    script.src = CALENDLY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(window.Calendly);
    script.onerror = () => {
      calendlyLoadPromise = null;
      reject(new Error("Failed to load Calendly widget script."));
    };
    document.head.appendChild(script);
  });

  return calendlyLoadPromise;
}

/**
 * Opens Calendly's official popup modal for the given scheduling URL.
 * Falls back to opening in a new tab if the widget script cannot be loaded.
 */
export async function openCalendlyPopup(url) {
  if (!url) return false;

  try {
    const calendly = await loadCalendlyScript();
    if (calendly?.initPopupWidget) {
      lockBackgroundScroll();
      calendly.initPopupWidget({ url });
      return true;
    }
  } catch {
    stopScrollLock?.();
    // Fall back to opening Calendly directly if blocked by an adblocker/network policy
  }

  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}

/**
 * Shared click handler for booking links/buttons.
 * Opens the Calendly popup when VITE_CALENDLY_URL is configured; otherwise allows
 * the fallback anchor href (e.g. #contact) to proceed.
 */
export function handleCalendlyClick(event, url = CALENDLY_URL) {
  if (!url) {
    console.warn("VITE_CALENDLY_URL is not configured; falling back to contact section.");
    return false;
  }

  event?.preventDefault?.();
  openCalendlyPopup(url);
  return true;
}
