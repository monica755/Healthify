import React from 'react';

/**
 * Reusable interactive tracker card with metric display, goal progress bar, and control slot.
 */
export default function TrackerCard({
  icon: Icon,
  title,
  subtitle,
  value,
  unit,
  targetText,
  progress = 0,
  statusLabel,
  children,
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <article className="flex flex-col justify-between rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-xs transition-all duration-200 hover:border-[#CBE5D1] hover:shadow-md hover:shadow-[#1B4332]/6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {Icon && (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EDF8F0] text-[#1B4332]">
                <Icon className="h-5 w-5" />
              </span>
            )}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1B4332]">{title}</h2>
              {subtitle && <p className="text-xs text-[#5C7065]">{subtitle}</p>}
            </div>
          </div>

          {statusLabel && (
            <span className="rounded-full bg-[#F3EDE2] px-2.5 py-1 text-xs font-semibold text-[#2D6A4F]">
              {statusLabel}
            </span>
          )}
        </div>

        <div className="mt-5 flex items-baseline gap-1.5">
          <span className="text-3xl font-bold tracking-tight text-[#1B4332]">{value}</span>
          {unit && <span className="text-sm font-medium text-[#5C7065]">{unit}</span>}
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-[#5C7065]">
            <span>{targetText}</span>
            <span className="font-semibold text-[#1B4332]">{clamped}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${title} progress`}
            className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EDE2]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2D6A4F] to-[#52B788] transition-all duration-500"
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>
      </div>

      {children && <div className="mt-5 border-t border-[#F3EDE2] pt-4">{children}</div>}
    </article>
  );
}
