import React, { useId } from 'react';

const MARK_SIZES = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
};

/**
 * Custom Healthify vector emblem combining a wellness heart contour and vitality ECG pulse.
 */
export function BrandMark({ size = 'md', variant = 'badge', className = '' }) {
  const uid = useId();
  const bgId = `healthify-bg-${uid}`;
  const pulseId = `healthify-pulse-${uid}`;

  if (variant === 'inline') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className || 'h-4 w-4'}
      >
        <path
          d="M12 20.4C12 20.4 3.5 15.2 3.5 9.1C3.5 6.3 5.7 4 8.5 4C10.1 4 11.4 4.8 12 6C12.6 4.8 13.9 4 15.5 4C18.3 4 20.5 6.3 20.5 9.1C20.5 15.2 12 20.4 12 20.4Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 12.2H8.4L10 8.8L12 15.6L13.9 10.2L15.4 12.2H18.5"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const sizeClass = MARK_SIZES[size] ?? MARK_SIZES.md;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${sizeClass} shrink-0 drop-shadow-xs ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B4332" />
          <stop offset="100%" stopColor="#2D6A4F" />
        </linearGradient>
        <linearGradient id={pulseId} x1="11" y1="20.5" x2="29" y2="20.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#95D5B2" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D8F3DC" />
        </linearGradient>
      </defs>

      <rect width="40" height="40" rx="11" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="#52B788"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path
        d="M20 30.2C20 30.2 9.5 23.8 9.5 16.2C9.5 12.7 12.2 10 15.6 10C17.6 10 19.2 11 20 12.4C20.8 11 22.4 10 24.4 10C27.8 10 30.5 12.7 30.5 16.2C30.5 23.8 20 30.2 20 30.2Z"
        fill="#D8F3DC"
        fillOpacity="0.16"
        stroke="#D8F3DC"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 20.5H15.2L17.3 16L19.8 24.8L22.2 17.8L24.1 20.5H28.5"
        stroke={`url(#${pulseId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Full Healthify brand lockup pairing the custom mark with the wordmark.
 */
export default function BrandLogo({ size = 'md', showTagline = false, className = '' }) {
  const titleSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark
        size={size}
        className="transition-transform duration-200 group-hover:scale-105"
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight text-[#1B4332] ${
            titleSizes[size] ?? titleSizes.md
          }`}
        >
          Healthify
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#40916C] uppercase">
            Wellness
          </span>
        )}
      </span>
    </span>
  );
}
