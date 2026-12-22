import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BrandMark } from './BrandLogo';

const HIGHLIGHTS = [
  'Daily hydration, sleep, and step goal tracking',
  'Personalized nutrition plans with macro balance',
  'Verified doctors for video or in-clinic visits',
];

/**
 * Reusable centered split layout for Login and Register pages.
 */
export default function AuthLayout({ title, subtitle, badge, children, footer }) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E6DEC8] bg-white shadow-lg shadow-[#1B4332]/5 md:grid-cols-5">
        {/* Left botanical & beige panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#1B4332] via-[#23533D] to-[#2D6A4F] p-8 text-white md:col-span-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#D8F3DC]">
              <BrandMark variant="inline" className="h-3.5 w-3.5" />
              {badge}
            </div>
            <h2 className="mt-5 font-display text-2xl font-semibold leading-snug text-white">
              Your calm space for everyday wellness.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D8F3DC]/90">
              Track habits gently, nourish your body with intention, and connect with trusted care whenever you need it.
            </p>
          </div>

          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-[#EDF8F0]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#95D5B2]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10 md:col-span-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#1B4332] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[#5C7065]">{subtitle}</p>
          </div>

          <div className="mt-6">{children}</div>

          {footer && (
            <div className="mt-6 border-t border-[#F3EDE2] pt-5 text-center text-sm text-[#5C7065]">
              {footer}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
