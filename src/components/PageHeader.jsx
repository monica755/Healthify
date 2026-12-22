import React from 'react';

/**
 * Consistent section header banner for Healthify inner pages.
 */
export default function PageHeader({ eyebrow, title, description, rightSlot }) {
  return (
    <section className="border-b border-[#E6DEC8] bg-gradient-to-b from-[#F3EDE2]/80 to-[#FAF7F2]">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
        <div className="max-w-2xl">
          {eyebrow && (
            <span className="inline-flex items-center rounded-full border border-[#CBE5D1] bg-[#EDF8F0] px-3 py-1 text-xs font-semibold tracking-wide text-[#2D6A4F] uppercase">
              {eyebrow}
            </span>
          )}
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#1B4332] sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-2.5 text-sm leading-relaxed text-[#4C6156] sm:text-base">
              {description}
            </p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}
