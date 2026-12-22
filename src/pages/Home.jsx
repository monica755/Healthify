import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Apple,
  ArrowRight,
  Award,
  Droplets,
  Dumbbell,
  HeartPulse,
  Moon,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { computeChallengeMetrics, loadChallengeState } from '../utils/challenge';
import { loadTrackerData } from '../utils/tracker';

const FEATURE_CARDS = [
  {
    icon: Activity,
    title: 'Health Tracker',
    description:
      'Log water intake, sleep hours, daily steps, weight goals, and BMI with progress bars saved automatically.',
    to: '/health-tracker',
    cta: 'Open Health Tracker',
    highlight: 'Daily Habits',
  },
  {
    icon: Apple,
    title: 'Diet Planner',
    description:
      'Explore Weight Loss, Balanced Diet, and Weight Gain meals across Breakfast, Lunch, Evening Snacks, and Dinner.',
    to: '/diet-planner',
    cta: 'Explore Diet Planner',
    highlight: 'Smart Nutrition',
  },
  {
    icon: Award,
    title: '7-Day Diet Challenge',
    description:
      'Follow a 7-day healthy meal and hydration challenge, track live completion progress, and unlock reward badges.',
    to: '/diet-challenge',
    cta: 'Start 7-Day Challenge',
    highlight: 'Rewards & Badges',
  },
  {
    icon: Stethoscope,
    title: 'Find Doctors',
    description:
      'Search any location on OpenStreetMap to locate nearby hospitals and specialists with instant directions.',
    to: '/find-doctors',
    cta: 'Find Nearby Care',
    highlight: 'OpenStreetMap',
  },
  {
    icon: Dumbbell,
    title: 'Nearby Gyms',
    description:
      'Find fitness studios and gyms around your current location or searched area with ratings, photos, and Google Maps directions.',
    to: '/find-gyms',
    cta: 'Find Nearby Gyms',
    highlight: 'Fitness Locator',
  },
];

const WELLNESS_PILLARS = [
  {
    number: '01',
    title: 'Steady, Measurable Rhythms',
    text: 'Small, sustainable actions compound over weeks. Track hydration, sleep, and gentle movement without overwhelming noise.',
  },
  {
    number: '02',
    title: 'Whole-Food Nourishment',
    text: 'Every meal plan balances protein, complex carbohydrates, and healthy fats using real ingredients you actually enjoy.',
  },
  {
    number: '03',
    title: 'Human-Centered Medical Guidance',
    text: 'Connect directly with board-certified doctors and dietitians when you want personalized clinical insight.',
  },
];

/**
 * Healthify Home landing page with hero, core wellness features, and care overview.
 */
export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const userEmail = user?.email ?? null;

  const liveSnapshot = useMemo(() => {
    if (!isAuthenticated) {
      return {
        score: '88%',
        hydrationText: '1,750 / 2,500 ml',
        hydrationBadge: 'On Track',
        sleepText: '7h 30m last night',
        sleepBadge: '94%',
        challengeText: 'Herb Chicken & Quinoa Harvest Plate',
        challengeLabel: 'Next Nutrition Focus',
        challengeTo: '/diet-planner',
        challengeCta: 'View Plan',
      };
    }

    const tracker = loadTrackerData(userEmail);
    const challenge = loadChallengeState(userEmail);
    const challengeMetrics = computeChallengeMetrics(challenge.completedTasks);

    const waterPct = tracker.waterGoalMl
      ? Math.min(100, Math.round((tracker.waterMl / tracker.waterGoalMl) * 100))
      : 0;
    const sleepPct = tracker.sleepGoalHours
      ? Math.min(100, Math.round((tracker.sleepHours / tracker.sleepGoalHours) * 100))
      : 0;

    return {
      score: `${challengeMetrics.weeklyPercentage}%`,
      hydrationText: `${tracker.waterMl.toLocaleString()} / ${tracker.waterGoalMl.toLocaleString()} ml`,
      hydrationBadge: waterPct >= 70 ? 'On Track' : `${waterPct}%`,
      sleepText: `${tracker.sleepHours}h / ${tracker.sleepGoalHours}h goal`,
      sleepBadge: `${sleepPct}%`,
      challengeText: `${challengeMetrics.completedCount} / ${challengeMetrics.totalTasks} weekly tasks completed`,
      challengeLabel: '7-Day Diet Challenge',
      challengeTo: '/diet-challenge',
      challengeCta: 'Open Challenge',
    };
  }, [isAuthenticated, userEmail]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E6DEC8] bg-gradient-to-br from-[#FAF7F2] via-[#F3EDE2]/70 to-[#EDF8F0]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#CBE5D1] bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#2D6A4F] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#40916C]" />
              Modern Health &amp; Holistic Wellness
            </span>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.15] tracking-tight text-[#1B4332] sm:text-5xl lg:text-[3.4rem]">
              Feel better every day with{' '}
              <span className="text-[#2D6A4F] underline decoration-[#CBE5D1] decoration-4 underline-offset-6">
                calm, guided
              </span>{' '}
              wellness.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4C6156] sm:text-lg">
              Healthify brings your daily vitals, personalized nutrition plans, and trusted medical
              consultations into one serene green-and-beige space.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/health-tracker">
                <Button size="lg">
                  Start Tracking Today
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/find-doctors">
                <Button variant="outline" size="lg">
                  Find Doctors
                </Button>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-6 border-t border-[#E6DEC8] pt-6 text-sm text-[#4C6156]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#2D6A4F]" />
                <span>Board-Certified Specialists</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-[#2D6A4F]" />
                <span>Science-Backed Habit Goals</span>
              </div>
            </div>
          </div>

          {/* Curated Wellness Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-xl shadow-[#1B4332]/8 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#F3EDE2] pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#5C7065] uppercase">
                    {isAuthenticated ? 'Your Live Snapshot' : "Today's Snapshot"}
                  </p>
                  <p className="mt-0.5 font-display text-xl font-semibold text-[#1B4332]">
                    {isAuthenticated ? 'Weekly Challenge Progress' : 'Daily Balance Score'}
                  </p>
                </div>
                <span className="rounded-2xl bg-[#EDF8F0] px-3.5 py-2 text-lg font-bold text-[#1B4332]">
                  {liveSnapshot.score}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-[#FAF7F2] p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2D6A4F] shadow-2xs">
                      <Droplets className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1B4332]">Hydration</p>
                      <p className="text-xs text-[#5C7065]">{liveSnapshot.hydrationText}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#D8F3DC] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
                    {liveSnapshot.hydrationBadge}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#FAF7F2] p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2D6A4F] shadow-2xs">
                      <Moon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1B4332]">Restful Sleep</p>
                      <p className="text-xs text-[#5C7065]">{liveSnapshot.sleepText}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#D8F3DC] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
                    {liveSnapshot.sleepBadge}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#1B4332] p-4 text-white">
                  <div>
                    <p className="text-xs text-[#D8F3DC]">{liveSnapshot.challengeLabel}</p>
                    <p className="mt-0.5 text-sm font-semibold">{liveSnapshot.challengeText}</p>
                  </div>
                  <Link
                    to={liveSnapshot.challengeTo}
                    className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                  >
                    {liveSnapshot.challengeCta}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold tracking-wider text-[#2D6A4F] uppercase">
            Everything You Need
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#1B4332]">
            Designed for clarity, not clutter.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4C6156] sm:text-base">
            Focused wellness tools work together seamlessly so you can build lasting momentum without
            juggling complex apps.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-3xl border border-[#E6DEC8] bg-white p-7 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#CBE5D1] hover:shadow-lg hover:shadow-[#1B4332]/6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDF8F0] text-[#1B4332]">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-semibold text-[#2D6A4F]">
                      {card.highlight}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-[#1B4332]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C6156]">
                    {card.description}
                  </p>
                </div>

                <Link
                  to={card.to}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2D6A4F] transition-colors hover:text-[#1B4332]"
                >
                  {card.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Philosophy / Beige Contrast Band */}
      <section className="border-y border-[#E6DEC8] bg-[#F3EDE2]/65">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <span className="text-xs font-semibold tracking-wider text-[#2D6A4F] uppercase">
                The Healthify Approach
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1B4332]">
                Gentle consistency beats extreme routines.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4C6156]">
                Whether you are rebuilding your sleep schedule or planning balanced meals, Healthify
                adapts to your pace.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-8">
              {WELLNESS_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="rounded-2xl border border-[#E6DEC8] bg-white p-6"
                >
                  <span className="font-display text-2xl font-semibold text-[#40916C]">
                    {pillar.number}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-[#1B4332]">{pillar.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4C6156]">{pillar.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#1B4332] px-7 py-10 text-white shadow-lg shadow-[#1B4332]/15 sm:px-12 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              Ready to build your daily wellness rhythm?
            </h2>
            <p className="mt-2 text-sm text-[#D8F3DC]/90 sm:text-base">
              Create your free Healthify account in seconds to save your health tracker progress
              and daily meal selections.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register">
              <Button variant="secondary" size="lg">
                Create Account
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="ghost"
                size="lg"
                className="border border-white/25 text-white hover:bg-white/10"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
