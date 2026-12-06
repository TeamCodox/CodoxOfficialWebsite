"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { LEGAL_DOCUMENTS } from "../../../constants/legal";
import LegalContactInformation from "./LegalContactInformation";
import LegalSection from "./LegalSection";

export default function LegalContent({ documentData = LEGAL_DOCUMENTS.privacy }) {
  const { idPrefix, metadata, sections, contact } = documentData;
  const contactMatchedNumber = contact.heading?.match(/^(\d+)\./)?.[1];
  const contactNumber = contactMatchedNumber
    ? Number(contactMatchedNumber)
    : sections.length + 1;

  const navItems = useMemo(() => {
    const items = sections.map((section, index) => {
      const matchedNum = section.title.match(/^(\d+)\./)?.[1];
      const id = matchedNum
        ? `${idPrefix}-section-${matchedNum}`
        : `${idPrefix}-section-intro`;
      const badge = matchedNum
        ? String(matchedNum).padStart(2, "0")
        : section.badge ?? String(index + 1).padStart(2, "0");
      return {
        id,
        badge,
        label: section.title.replace(/^\d+\.\s*/, ""),
      };
    });

    items.push({
      id: `${idPrefix}-contact`,
      badge: String(contactNumber).padStart(2, "0"),
      label: "Contact",
    });

    return items;
  }, [sections, idPrefix, contactNumber]);

  const [activeId, setActiveId] = useState(navItems[0]?.id ?? "");
  const navListRef = useRef(null);
  const currentActiveId = navItems.some((item) => item.id === activeId)
    ? activeId
    : (navItems[0]?.id ?? "");

  useEffect(() => {
    const elements = navItems
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navItems]);

  useEffect(() => {
    if (!activeId || !navListRef.current) return;
    const activeLink = navListRef.current.querySelector(
      `a[href="#${CSS.escape(activeId)}"]`
    );
    activeLink?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  return (
    <section className="relative bg-[#0e0e0e] px-margin-mobile py-14 sm:py-20 font-body-md text-on-surface md:px-margin-desktop md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/[0.08]"
      />
      <div className="mx-auto max-w-container-max">
        <div className="mb-12 grid items-end gap-5 border-b border-white/[0.08] pb-7 md:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-primary/80">
              {metadata.sectionTag}
            </p>
            <p className="max-w-xl text-sm leading-6 text-secondary/65 md:text-[15px]">
              {metadata.subtitle}
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-secondary/45">
            {metadata.effectiveDate}
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-14">
          <div className="min-w-0">
            {sections.map((section, index) => (
              <LegalSection
                key={section.title}
                section={section}
                sectionNumber={index + 1}
                idPrefix={idPrefix}
                isLast={index === sections.length - 1}
              />
            ))}
            <LegalContactInformation
              contact={contact}
              sectionNumber={contactNumber}
              idPrefix={idPrefix}
            />
          </div>

          <aside
            className="hidden self-start lg:sticky lg:top-24 lg:block"
            aria-label={metadata.navAriaLabel}
          >
            <nav className="flex max-h-[calc(100vh-7.5rem)] flex-col border-l border-white/[0.08] py-1 pl-5">
              <p className="mb-4 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary/45">
                On this page
              </p>
              <ol
                ref={navListRef}
                className="space-y-2 overflow-y-auto pr-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]"
              >
                {navItems.map((item) => {
                  const isActive = currentActiveId === item.id;
                  return (
                    <li key={item.id}>
                      <Link
                        href={`#${item.id}`}
                        aria-current={isActive ? "location" : undefined}
                        className={`group flex items-baseline gap-2.5 py-0.5 text-[12.5px] leading-4 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                          isActive
                            ? "font-medium text-on-surface"
                            : "text-secondary/55 hover:text-on-surface"
                        }`}
                      >
                        <span
                          className={`shrink-0 font-mono text-[9px] transition-colors duration-200 ${
                            isActive ? "text-primary" : "text-primary/55"
                          }`}
                        >
                          {item.badge}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/[0.08] pt-6 text-[11px] text-secondary/40 sm:flex-row sm:items-center sm:justify-between">
          <span>{metadata.footerLabel}</span>
          <span>© 2026 Codox</span>
        </div>
      </div>
    </section>
  );
}
