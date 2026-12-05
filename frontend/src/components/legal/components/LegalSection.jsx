import React from "react";

function renderParagraphs(paragraphs, hasItemsAfter, keyPrefix) {
  if (!paragraphs?.length) return null;
  return (
    <div className={hasItemsAfter ? "mb-6 space-y-4" : "space-y-4"}>
      {paragraphs.map((paragraph, index) => (
        <p key={`${keyPrefix}-p-${index}`}>{paragraph}</p>
      ))}
    </div>
  );
}

function renderItems(items, hasTrailingAfter, keyPrefix) {
  if (!items?.length) return null;
  return (
    <ul
      className={`mt-6 space-y-3 border-t border-white/[0.06] pt-5 ${
        hasTrailingAfter ? "mb-6" : ""
      }`}
    >
      {items.map((item, index) => (
        <li
          key={`${keyPrefix}-i-${index}`}
          className="grid grid-cols-[16px_minmax(0,1fr)] gap-3"
        >
          <span className="mt-[13px] h-px w-3 bg-primary/50" />
          <span>
            {item.label && (
              <strong className="font-semibold text-on-surface">
                {item.label}{" "}
              </strong>
            )}
            {item.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function LegalSection({
  section,
  isLast = false,
  sectionNumber,
  idPrefix = "privacy",
}) {
  const matchedNumber = section.title.match(/^(\d+)\./)?.[1];
  const number = matchedNumber ?? sectionNumber;
  const badgeText =
    matchedNumber != null
      ? String(matchedNumber).padStart(2, "0")
      : section.badge ?? String(sectionNumber ?? "00").padStart(2, "0");
  const title = section.title.replace(/^\d+\.\s*/, "");

  return (
    <section
      id={number ? `${idPrefix}-section-${number}` : `${idPrefix}-section-intro`}
      className={`scroll-mt-28 border-t border-white/[0.08] py-10 first:border-t-0 first:pt-0 md:grid md:grid-cols-[180px_minmax(0,1fr)] md:gap-12 md:py-12 ${
        isLast ? "pb-12 md:pb-14" : ""
      }`}
    >
      <div className="mb-6 md:mb-0">
        <span className="mb-4 block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-primary/60">
          {badgeText}
        </span>
        <h2 className="max-w-none md:max-w-[180px] text-[22px] font-semibold leading-[1.15] tracking-tight text-on-surface md:text-[24px]">
          {title}
        </h2>
      </div>
      <div className="max-w-2xl text-[15px] sm:text-base leading-7 text-secondary/75 md:text-[17px] md:leading-8">
        {renderParagraphs(
          section.paragraphs,
          Boolean(section.items?.length),
          section.title
        )}
        {renderItems(
          section.items,
          Boolean(section.trailingParagraphs?.length || section.subsections?.length),
          section.title
        )}
        {renderParagraphs(
          section.trailingParagraphs,
          Boolean(section.subsections?.length),
          `${section.title}-trailing`
        )}
        {section.subsections?.map((sub, subIndex) => (
          <div
            key={`${section.title}-sub-${subIndex}`}
            className="mt-8 first:mt-0 border-t border-white/[0.06] pt-6 first:border-t-0 first:pt-0"
          >
            <h3 className="mb-3 text-[17px] font-semibold leading-snug tracking-tight text-on-surface md:text-[19px]">
              {sub.title}
            </h3>
            {renderParagraphs(
              sub.paragraphs,
              Boolean(sub.items?.length),
              `${section.title}-sub-${subIndex}`
            )}
            {renderItems(
              sub.items,
              Boolean(sub.trailingParagraphs?.length),
              `${section.title}-sub-${subIndex}`
            )}
            {renderParagraphs(
              sub.trailingParagraphs,
              false,
              `${section.title}-sub-${subIndex}-trailing`
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
