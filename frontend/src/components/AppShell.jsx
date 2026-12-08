"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import useSiteInteractions from "@/hooks/useSiteInteractions";
import LoadingBar from "@/components/ui/LoadingBar";
import { LoadingProvider } from "@/context/LoadingContext";

export default function AppShell({ children }) {
  const pathname = usePathname() || "/";
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [loaderState, setLoaderState] = useState({
    isLoading: true,
    showLoader: true,
    runId: 0,
  });

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setLoaderState((prev) => ({
      isLoading: true,
      showLoader: true,
      runId: prev.runId + 1,
    }));
  }

  useSiteInteractions(pathname, !loaderState.isLoading);

  const handleLoadingComplete = useCallback(() => {
    setLoaderState((prev) =>
      prev.isLoading ? { ...prev, isLoading: false } : prev
    );
  }, []);

  const handleLoaderExited = useCallback(() => {
    setLoaderState((prev) =>
      prev.showLoader ? { ...prev, showLoader: false } : prev
    );
  }, []);

  useEffect(() => {
    const scrollToHashTarget = () => {
      const targetId = window.location.hash.slice(1);
      if (!targetId) {
        window.scrollTo(0, 0);
        return;
      }
      let decodedId = targetId;
      try {
        decodedId = decodeURIComponent(targetId);
      } catch {
        // Ignore malformed percent-encoding in URL hash
      }
      document.getElementById(decodedId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    };

    requestAnimationFrame(scrollToHashTarget);
  }, [pathname]);

  // Handle same-page #hash clicks globally (including Next.js <Link>) so repeat clicks always scroll
  useEffect(() => {
    const handleDocumentClick = (event) => {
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

      const anchor = event.target.closest?.("a[href]");
      if (!anchor || anchor.target === "_blank") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || !rawHref.includes("#")) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        !url.hash
      ) {
        return;
      }

      let targetId = url.hash.slice(1);
      try {
        targetId = decodeURIComponent(targetId);
      } catch {
        // Ignore malformed percent-encoding in URL hash
      }

      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => document.removeEventListener("click", handleDocumentClick, true);
  }, []);

  return (
    <LoadingProvider isLoading={loaderState.isLoading}>
      {loaderState.showLoader && (
        <LoadingBar
          key={loaderState.runId}
          runId={loaderState.runId}
          onComplete={handleLoadingComplete}
          onExitComplete={handleLoaderExited}
        />
      )}
      {children}
    </LoadingProvider>
  );
}
