import React, { useMemo } from 'react';
import { Award, CheckCircle2, PartyPopper, Sparkles, Trophy, X } from 'lucide-react';
import Button from './Button';

const CONFETTI_COLORS = [
  '#1B4332',
  '#40916C',
  '#52B788',
  '#95D5B2',
  '#F59E0B',
  '#FBBF24',
  '#FB7185',
  '#38BDF8',
];

/**
 * Congratulations popup displayed when a user completes all tasks for a single day.
 */
export function DailyCongratsModal({ dayInfo, newlyUnlockedBadges, onClose, onNextDay }) {
  if (!dayInfo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-congrats-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2B22]/55 p-4 backdrop-blur-xs"
    >
      <div className="animate-healthify-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-[#CBE5D1] bg-white p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close congratulations popup"
          className="absolute top-4 right-4 rounded-xl p-1.5 text-[#5C7065] transition hover:bg-[#F3EDE2] hover:text-[#1B4332] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDF8F0] text-[#2D6A4F] shadow-inner">
          <PartyPopper className="h-8 w-8" />
        </div>

        <div className="mt-4 text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#D8F3DC] px-3 py-1 text-xs font-bold text-[#1B4332]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Day {dayInfo.day} Goal Completed!
          </span>

          <h2
            id="daily-congrats-title"
            className="mt-3 font-display text-2xl font-semibold text-[#1B4332]"
          >
            Congratulations!
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#4C6156]">
            You completed all 5 healthy meals &amp; hydration tasks for{' '}
            <strong className="text-[#1B4332]">
              Day {dayInfo.day}: {dayInfo.title}
            </strong>
            . Keep your momentum shining!
          </p>
        </div>

        {newlyUnlockedBadges.length > 0 && (
          <div className="mt-5 rounded-2xl border border-[#E6DEC8] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold tracking-wider text-[#2D6A4F] uppercase">
              New Badge Unlocked
            </p>
            <div className="mt-2 space-y-2">
              {newlyUnlockedBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2 shadow-2xs"
                >
                  <Award className="h-5 w-5 shrink-0 text-amber-500" />
                  <div>
                    <p className="text-xs font-bold text-[#1B4332]">{badge.name}</p>
                    <p className="text-[11px] text-[#5C7065]">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          {dayInfo.day < 7 && onNextDay && (
            <Button className="flex-1" onClick={onNextDay}>
              Continue to Day {dayInfo.day + 1}
            </Button>
          )}
          <Button
            variant={dayInfo.day < 7 ? 'outline' : 'primary'}
            className="flex-1"
            onClick={onClose}
          >
            Awesome!
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Full-screen 7-Day Challenge Celebration Modal with animated confetti particles.
 */
export function WeeklyCelebrationModal({ open, metrics, unlockedBadges, onClose, onViewRewards }) {
  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 2.13 + (idx % 5) * 3) % 100}%`,
        delay: `${(idx % 12) * 0.25}s`,
        duration: `${2.8 + (idx % 6) * 0.45}s`,
        size: 7 + (idx % 5) * 2,
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
        isCircle: idx % 3 === 0,
      })),
    []
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-celebration-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#1B4332]/85 p-4 backdrop-blur-sm"
    >
      {/* Animated Confetti Layer */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="healthify-confetti-piece absolute top-0 block"
            style={{
              left: piece.left,
              width: `${piece.size}px`,
              height: piece.isCircle ? `${piece.size}px` : `${piece.size * 1.4}px`,
              borderRadius: piece.isCircle ? '9999px' : '2px',
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
            }}
          />
        ))}
      </div>

      {/* Celebration Card */}
      <div className="animate-healthify-pop relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-[#CBE5D1] bg-[#FAF7F2] p-7 text-center shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close celebration screen"
          className="absolute top-4 right-4 rounded-xl p-1.5 text-[#5C7065] transition hover:bg-[#E6DEC8] hover:text-[#1B4332] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="animate-healthify-float mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#40916C] text-amber-300 shadow-lg shadow-[#1B4332]/25">
          <Trophy className="h-10 w-10" />
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#CBE5D1] bg-[#EDF8F0] px-3.5 py-1 text-xs font-bold text-[#1B4332]">
          <Sparkles className="h-3.5 w-3.5 text-[#2D6A4F]" />
          100% Challenge Complete &middot; {metrics.points} Wellness Points
        </span>

        <h2
          id="weekly-celebration-title"
          className="mt-4 font-display text-2xl font-semibold leading-tight text-[#1B4332] sm:text-3xl"
        >
          Amazing! You completed your 7-Day Healthy Diet Challenge!
        </h2>

        <p className="mt-2.5 text-base font-medium text-[#2D6A4F]">
          Your healthy journey deserves a celebration!
        </p>

        {/* Stats Row */}
        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-[#E6DEC8] bg-white p-4">
          <div>
            <p className="text-[11px] font-medium text-[#5C7065]">Days Done</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#1B4332]">
              {metrics.completedDaysCount} / 7
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#5C7065]">Tasks Done</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#1B4332]">
              {metrics.completedCount} / {metrics.totalTasks}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#5C7065]">Badges Earned</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#2D6A4F]">
              {unlockedBadges.length}
            </p>
          </div>
        </div>

        {/* Unlocked Badges Chips */}
        {unlockedBadges.length > 0 && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {unlockedBadges.map((badge) => (
              <span
                key={badge.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE5D1] bg-[#EDF8F0] px-3 py-1 text-xs font-semibold text-[#1B4332]"
              >
                <Award className="h-3.5 w-3.5 text-amber-500" />
                {badge.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" className="flex-1" onClick={onViewRewards}>
            <Award className="h-4 w-4" />
            View My Rewards
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={onClose}>
            Keep Exploring
          </Button>
        </div>
      </div>
    </div>
  );
}
