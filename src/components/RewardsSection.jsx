import React from 'react';
import { Award, Droplets, Flame, Lock, PartyPopper, Sparkles, Star, Trophy } from 'lucide-react';
import Button from './Button';

const BADGE_ICONS = {
  flame: Flame,
  droplets: Droplets,
  star: Star,
  trophy: Trophy,
};

const TONE_STYLES = {
  amber: {
    iconWrap: 'bg-amber-100 text-amber-700 border-amber-200',
    pill: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  sky: {
    iconWrap: 'bg-sky-100 text-sky-700 border-sky-200',
    pill: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  emerald: {
    iconWrap: 'bg-[#D8F3DC] text-[#1B4332] border-[#CBE5D1]',
    pill: 'bg-[#EDF8F0] text-[#1B4332] border-[#CBE5D1]',
  },
  gold: {
    iconWrap: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    pill: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  },
};

function formatEarnedDate(isoString) {
  if (!isoString) return 'Unlocked';
  try {
    return `Unlocked ${new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })}`;
  } catch {
    return 'Unlocked';
  }
}

/**
 * My Rewards section displaying earned achievement badges, dynamic progress toward locked badges,
 * wellness points, and replay celebration trigger when 7 days are complete.
 */
export default function RewardsSection({ badges, metrics, onReplayCelebration }) {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section
      id="my-rewards"
      aria-labelledby="my-rewards-heading"
      className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3EDE2] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE5D1] bg-[#EDF8F0] px-3 py-1 text-xs font-semibold text-[#2D6A4F]">
            <Award className="h-3.5 w-3.5" />
            My Rewards &amp; Badges
          </span>
          <h2
            id="my-rewards-heading"
            className="mt-2 font-display text-2xl font-semibold text-[#1B4332] sm:text-3xl"
          >
            My Rewards
          </h2>
          <p className="mt-1 text-sm text-[#4C6156]">
            Earn wellness points and unlock badges dynamically as you complete daily healthy diet tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-[#E6DEC8] bg-[#FAF7F2] px-4 py-2.5 text-center">
            <p className="text-[11px] font-medium text-[#5C7065]">Wellness Points</p>
            <p className="font-display text-xl font-bold text-[#1B4332]">{metrics.points}</p>
          </div>
          <div className="rounded-2xl border border-[#CBE5D1] bg-[#EDF8F0] px-4 py-2.5 text-center">
            <p className="text-[11px] font-medium text-[#2D6A4F]">Badges Earned</p>
            <p className="font-display text-xl font-bold text-[#1B4332]">
              {unlockedCount} / {badges.length}
            </p>
          </div>
          {metrics.isWeekComplete && onReplayCelebration && (
            <Button size="sm" onClick={onReplayCelebration}>
              <PartyPopper className="h-4 w-4" />
              Replay Celebration
            </Button>
          )}
        </div>
      </div>

      {/* Achievement Badge Cards */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {badges.map((badge) => {
          const Icon = BADGE_ICONS[badge.iconKey] || Award;
          const tone = TONE_STYLES[badge.tone] || TONE_STYLES.emerald;

          return (
            <div
              key={badge.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
                badge.unlocked
                  ? 'border-[#2D6A4F] bg-gradient-to-b from-[#EDF8F0]/80 to-white shadow-md shadow-[#1B4332]/10'
                  : 'border-[#E6DEC8] bg-[#FAF7F2]/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                      badge.unlocked
                        ? tone.iconWrap
                        : 'border-[#E6DEC8] bg-white text-[#8A9A91]'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>

                  {badge.unlocked ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tone.pill}`}
                    >
                      <Sparkles className="h-3 w-3" />
                      Earned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E6DEC8] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#64786D]">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-base font-semibold text-[#1B4332]">
                  {badge.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4C6156]">{badge.description}</p>
              </div>

              <div className="mt-4 border-t border-[#E6DEC8]/80 pt-3">
                {badge.unlocked ? (
                  <p className="text-xs font-semibold text-[#2D6A4F]">
                    {formatEarnedDate(badge.earnedAt)}
                  </p>
                ) : (
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-[#5C7065]">
                      <span>{badge.progressLabel}</span>
                      <span>{badge.progressPercent}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6DEC8]">
                      <div
                        className="h-full rounded-full bg-[#40916C] transition-all duration-300"
                        style={{ width: `${badge.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
