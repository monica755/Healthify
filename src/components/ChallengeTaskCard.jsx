import React, { useState } from 'react';
import { Check, CheckCircle2, Droplets, Flame, Utensils } from 'lucide-react';

/**
 * Reusable diet challenge task card for Breakfast, Lunch, Healthy Snacks, Dinner, and Water Intake.
 */
export default function ChallengeTaskCard({ task, completed, onToggle }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const isWater = task.category === 'Water Intake';

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-200 ${
        completed
          ? 'border-[#2D6A4F] bg-[#EDF8F0]/70 shadow-md shadow-[#1B4332]/10'
          : 'border-[#E6DEC8] bg-white shadow-xs hover:-translate-y-0.5 hover:border-[#CBE5D1] hover:shadow-md hover:shadow-[#1B4332]/8'
      }`}
    >
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3EDE2]">
          {!imgLoaded && !imgFailed && task.image && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#F3EDE2] via-[#FAF7F2] to-[#F3EDE2]" />
          )}

          {imgFailed || !task.image ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EDF8F0] to-[#F3EDE2] text-[#2D6A4F]">
              {isWater ? (
                <Droplets className="h-9 w-9 opacity-75" />
              ) : (
                <Utensils className="h-9 w-9 opacity-75" />
              )}
              <span className="mt-2 text-xs font-semibold text-[#1B4332]">{task.category}</span>
            </div>
          ) : (
            <img
              src={task.image}
              alt={task.title}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              } ${completed ? 'brightness-95' : ''}`}
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/35 to-transparent" />

          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#1B4332] shadow-xs backdrop-blur-xs">
            {task.category}
          </span>

          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#1B4332]/92 px-2.5 py-1 text-xs font-semibold text-white shadow-xs backdrop-blur-xs">
            {isWater ? (
              <Droplets className="h-3.5 w-3.5 text-[#95D5B2]" />
            ) : (
              <Flame className="h-3.5 w-3.5 text-[#95D5B2]" />
            )}
            {task.target}
          </span>

          {completed && (
            <span className="animate-healthify-pop absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[#2D6A4F] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Done
            </span>
          )}
        </div>

        <div className="p-5 pb-3">
          <h3
            className={`font-display text-lg font-semibold leading-snug transition-colors ${
              completed ? 'text-[#2D6A4F]' : 'text-[#1B4332]'
            }`}
          >
            {task.title}
          </h3>
          <p className="mt-1.5 min-h-9 text-xs leading-relaxed text-[#4C6156]">{task.detail}</p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-pressed={completed}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
            completed
              ? 'bg-[#1B4332] text-white shadow-sm shadow-[#1B4332]/20 hover:bg-[#23533D]'
              : 'border border-[#D5C9AD] bg-[#FAF7F2] text-[#1B4332] hover:border-[#2D6A4F] hover:bg-[#EDF8F0]'
          }`}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${
              completed
                ? 'border-[#95D5B2] bg-[#40916C] text-white'
                : 'border-[#8A9A91] bg-white text-transparent'
            }`}
          >
            <Check className="h-2.5 w-2.5" />
          </span>
          {completed ? 'Completed' : 'Mark as Completed'}
        </button>
      </div>
    </article>
  );
}
