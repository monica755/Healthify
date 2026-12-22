import React, { useState } from 'react';
import { Check, Flame, Minus, Plus, Utensils } from 'lucide-react';
import Button from './Button';

/**
 * Balanced, uniform food card with fixed 16:10 image framing, loading shimmer,
 * macro summary, and interactive serving controls.
 */
export default function FoodCard({
  food,
  quantity = 0,
  isEaten = false,
  onIncrement,
  onDecrement,
  onToggleEaten,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const isSelected = quantity > 0;

  return (
    <article
      className={`group flex h-full flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-200 ${
        isSelected
          ? 'border-[#2D6A4F] bg-[#EDF8F0]/55 shadow-md shadow-[#1B4332]/10'
          : 'border-[#E6DEC8] bg-white shadow-xs hover:-translate-y-0.5 hover:border-[#CBE5D1] hover:shadow-md hover:shadow-[#1B4332]/8'
      }`}
    >
      <div>
        {/* Fixed-ratio 16:10 Food Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3EDE2]">
          {!imgLoaded && !imgFailed && food.image && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#F3EDE2] via-[#FAF7F2] to-[#F3EDE2]" />
          )}

          {imgFailed || !food.image ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EDF8F0] to-[#F3EDE2] text-[#2D6A4F]">
              <Utensils className="h-9 w-9 opacity-75" />
              <span className="mt-2 text-xs font-semibold text-[#1B4332]">{food.mealType}</span>
            </div>
          ) : (
            <img
              src={food.image}
              alt={food.name}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/30 to-transparent" />

          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#1B4332] shadow-xs backdrop-blur-xs">
            {food.mealType}
          </span>

          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#1B4332]/92 px-2.5 py-1 text-xs font-semibold text-white shadow-xs backdrop-blur-xs">
            <Flame className="h-3.5 w-3.5 text-[#95D5B2]" />
            {food.calories} kcal
          </span>

          {isSelected && onToggleEaten && (
            <button
              type="button"
              onClick={() => onToggleEaten(food.id)}
              className={`absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs transition cursor-pointer ${
                isEaten
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-white/95 text-[#1B4332] hover:bg-[#EDF8F0]'
              }`}
            >
              <Check className="h-3 w-3" />
              {isEaten ? 'Eaten' : 'Mark Eaten'}
            </button>
          )}
        </div>

        {/* Food Info */}
        <div className="p-5 pb-3">
          <h3 className="line-clamp-1 font-display text-lg font-semibold leading-snug text-[#1B4332]">
            {food.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-relaxed text-[#4C6156]">
            {food.description}
          </p>

          <div className="mt-3.5 grid grid-cols-3 gap-1.5 text-center text-[11px] font-medium text-[#4C6156]">
            <div className="rounded-lg border border-[#E6DEC8] bg-[#FAF7F2] py-1">
              <span className="text-[#64786D]">P </span>
              <strong className="text-[#1B4332]">{food.protein}g</strong>
            </div>
            <div className="rounded-lg border border-[#E6DEC8] bg-[#FAF7F2] py-1">
              <span className="text-[#64786D]">C </span>
              <strong className="text-[#1B4332]">{food.carbs}g</strong>
            </div>
            <div className="rounded-lg border border-[#E6DEC8] bg-[#FAF7F2] py-1">
              <span className="text-[#64786D]">F </span>
              <strong className="text-[#1B4332]">{food.fat}g</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Selection Controls */}
      <div className="px-5 pb-5 pt-2">
        {isSelected ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#CBE5D1] bg-white px-3 py-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
              <Check className="h-4 w-4 text-[#2D6A4F]" />
              {food.calories * quantity} kcal
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onDecrement(food.id)}
                aria-label={`Remove one serving of ${food.name}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6DEC8] bg-[#FAF7F2] text-[#1B4332] hover:bg-[#F3EDE2] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-5 text-center text-xs font-bold text-[#1B4332]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onIncrement(food.id)}
                aria-label={`Add one serving of ${food.name}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B4332] text-white hover:bg-[#2D6A4F] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onIncrement(food.id)}
          >
            <Plus className="h-4 w-4" />
            Select Food
          </Button>
        )}
      </div>
    </article>
  );
}
