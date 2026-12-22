import React from 'react';

const VARIANTS = {
  primary:
    'bg-[#1B4332] text-white hover:bg-[#2D6A4F] shadow-sm shadow-[#1B4332]/15 focus-visible:ring-[#2D6A4F]',
  secondary:
    'bg-[#F3EDE2] text-[#1B4332] hover:bg-[#E6DEC8] border border-[#E6DEC8] focus-visible:ring-[#2D6A4F]',
  outline:
    'bg-white text-[#1B4332] border border-[#D5C9AD] hover:border-[#2D6A4F] hover:bg-[#FAF7F2] focus-visible:ring-[#2D6A4F]',
  ghost:
    'bg-transparent text-[#2D6A4F] hover:bg-[#EDF8F0] focus-visible:ring-[#2D6A4F]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

/**
 * Reusable button component with consistent Healthify variants and focus styling.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const variantClasses = VARIANTS[variant] ?? VARIANTS.primary;
  const sizeClasses = SIZES[size] ?? SIZES.md;

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
