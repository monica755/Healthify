import React from 'react';

/**
 * Reusable accessible form input with optional leading icon, trailing action, and error message.
 */
export default function FormInput({
  id,
  label,
  icon: Icon,
  rightElement,
  error,
  className = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#1B4332]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64786D]" />
        )}
        <input
          id={id}
          className={`w-full rounded-xl border bg-[#FAF7F2]/60 py-2.5 text-sm text-[#1B2B22] placeholder-[#8A9A91] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'} ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-[#E6DEC8] focus:border-[#2D6A4F] focus:ring-[#D8F3DC]'
          }`}
          {...props}
        />
        {rightElement && <div className="absolute right-3">{rightElement}</div>}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
