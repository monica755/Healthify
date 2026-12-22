import { BADGE_DEFINITIONS, CHALLENGE_DAYS } from '../data/challengeData.js';

export const DEFAULT_CHALLENGE_STATE = {
  completedTasks: {},
  badgeEarnedAt: {},
  celebratedDays: {},
  celebratedWeek: false,
  selectedDay: 1,
};

export function getChallengeStorageKey(userEmail) {
  return userEmail
    ? `healthify_challenge_${userEmail.toLowerCase()}`
    : 'healthify_challenge_guest';
}

export function loadChallengeState(userEmail) {
  try {
    const raw = localStorage.getItem(getChallengeStorageKey(userEmail));
    if (!raw) {
      return {
        ...DEFAULT_CHALLENGE_STATE,
        completedTasks: {},
        badgeEarnedAt: {},
        celebratedDays: {},
      };
    }
    const parsed = JSON.parse(raw);
    return {
      completedTasks:
        parsed.completedTasks && typeof parsed.completedTasks === 'object'
          ? parsed.completedTasks
          : {},
      badgeEarnedAt:
        parsed.badgeEarnedAt && typeof parsed.badgeEarnedAt === 'object'
          ? parsed.badgeEarnedAt
          : {},
      celebratedDays:
        parsed.celebratedDays && typeof parsed.celebratedDays === 'object'
          ? parsed.celebratedDays
          : {},
      celebratedWeek: Boolean(parsed.celebratedWeek),
      selectedDay:
        typeof parsed.selectedDay === 'number' && parsed.selectedDay >= 1 && parsed.selectedDay <= 7
          ? parsed.selectedDay
          : 1,
    };
  } catch {
    return {
      ...DEFAULT_CHALLENGE_STATE,
      completedTasks: {},
      badgeEarnedAt: {},
      celebratedDays: {},
    };
  }
}

export function saveChallengeState(userEmail, state) {
  try {
    localStorage.setItem(getChallengeStorageKey(userEmail), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Dynamically computes all weekly, daily, streak, hydration, and points metrics
 * directly from completedTasks (never static dummy progress).
 */
export function computeChallengeMetrics(completedTasks = {}) {
  let totalTasks = 0;
  let completedCount = 0;
  let completedDaysCount = 0;
  let waterDaysCompleted = 0;
  let runningStreak = 0;
  let maxConsecutiveStreak = 0;

  const perDay = CHALLENGE_DAYS.map((dayObj) => {
    const dayTotal = dayObj.tasks.length;
    totalTasks += dayTotal;

    let dayCompleted = 0;
    for (const task of dayObj.tasks) {
      if (completedTasks[task.id]) {
        dayCompleted += 1;
        completedCount += 1;
        if (task.category === 'Water Intake') {
          waterDaysCompleted += 1;
        }
      }
    }

    const isDayComplete = dayCompleted === dayTotal && dayTotal > 0;
    if (isDayComplete) {
      completedDaysCount += 1;
      runningStreak += 1;
      maxConsecutiveStreak = Math.max(maxConsecutiveStreak, runningStreak);
    } else {
      runningStreak = 0;
    }

    return {
      day: dayObj.day,
      title: dayObj.title,
      completedCount: dayCompleted,
      totalCount: dayTotal,
      percentage: dayTotal > 0 ? Math.round((dayCompleted / dayTotal) * 100) : 0,
      isDayComplete,
    };
  });

  const weeklyPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
  const points = completedCount * 20 + completedDaysCount * 50;
  const isWeekComplete = completedDaysCount === CHALLENGE_DAYS.length;

  return {
    totalTasks,
    completedCount,
    weeklyPercentage,
    perDay,
    completedDaysCount,
    maxConsecutiveStreak,
    waterDaysCompleted,
    points,
    isWeekComplete,
  };
}

/**
 * Evaluates achievement badge unlock statuses and real-time progress toward each badge.
 */
export function evaluateBadges(metrics, badgeEarnedAt = {}) {
  return BADGE_DEFINITIONS.map((badge) => {
    let unlocked = false;
    let current = 0;
    let target = 1;
    let progressLabel = '';

    if (badge.id === 'streak_3') {
      current = Math.min(3, metrics.maxConsecutiveStreak);
      target = 3;
      unlocked = metrics.maxConsecutiveStreak >= 3;
      progressLabel = `${current} / 3 consecutive days`;
    } else if (badge.id === 'water_hero') {
      current = Math.min(5, metrics.waterDaysCompleted);
      target = 5;
      unlocked = metrics.waterDaysCompleted >= 5;
      progressLabel = `${current} / 5 water days`;
    } else if (badge.id === 'lifestyle_star') {
      const targetTasks = 27;
      current = Math.min(targetTasks, metrics.completedCount);
      target = targetTasks;
      unlocked = metrics.weeklyPercentage >= 75;
      progressLabel = `${metrics.weeklyPercentage}% / 75% weekly goal`;
    } else if (badge.id === 'champion_7') {
      current = metrics.completedDaysCount;
      target = 7;
      unlocked = metrics.isWeekComplete;
      progressLabel = `${current} / 7 full days`;
    }

    const progressPercent = Math.min(100, Math.round((current / target) * 100));

    return {
      ...badge,
      unlocked,
      earnedAt: unlocked ? badgeEarnedAt[badge.id] || null : null,
      progressPercent,
      progressLabel,
    };
  });
}
