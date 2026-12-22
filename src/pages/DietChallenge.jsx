import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  Flame,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import ChallengeTaskCard from '../components/ChallengeTaskCard';
import RewardsSection from '../components/RewardsSection';
import { DailyCongratsModal, WeeklyCelebrationModal } from '../components/CelebrationModals';
import { useAuth } from '../context/AuthContext';
import { CHALLENGE_DAYS } from '../data/challengeData';
import {
  computeChallengeMetrics,
  DEFAULT_CHALLENGE_STATE,
  evaluateBadges,
  loadChallengeState,
  saveChallengeState,
} from '../utils/challenge';

/**
 * Interactive 7-Day Healthy Diet Challenge & Rewards page.
 * All daily/weekly percentages, streaks, and badge unlocks are calculated dynamically
 * from actual completed tasks stored in localStorage per user.
 */
export default function DietChallenge() {
  const { user, isAuthenticated } = useAuth();
  const userEmail = user?.email ?? null;

  const [challengeState, setChallengeState] = useState(() => loadChallengeState(userEmail));
  const [dailyModalInfo, setDailyModalInfo] = useState(null);
  const [newlyUnlockedForModal, setNewlyUnlockedForModal] = useState([]);
  const [showWeeklyCelebration, setShowWeeklyCelebration] = useState(false);

  const rewardsRef = useRef(null);

  // Reload user-specific progress whenever authentication state changes
  useEffect(() => {
    setChallengeState(loadChallengeState(userEmail));
    setDailyModalInfo(null);
    setShowWeeklyCelebration(false);
  }, [userEmail]);

  // Persist progress & earned badges to localStorage
  useEffect(() => {
    saveChallengeState(userEmail, challengeState);
  }, [userEmail, challengeState]);

  const metrics = useMemo(
    () => computeChallengeMetrics(challengeState.completedTasks),
    [challengeState.completedTasks]
  );

  const badges = useMemo(
    () => evaluateBadges(metrics, challengeState.badgeEarnedAt),
    [metrics, challengeState.badgeEarnedAt]
  );

  const activeDay = challengeState.selectedDay || 1;
  const activeDayData = CHALLENGE_DAYS.find((d) => d.day === activeDay) || CHALLENGE_DAYS[0];
  const activeDayMetrics = metrics.perDay.find((d) => d.day === activeDay) || metrics.perDay[0];

  const handleSelectDay = (dayNumber) => {
    setChallengeState((prev) => ({ ...prev, selectedDay: dayNumber }));
  };

  const handleToggleTask = (taskId) => {
    const wasCompleted = Boolean(challengeState.completedTasks[taskId]);
    const nextCompletedTasks = { ...challengeState.completedTasks };
    if (wasCompleted) {
      delete nextCompletedTasks[taskId];
    } else {
      nextCompletedTasks[taskId] = true;
    }

    const nextMetrics = computeChallengeMetrics(nextCompletedTasks);
    const nextBadges = evaluateBadges(nextMetrics, challengeState.badgeEarnedAt);

    // Record earn timestamps for newly unlocked badges
    const nowIso = new Date().toISOString();
    const nextBadgeEarnedAt = { ...challengeState.badgeEarnedAt };
    const freshlyUnlocked = [];

    for (const badge of nextBadges) {
      if (badge.unlocked && !nextBadgeEarnedAt[badge.id]) {
        nextBadgeEarnedAt[badge.id] = nowIso;
        freshlyUnlocked.push(badge);
      }
    }

    // Check if the toggled day just became 100% completed
    const dayJustCompleted = nextMetrics.perDay.find(
      (d) =>
        d.day === activeDay &&
        d.isDayComplete &&
        !metrics.perDay.find((prevD) => prevD.day === d.day)?.isDayComplete
    );

    const weekJustCompleted = nextMetrics.isWeekComplete && !metrics.isWeekComplete;

    setChallengeState((prev) => ({
      ...prev,
      completedTasks: nextCompletedTasks,
      badgeEarnedAt: nextBadgeEarnedAt,
      celebratedDays: dayJustCompleted
        ? { ...prev.celebratedDays, [activeDay]: true }
        : prev.celebratedDays,
      celebratedWeek: weekJustCompleted ? true : prev.celebratedWeek,
    }));

    if (!wasCompleted) {
      if (weekJustCompleted) {
        setDailyModalInfo(null);
        setShowWeeklyCelebration(true);
      } else if (dayJustCompleted) {
        setNewlyUnlockedForModal(freshlyUnlocked);
        setDailyModalInfo(activeDayData);
      }
    }
  };

  const handleResetChallenge = () => {
    setChallengeState({
      ...DEFAULT_CHALLENGE_STATE,
      completedTasks: {},
      badgeEarnedAt: {},
      celebratedDays: {},
      celebratedWeek: false,
      selectedDay: 1,
    });
    setDailyModalInfo(null);
    setShowWeeklyCelebration(false);
  };

  const scrollToRewards = () => {
    setShowWeeklyCelebration(false);
    rewardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const unlockedBadges = badges.filter((b) => b.unlocked);

  return (
    <div>
      <PageHeader
        eyebrow="7-Day Nutrition & Habits"
        title="Weekly Diet Challenge"
        description="Follow your 7-day healthy diet plan across Breakfast, Lunch, Healthy Snacks, Dinner, and Water Intake. Complete daily goals to unlock badges and celebrate milestones."
        rightSlot={
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" size="sm" onClick={scrollToRewards}>
              <Award className="h-4 w-4 text-[#2D6A4F]" />
              My Rewards ({unlockedBadges.length}/{badges.length})
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetChallenge}>
              <RotateCcw className="h-4 w-4" />
              Reset Week
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Weekly Progress Banner & Summary Metrics */}
        <section
          aria-label="Weekly Challenge Progress"
          className="grid gap-6 lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between rounded-3xl border border-[#E6DEC8] bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] p-6 text-white shadow-md shadow-[#1B4332]/15 lg:col-span-7 sm:p-7">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#D8F3DC]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {isAuthenticated ? `${user.fullName}'s Live Progress` : 'Guest Progress (Saved Locally)'}
                  </span>
                  <h2 className="mt-3 font-display text-3xl font-semibold">
                    {metrics.weeklyPercentage}% Weekly Completion
                  </h2>
                </div>

                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-amber-300">
                  <Trophy className="h-6 w-6" />
                </span>
              </div>

              {/* Weekly Progress Bar */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs text-[#D8F3DC]">
                  <span>
                    {metrics.completedCount} of {metrics.totalTasks} weekly tasks completed
                  </span>
                  <span className="font-semibold text-white">
                    {metrics.completedDaysCount} / 7 full days
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={metrics.weeklyPercentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Weekly diet challenge progress"
                  className="h-3 w-full overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full rounded-full bg-[#95D5B2] transition-all duration-500"
                    style={{ width: `${metrics.weeklyPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-[#D8F3DC]">
              <div className="flex flex-wrap gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-amber-300" />
                  Best Streak: <strong className="text-white">{metrics.maxConsecutiveStreak} days</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-[#95D5B2]" />
                  Points: <strong className="text-white">{metrics.points}</strong>
                </span>
              </div>

              {metrics.isWeekComplete && (
                <button
                  type="button"
                  onClick={() => setShowWeeklyCelebration(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-3 py-1.5 text-xs font-bold text-[#1B4332] transition hover:bg-amber-200 cursor-pointer"
                >
                  <PartyPopper className="h-3.5 w-3.5" />
                  Celebrate 7-Day Victory!
                </button>
              )}
            </div>
          </div>

          {/* 7-Day Overview Grid */}
          <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#2D6A4F]" />
                <h2 className="font-display text-lg font-semibold text-[#1B4332]">
                  7-Day Roadmap
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#5C7065]">Select a day</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
              {metrics.perDay.map((dayStatus) => {
                const isSelected = dayStatus.day === activeDay;
                return (
                  <button
                    key={dayStatus.day}
                    type="button"
                    onClick={() => handleSelectDay(dayStatus.day)}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-xs'
                        : dayStatus.isDayComplete
                          ? 'border-[#CBE5D1] bg-[#EDF8F0] text-[#1B4332] hover:border-[#2D6A4F]'
                          : 'border-[#E6DEC8] bg-[#FAF7F2] text-[#1B4332] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">Day {dayStatus.day}</p>
                      <p
                        className={`text-[11px] ${
                          isSelected ? 'text-[#D8F3DC]' : 'text-[#5C7065]'
                        }`}
                      >
                        {dayStatus.completedCount}/{dayStatus.totalCount} tasks
                      </p>
                    </div>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                        dayStatus.isDayComplete
                          ? isSelected
                            ? 'bg-[#52B788] text-white'
                            : 'bg-[#2D6A4F] text-white'
                          : isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-white text-[#5C7065]'
                      }`}
                    >
                      {dayStatus.isDayComplete ? <Check className="h-3.5 w-3.5" /> : `${dayStatus.percentage}%`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Day Header & Daily Progress Bar */}
        <section aria-labelledby="active-day-heading" className="space-y-6">
          <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-xs">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#EDF8F0] px-3 py-1 text-xs font-bold text-[#1B4332]">
                    Day {activeDayData.day} of 7
                  </span>
                  {activeDayMetrics.isDayComplete && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2D6A4F] px-3 py-1 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Daily Goal Achieved
                    </span>
                  )}
                </div>
                <h2
                  id="active-day-heading"
                  className="mt-2 font-display text-2xl font-semibold text-[#1B4332]"
                >
                  {activeDayData.title}
                </h2>
                <p className="mt-1 text-sm text-[#4C6156]">{activeDayData.focus}</p>
              </div>

              <div className="w-full sm:w-64">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#1B4332]">
                  <span>Day {activeDayData.day} Progress</span>
                  <span>
                    {activeDayMetrics.completedCount}/{activeDayMetrics.totalCount} ({activeDayMetrics.percentage}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={activeDayMetrics.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Day ${activeDayData.day} progress`}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EDE2]"
                >
                  <div
                    className="h-full rounded-full bg-[#2D6A4F] transition-all duration-500"
                    style={{ width: `${activeDayMetrics.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Daily Diet Tasks Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeDayData.tasks.map((task) => (
              <ChallengeTaskCard
                key={task.id}
                task={task}
                completed={Boolean(challengeState.completedTasks[task.id])}
                onToggle={handleToggleTask}
              />
            ))}
          </div>
        </section>

        {/* My Rewards Section */}
        <div ref={rewardsRef}>
          <RewardsSection
            badges={badges}
            metrics={metrics}
            onReplayCelebration={() => setShowWeeklyCelebration(true)}
          />
        </div>
      </div>

      {/* Daily Goal Congratulations Popup */}
      <DailyCongratsModal
        dayInfo={dailyModalInfo}
        newlyUnlockedBadges={newlyUnlockedForModal}
        onClose={() => setDailyModalInfo(null)}
        onNextDay={() => {
          if (dailyModalInfo && dailyModalInfo.day < 7) {
            handleSelectDay(dailyModalInfo.day + 1);
          }
          setDailyModalInfo(null);
        }}
      />

      {/* 7-Day Grand Celebration Screen with Confetti */}
      <WeeklyCelebrationModal
        open={showWeeklyCelebration}
        metrics={metrics}
        unlockedBadges={unlockedBadges}
        onClose={() => setShowWeeklyCelebration(false)}
        onViewRewards={scrollToRewards}
      />
    </div>
  );
}
