export const DEFAULT_TRACKER_DATA = {
  waterMl: 1500,
  waterGoalMl: 2500,
  sleepHours: 7.5,
  sleepGoalHours: 8,
  steps: 6800,
  stepsGoal: 10000,
  startWeightKg: 72,
  currentWeightKg: 68.5,
  targetWeightKg: 65,
  heightCm: 170,
};

/**
 * Builds the localStorage key scoped to the active user (or guest).
 */
export function getTrackerStorageKey(userEmail) {
  return userEmail
    ? `healthify_tracker_${userEmail.toLowerCase()}`
    : 'healthify_tracker_guest';
}

/**
 * Loads saved health tracker state from localStorage with safe defaults.
 */
export function loadTrackerData(userEmail) {
  try {
    const raw = localStorage.getItem(getTrackerStorageKey(userEmail));
    if (!raw) return DEFAULT_TRACKER_DATA;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_TRACKER_DATA, ...parsed };
  } catch {
    return DEFAULT_TRACKER_DATA;
  }
}

/**
 * Persists health tracker state to localStorage.
 */
export function saveTrackerData(userEmail, data) {
  try {
    localStorage.setItem(getTrackerStorageKey(userEmail), JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Computes weight goal progress (0-100) from start, current, and target weights.
 */
export function calculateWeightProgress(startKg, currentKg, targetKg) {
  if (!startKg || !currentKg || !targetKg) return 0;
  if (Math.abs(currentKg - targetKg) < 0.05) return 100;

  const totalDelta = Math.abs(startKg - targetKg);
  if (totalDelta === 0) return 100;

  // Determine direction toward target
  const movingDown = targetKg < startKg;
  const achieved = movingDown ? startKg - currentKg : currentKg - startKg;
  const pct = (achieved / totalDelta) * 100;
  return Math.max(0, Math.min(100, pct));
}

/**
 * Calculates BMI value, category label, and normalized scale percentage (15..40 BMI range).
 */
export function calculateBmi(heightCm, weightKg) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || h <= 0 || !w || w <= 0) {
    return { bmi: null, label: 'Enter height & weight', scalePercent: 0, tone: 'neutral' };
  }

  const heightM = h / 100;
  const bmi = w / (heightM * heightM);

  let label = 'Healthy Weight';
  let tone = 'good';
  if (bmi < 18.5) {
    label = 'Underweight';
    tone = 'info';
  } else if (bmi >= 25 && bmi < 30) {
    label = 'Overweight';
    tone = 'warn';
  } else if (bmi >= 30) {
    label = 'Obese';
    tone = 'alert';
  }

  const scalePercent = Math.max(0, Math.min(100, ((bmi - 15) / 25) * 100));
  return { bmi: Number(bmi.toFixed(1)), label, scalePercent, tone };
}
