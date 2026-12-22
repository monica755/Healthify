import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Droplets,
  Footprints,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Scale,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import TrackerCard from '../components/TrackerCard';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import {
  calculateBmi,
  calculateWeightProgress,
  DEFAULT_TRACKER_DATA,
  loadTrackerData,
  saveTrackerData,
} from '../utils/tracker';

const BMI_BADGE_STYLES = {
  good: 'bg-[#EDF8F0] text-[#1B4332] border-[#CBE5D1]',
  info: 'bg-[#F3EDE2] text-[#2D6A4F] border-[#E6DEC8]',
  warn: 'bg-amber-50 text-amber-800 border-amber-200',
  alert: 'bg-red-50 text-red-700 border-red-200',
  neutral: 'bg-[#F3EDE2] text-[#5C7065] border-[#E6DEC8]',
};

/**
 * Simple single-page Health Tracker featuring 5 attractive cards:
 * Water Intake, Sleep Hours, Daily Steps, Weight Tracking, and BMI Calculator.
 * All metrics persist automatically to localStorage.
 */
export default function HealthTracker() {
  const { user } = useAuth();
  const userEmail = user?.email ?? null;

  const [tracker, setTracker] = useState(() => loadTrackerData(userEmail));
  const [waterInput, setWaterInput] = useState('');
  const [stepsInput, setStepsInput] = useState('');

  // Sync tracker state when the authenticated user changes
  useEffect(() => {
    setTracker(loadTrackerData(userEmail));
  }, [userEmail]);

  // Save every update automatically to localStorage
  useEffect(() => {
    saveTrackerData(userEmail, tracker);
  }, [userEmail, tracker]);

  const updateField = (field, value) => {
    setTracker((prev) => ({ ...prev, [field]: value }));
  };

  const adjustWater = (deltaMl) => {
    setTracker((prev) => ({
      ...prev,
      waterMl: Math.max(0, prev.waterMl + deltaMl),
    }));
  };

  const handleWaterSubmit = (event) => {
    event.preventDefault();
    const amount = parseInt(waterInput, 10);
    if (!Number.isNaN(amount) && amount > 0) {
      adjustWater(amount);
      setWaterInput('');
    }
  };

  const adjustSleep = (deltaHours) => {
    setTracker((prev) => ({
      ...prev,
      sleepHours: Math.max(0, Math.min(24, Number((prev.sleepHours + deltaHours).toFixed(1)))),
    }));
  };

  const adjustSteps = (deltaSteps) => {
    setTracker((prev) => ({
      ...prev,
      steps: Math.max(0, prev.steps + deltaSteps),
    }));
  };

  const handleStepsSubmit = (event) => {
    event.preventDefault();
    const amount = parseInt(stepsInput, 10);
    if (!Number.isNaN(amount) && amount > 0) {
      adjustSteps(amount);
      setStepsInput('');
    }
  };

  const handleReset = () => {
    setTracker(DEFAULT_TRACKER_DATA);
  };

  const safeWeight = Number(tracker.currentWeightKg) || 0;
  const safeTargetWeight = Number(tracker.targetWeightKg) || 0;
  const safeSleep = Number(tracker.sleepHours) || 0;
  const safeSleepGoal = Number(tracker.sleepGoalHours) || 8;

  const waterProgress = (tracker.waterMl / tracker.waterGoalMl) * 100;
  const sleepProgress = (safeSleep / safeSleepGoal) * 100;
  const stepsProgress = (tracker.steps / tracker.stepsGoal) * 100;
  const weightProgress = useMemo(
    () =>
      calculateWeightProgress(
        tracker.startWeightKg,
        safeWeight,
        safeTargetWeight
      ),
    [tracker.startWeightKg, safeWeight, safeTargetWeight]
  );

  const weightRemaining =
    safeWeight > 0 && safeTargetWeight > 0
      ? Number(Math.abs(safeWeight - safeTargetWeight).toFixed(1))
      : null;

  const bmiResult = useMemo(
    () => calculateBmi(tracker.heightCm, safeWeight),
    [tracker.heightCm, safeWeight]
  );

  return (
    <div>
      <PageHeader
        eyebrow={user ? `Welcome back, ${user.fullName}` : 'Daily Wellness'}
        title="Health Tracker"
        description="Track your daily water intake, sleep hours, steps, weight progress, and BMI in one simple view. Changes save automatically."
        rightSlot={
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
            Reset Defaults
          </Button>
        }
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* 1. Water Intake Card */}
          <TrackerCard
            icon={Droplets}
            title="Water Intake"
            subtitle="Daily hydration"
            value={tracker.waterMl.toLocaleString()}
            unit="ml"
            targetText={`Goal: ${tracker.waterGoalMl.toLocaleString()} ml`}
            progress={waterProgress}
            statusLabel={`${Math.round(tracker.waterMl / 250)} glasses`}
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => adjustWater(-250)}
                  aria-label="Subtract 250 ml water"
                >
                  <Minus className="h-3.5 w-3.5" />
                  250 ml
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => adjustWater(250)}
                  aria-label="Add 250 ml water"
                >
                  <Plus className="h-3.5 w-3.5" />
                  250 ml
                </Button>
              </div>

              <form onSubmit={handleWaterSubmit} className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Custom ml (e.g. 500)"
                  aria-label="Custom water amount in ml"
                  value={waterInput}
                  onChange={(e) => setWaterInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1B2B22] placeholder-[#8A9A91] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
                />
                <Button type="submit" variant="secondary" size="sm">
                  Add
                </Button>
              </form>
            </div>
          </TrackerCard>

          {/* 2. Sleep Hours Card */}
          <TrackerCard
            icon={Moon}
            title="Sleep Hours"
            subtitle="Overnight recovery"
            value={safeSleep}
            unit="hrs"
            targetText={`Goal: ${safeSleepGoal} hrs`}
            progress={sleepProgress}
            statusLabel={safeSleep >= safeSleepGoal ? 'Rested' : 'In Progress'}
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => adjustSleep(-0.5)}
                  aria-label="Subtract 0.5 sleep hours"
                >
                  <Minus className="h-3.5 w-3.5" />
                  0.5 hr
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => adjustSleep(0.5)}
                  aria-label="Add 0.5 sleep hours"
                >
                  <Plus className="h-3.5 w-3.5" />
                  0.5 hr
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="sleep-hours" className="mb-1 block text-[11px] font-semibold text-[#5C7065]">
                    Logged (hrs)
                  </label>
                  <input
                    id="sleep-hours"
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={tracker.sleepHours}
                    onChange={(e) =>
                      updateField(
                        'sleepHours',
                        e.target.value === '' ? '' : Math.max(0, Math.min(24, Number(e.target.value)))
                      )
                    }
                    className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#1B2B22] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="sleep-goal" className="mb-1 block text-[11px] font-semibold text-[#5C7065]">
                    Target (hrs)
                  </label>
                  <input
                    id="sleep-goal"
                    type="number"
                    step="0.5"
                    min="1"
                    max="16"
                    value={tracker.sleepGoalHours}
                    onChange={(e) =>
                      updateField(
                        'sleepGoalHours',
                        e.target.value === '' ? '' : Math.max(1, Math.min(16, Number(e.target.value)))
                      )
                    }
                    className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#1B2B22] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </TrackerCard>

          {/* 3. Daily Steps Card */}
          <TrackerCard
            icon={Footprints}
            title="Daily Steps"
            subtitle="Active movement"
            value={tracker.steps.toLocaleString()}
            unit="steps"
            targetText={`Goal: ${tracker.stepsGoal.toLocaleString()} steps`}
            progress={stepsProgress}
            statusLabel={tracker.steps >= tracker.stepsGoal ? 'Goal Met' : 'Keep Moving'}
          >
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => adjustSteps(500)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  500
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => adjustSteps(1000)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  1,000
                </Button>
              </div>

              <form onSubmit={handleStepsSubmit} className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Add steps (e.g. 2500)"
                  aria-label="Custom steps count"
                  value={stepsInput}
                  onChange={(e) => setStepsInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1B2B22] placeholder-[#8A9A91] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
                />
                <Button type="submit" variant="secondary" size="sm">
                  Add
                </Button>
              </form>
            </div>
          </TrackerCard>

          {/* 4. Weight Tracking Card */}
          <TrackerCard
            icon={Scale}
            title="Weight Tracking"
            subtitle={`Start: ${tracker.startWeightKg} kg`}
            value={safeWeight || '—'}
            unit={safeWeight ? 'kg' : ''}
            targetText={
              weightRemaining === null
                ? 'Enter current & target weight'
                : `Target: ${safeTargetWeight} kg (${
                    weightRemaining === 0 ? 'Reached!' : `${weightRemaining} kg to go`
                  })`
            }
            progress={weightProgress}
            statusLabel={weightRemaining === 0 ? 'On Target' : 'Tracking'}
          >
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="current-weight"
                  className="mb-1 block text-[11px] font-semibold text-[#5C7065]"
                >
                  Current Weight (kg)
                </label>
                <input
                  id="current-weight"
                  type="number"
                  step="0.1"
                  min="20"
                  max="300"
                  value={tracker.currentWeightKg}
                  onChange={(e) =>
                    updateField(
                      'currentWeightKg',
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1B2B22] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="target-weight"
                  className="mb-1 block text-[11px] font-semibold text-[#5C7065]"
                >
                  Target Weight (kg)
                </label>
                <input
                  id="target-weight"
                  type="number"
                  step="0.1"
                  min="20"
                  max="300"
                  value={tracker.targetWeightKg}
                  onChange={(e) =>
                    updateField(
                      'targetWeightKg',
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1B2B22] focus:border-[#2D6A4F] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </TrackerCard>

          {/* 5. BMI Calculator Card */}
          <article className="flex flex-col justify-between rounded-3xl border border-[#E6DEC8] bg-gradient-to-br from-white to-[#F3EDE2]/65 p-6 shadow-xs transition-all duration-200 hover:border-[#CBE5D1] hover:shadow-md hover:shadow-[#1B4332]/6 md:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1B4332] text-[#D8F3DC]">
                  <Calculator className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1B4332]">BMI Calculator</h2>
                  <p className="text-xs text-[#5C7065]">
                    Instant Body Mass Index synced with your current weight
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  BMI_BADGE_STYLES[bmiResult.tone]
                }`}
              >
                {bmiResult.label}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-12 sm:items-center">
              <div className="grid grid-cols-2 gap-3 sm:col-span-7">
                <div>
                  <label
                    htmlFor="bmi-height"
                    className="mb-1.5 block text-xs font-semibold text-[#1B4332]"
                  >
                    Height (cm)
                  </label>
                  <input
                    id="bmi-height"
                    type="number"
                    min="80"
                    max="250"
                    value={tracker.heightCm}
                    onChange={(e) =>
                      updateField('heightCm', e.target.value === '' ? '' : Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-sm text-[#1B2B22] focus:border-[#2D6A4F] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bmi-weight"
                    className="mb-1.5 block text-xs font-semibold text-[#1B4332]"
                  >
                    Weight (kg)
                  </label>
                  <input
                    id="bmi-weight"
                    type="number"
                    step="0.1"
                    min="20"
                    max="300"
                    value={tracker.currentWeightKg}
                    onChange={(e) =>
                      updateField(
                        'currentWeightKg',
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                    className="w-full rounded-xl border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-sm text-[#1B2B22] focus:border-[#2D6A4F] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#E6DEC8] bg-white p-4 sm:col-span-5">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#5C7065] uppercase">
                    Your BMI Score
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold text-[#1B4332]">
                    {bmiResult.bmi ?? '—'}
                  </p>
                </div>
                <span className="text-right text-[11px] leading-snug text-[#5C7065]">
                  Healthy range
                  <br />
                  <strong className="text-[#1B4332]">18.5 – 24.9</strong>
                </span>
              </div>
            </div>

            {/* BMI Range Progress Bar */}
            <div className="mt-6 border-t border-[#E6DEC8]/70 pt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#5C7065]">
                <span>BMI Scale (15 – 40)</span>
                <span className="font-semibold text-[#1B4332]">
                  {bmiResult.bmi ? `${bmiResult.bmi} kg/m²` : '—'}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.round(bmiResult.scalePercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="BMI scale position"
                className="relative h-3 w-full overflow-hidden rounded-full bg-[#E6DEC8]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#74C69D] via-[#2D6A4F] to-[#1B4332] transition-all duration-500"
                  style={{ width: `${bmiResult.scalePercent}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-[#64786D]">
                <span>Underweight (&lt;18.5)</span>
                <span>Healthy (18.5–24.9)</span>
                <span>Overweight (25–29.9)</span>
                <span>30+</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
