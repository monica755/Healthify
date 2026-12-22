import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Check,
  Flame,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import FoodCard from '../components/FoodCard';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { DIET_CATEGORIES, MEAL_TYPES } from '../data/mockData';
import { calculateDietSummary, loadDietState, saveDietState } from '../utils/diet';

const CATEGORY_KEYS = ['Weight Loss', 'Balanced Diet', 'Weight Gain'];
const MEAL_FILTERS = ['All Meals', ...MEAL_TYPES];

/**
 * Interactive Diet Planner page featuring Weight Loss, Balanced Diet, and Weight Gain categories,
 * Breakfast / Lunch / Evening Snacks / Dinner 3-column grids, search & sort, custom food creation,
 * Today's Selected Plate drawer, and live calorie calculation saved to localStorage.
 */
export default function DietPlanner() {
  const { user } = useAuth();
  const userEmail = user?.email ?? null;

  const [dietState, setDietState] = useState(() => loadDietState(userEmail));
  const [mealFilter, setMealFilter] = useState('All Meals');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const [showPlate, setShowPlate] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState('');

  const [customFoodForm, setCustomFoodForm] = useState({
    name: '',
    mealType: 'Evening Snacks',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  const selectedCategory = DIET_CATEGORIES[dietState.selectedCategory]
    ? dietState.selectedCategory
    : 'Balanced Diet';
  const selectedQuantities = dietState.selectedQuantities;
  const customFoods = dietState.customFoods || [];
  const eatenIds = dietState.eatenIds || {};

  useEffect(() => {
    setDietState(loadDietState(userEmail));
  }, [userEmail]);

  useEffect(() => {
    saveDietState(userEmail, dietState);
  }, [userEmail, dietState]);

  const activeCategory = DIET_CATEGORIES[selectedCategory];
  const dailyTarget = dietState.customTarget || activeCategory.calorieTarget;

  const allFoods = useMemo(() => {
    const baseFoods = CATEGORY_KEYS.flatMap((key) => DIET_CATEGORIES[key].foods);
    return [...baseFoods, ...customFoods];
  }, [customFoods]);

  const categoryFoods = useMemo(() => {
    const customForCategory = customFoods.filter((f) => f.category === selectedCategory);
    return [...activeCategory.foods, ...customForCategory];
  }, [activeCategory.foods, customFoods, selectedCategory]);

  const summary = useMemo(
    () => calculateDietSummary(allFoods, selectedQuantities),
    [allFoods, selectedQuantities]
  );

  const selectedItems = useMemo(() => {
    return allFoods
      .filter((food) => (selectedQuantities[food.id] || 0) > 0)
      .map((food) => ({ ...food, quantity: selectedQuantities[food.id] }));
  }, [allFoods, selectedQuantities]);

  const incrementFood = (foodId) => {
    setDietState((prev) => ({
      ...prev,
      selectedQuantities: {
        ...prev.selectedQuantities,
        [foodId]: (prev.selectedQuantities[foodId] || 0) + 1,
      },
    }));
  };

  const decrementFood = (foodId) => {
    setDietState((prev) => {
      const nextQty = (prev.selectedQuantities[foodId] || 0) - 1;
      const nextQuantities = { ...prev.selectedQuantities };
      if (nextQty <= 0) {
        delete nextQuantities[foodId];
      } else {
        nextQuantities[foodId] = nextQty;
      }
      return { ...prev, selectedQuantities: nextQuantities };
    });
  };

  const removeFood = (foodId) => {
    setDietState((prev) => {
      const nextQuantities = { ...prev.selectedQuantities };
      delete nextQuantities[foodId];
      return { ...prev, selectedQuantities: nextQuantities };
    });
  };

  const toggleEaten = (foodId) => {
    setDietState((prev) => ({
      ...prev,
      eatenIds: {
        ...prev.eatenIds,
        [foodId]: !prev.eatenIds?.[foodId],
      },
    }));
  };

  const handleCategoryChange = (categoryName) => {
    setDietState((prev) => ({
      ...prev,
      selectedCategory: categoryName,
      customTarget: null,
    }));
    setEditingTarget(false);
  };

  const handleAutoSelectPlan = () => {
    const picked = {};
    for (const mealType of MEAL_TYPES) {
      const firstMatch = categoryFoods.find((f) => f.mealType === mealType);
      if (firstMatch) picked[firstMatch.id] = 1;
    }
    setDietState((prev) => ({ ...prev, selectedQuantities: picked, eatenIds: {} }));
  };

  const handleClearSelection = () => {
    setDietState((prev) => ({ ...prev, selectedQuantities: {}, eatenIds: {} }));
  };

  const handleSaveTarget = (event) => {
    event.preventDefault();
    const numeric = parseInt(targetDraft, 10);
    if (!Number.isNaN(numeric) && numeric >= 800 && numeric <= 6000) {
      setDietState((prev) => ({ ...prev, customTarget: numeric }));
    }
    setEditingTarget(false);
  };

  const handleAddCustomFood = (event) => {
    event.preventDefault();
    if (!customFoodForm.name.trim()) return;

    const calories = Math.max(20, parseInt(customFoodForm.calories, 10) || 220);
    const newItem = {
      id: `custom-${Date.now()}`,
      category: selectedCategory,
      mealType: customFoodForm.mealType,
      name: customFoodForm.name.trim(),
      calories,
      protein: Math.max(0, parseInt(customFoodForm.protein, 10) || 10),
      carbs: Math.max(0, parseInt(customFoodForm.carbs, 10) || 25),
      fat: Math.max(0, parseInt(customFoodForm.fat, 10) || 8),
      description: 'Custom food item added to your personal daily diet plan.',
      image: '',
    };

    setDietState((prev) => ({
      ...prev,
      customFoods: [...(prev.customFoods || []), newItem],
      selectedQuantities: {
        ...prev.selectedQuantities,
        [newItem.id]: 1,
      },
    }));

    setCustomFoodForm({
      name: '',
      mealType: 'Evening Snacks',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
    });
    setShowCustomForm(false);
  };

  const visibleMealTypes = mealFilter === 'All Meals' ? MEAL_TYPES : [mealFilter];
  const rawPercent = Math.round((summary.totalCalories / dailyTarget) * 100);
  const calorieProgress = Math.min(100, Math.max(0, rawPercent));
  const isOverTarget = summary.totalCalories > dailyTarget;

  const getFilteredFoodsForSlot = (mealType) => {
    const query = searchQuery.trim().toLowerCase();
    const list = categoryFoods.filter((item) => {
      if (item.mealType !== mealType) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'low-cal') {
      return [...list].sort((a, b) => a.calories - b.calories);
    }
    if (sortBy === 'high-protein') {
      return [...list].sort((a, b) => b.protein - a.protein);
    }
    return list;
  };

  return (
    <div>
      <PageHeader
        eyebrow="Nutrition & Meal Planning"
        title="Diet Planner"
        description="Choose Weight Loss, Balanced Diet, or Weight Gain, pick foods across Breakfast, Lunch, Evening Snacks, and Dinner, and calculate your daily calories."
        rightSlot={
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPlate((prev) => !prev)}
            >
              <ShoppingBag className="h-4 w-4" />
              Selected Plate ({summary.selectedCount})
            </Button>
            <Button variant="outline" size="sm" onClick={handleClearSelection}>
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
            <Button size="sm" onClick={handleAutoSelectPlan}>
              <Sparkles className="h-4 w-4" />
              Auto-Fill {selectedCategory}
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Weekly Diet Challenge Callout */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#CBE5D1] bg-gradient-to-r from-[#EDF8F0] via-[#FAF7F2] to-[#F3EDE2] p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1B4332] text-[#D8F3DC]">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1B4332]">
                Join the 7-Day Healthy Diet Challenge
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4C6156] sm:text-sm">
                Complete daily meals &amp; water intake goals for 7 days to unlock achievement badges and celebrate your streak.
              </p>
            </div>
          </div>
          <Link to="/diet-challenge" className="shrink-0">
            <Button size="sm">
              Open Challenge
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </section>

        {/* Top Row: Category/Filter Controls + Calorie Calculator Card */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-xs lg:col-span-7">
            <div>
              <span className="text-xs font-semibold tracking-wider text-[#2D6A4F] uppercase">
                1. Choose Diet Goal
              </span>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {CATEGORY_KEYS.map((category) => {
                  const catInfo = DIET_CATEGORIES[category];
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
                      className={`rounded-2xl border px-4 py-3 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-xs'
                          : 'border-[#E6DEC8] bg-[#FAF7F2] text-[#1B4332] hover:bg-[#F3EDE2]'
                      }`}
                    >
                      <p className="text-sm font-bold">{category}</p>
                      <p
                        className={`mt-0.5 text-xs ${
                          active ? 'text-[#D8F3DC]' : 'text-[#5C7065]'
                        }`}
                      >
                        ~{catInfo.calorieTarget.toLocaleString()} kcal/day
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-[#4C6156]">{activeCategory.summary}</p>
            </div>

            <div className="space-y-4 border-t border-[#F3EDE2] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-[#2D6A4F] uppercase">
                  2. Filter &amp; Customize
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EDF8F0] px-3 py-1.5 text-xs font-semibold text-[#1B4332] transition hover:bg-[#D8F3DC] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Custom Food
                </button>
              </div>

              {/* Meal Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {MEAL_FILTERS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setMealFilter(slot)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      mealFilter === slot
                        ? 'bg-[#2D6A4F] text-white'
                        : 'border border-[#E6DEC8] bg-[#FAF7F2] text-[#3F5348] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    {slot}
                    {slot !== 'All Meals' && summary.byMeal[slot] > 0 && (
                      <span className="ml-1.5 opacity-85">({summary.byMeal[slot]})</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Search + Sort */}
              <div className="grid gap-2.5 sm:grid-cols-12">
                <div className="relative sm:col-span-8">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64786D]" />
                  <input
                    type="search"
                    aria-label="Search food items"
                    placeholder="Search meals (e.g. oats, salmon, salad)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] py-2 pl-9 pr-3 text-xs text-[#1B2B22] placeholder-[#8A9A91] focus:border-[#2D6A4F] focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>
                <select
                  aria-label="Sort food items"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#1B2B22] focus:border-[#2D6A4F] focus:bg-white focus:outline-none sm:col-span-4 sm:text-sm"
                >
                  <option value="default">Sort: Recommended</option>
                  <option value="low-cal">Lowest Calories</option>
                  <option value="high-protein">Highest Protein</option>
                </select>
              </div>
            </div>
          </div>

          {/* Total Daily Calories Summary Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E6DEC8] bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] p-6 text-white shadow-md shadow-[#1B4332]/15 lg:col-span-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#D8F3DC] uppercase">
                    Total Daily Calories
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-4xl font-semibold">
                      {summary.totalCalories.toLocaleString()}
                    </span>
                    <span className="text-sm text-[#D8F3DC]">
                      / {dailyTarget.toLocaleString()} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetDraft(String(dailyTarget));
                        setEditingTarget((prev) => !prev);
                      }}
                      aria-label="Edit daily calorie target"
                      className="rounded-lg bg-white/10 p-1 text-[#D8F3DC] hover:bg-white/20 hover:text-white cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[#D8F3DC]">
                  <Flame className="h-5 w-5" />
                </span>
              </div>

              {editingTarget && (
                <form onSubmit={handleSaveTarget} className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min="800"
                    max="6000"
                    value={targetDraft}
                    onChange={(e) => setTargetDraft(e.target.value)}
                    aria-label="Custom calorie target"
                    className="w-28 rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 text-xs text-white placeholder-white/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#D8F3DC] px-3 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-white cursor-pointer"
                  >
                    Save Goal
                  </button>
                </form>
              )}

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#D8F3DC]">
                  <span>
                    {summary.selectedCount} {summary.selectedCount === 1 ? 'serving' : 'servings'} selected
                  </span>
                  <span className="font-semibold text-white">
                    {isOverTarget
                      ? `+${(summary.totalCalories - dailyTarget).toLocaleString()} kcal over`
                      : `${(dailyTarget - summary.totalCalories).toLocaleString()} kcal left`}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={calorieProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Daily calorie goal progress"
                  className="h-2.5 w-full overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isOverTarget ? 'bg-amber-300' : 'bg-[#95D5B2]'
                    }`}
                    style={{ width: `${calorieProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Per-Meal Breakdown + Macros */}
            <div className="mt-5 space-y-3 border-t border-white/15 pt-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {MEAL_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMealFilter(type)}
                    className="rounded-xl bg-white/10 px-3 py-2 text-left transition hover:bg-white/20 cursor-pointer"
                  >
                    <p className="text-[11px] text-[#D8F3DC]">{type}</p>
                    <p className="font-semibold text-white">{summary.byMeal[type]} kcal</p>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-[#D8F3DC]">
                <span>
                  Macros: <strong className="text-white">{summary.totalProtein}g</strong> P &middot;{' '}
                  <strong className="text-white">{summary.totalCarbs}g</strong> C &middot;{' '}
                  <strong className="text-white">{summary.totalFat}g</strong> F
                </span>
                <button
                  type="button"
                  onClick={() => setShowPlate((prev) => !prev)}
                  className="font-semibold text-white underline underline-offset-4 hover:text-[#D8F3DC] cursor-pointer"
                >
                  {showPlate ? 'Hide Plate' : 'Review Plate'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Selected Plate Drawer */}
        {showPlate && (
          <section
            aria-label="Selected Meal Plate"
            className="rounded-3xl border border-[#CBE5D1] bg-[#EDF8F0]/70 p-6"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#CBE5D1] pb-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B4332]">
                  Today&apos;s Selected Plate
                </h2>
                <p className="text-xs text-[#4C6156]">
                  Adjust servings, mark foods as eaten, or remove items from your daily total.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPlate(false)}
                aria-label="Close selected plate"
                className="rounded-xl p-1.5 text-[#2D6A4F] hover:bg-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedItems.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#4C6156]">
                No foods selected yet. Click &ldquo;Select Food&rdquo; on any card below to build your day.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {selectedItems.map((item) => {
                  const eaten = Boolean(eatenIds[item.id]);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6DEC8] bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#F3EDE2] px-2 py-0.5 text-[10px] font-semibold text-[#1B4332]">
                            {item.mealType}
                          </span>
                          <span className="text-xs font-bold text-[#2D6A4F]">
                            {item.calories * item.quantity} kcal
                          </span>
                        </div>
                        <p
                          className={`mt-1 truncate text-sm font-semibold ${
                            eaten ? 'text-[#5C7065] line-through' : 'text-[#1B4332]'
                          }`}
                        >
                          {item.name}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleEaten(item.id)}
                          aria-label={eaten ? 'Mark as planned' : 'Mark as eaten'}
                          className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                            eaten
                              ? 'bg-[#2D6A4F] text-white'
                              : 'bg-[#FAF7F2] text-[#2D6A4F] border border-[#E6DEC8]'
                          }`}
                        >
                          <Check className="inline h-3 w-3 mr-0.5" />
                          {eaten ? 'Eaten' : 'Log'}
                        </button>
                        <button
                          type="button"
                          onClick={() => decrementFood(item.id)}
                          aria-label={`Decrease ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6DEC8] bg-[#FAF7F2] text-[#1B4332] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-bold text-[#1B4332]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementFood(item.id)}
                          aria-label={`Increase ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B4332] text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFood(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="ml-1 rounded-lg p-1.5 text-[#64786D] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Custom Food Quick-Add Form */}
        {showCustomForm && (
          <section
            aria-label="Add Custom Food"
            className="rounded-3xl border border-[#E6DEC8] bg-[#F3EDE2]/75 p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B4332]">
                  Add Custom Food to {selectedCategory}
                </h2>
                <p className="text-xs text-[#5C7065]">
                  Add your own dish or snack and include it directly in your daily calorie total.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                aria-label="Close custom food form"
                className="rounded-xl p-1.5 text-[#5C7065] hover:bg-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleAddCustomFood}
              className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
            >
              <input
                type="text"
                placeholder="Food name (e.g. Paneer Tikka)"
                value={customFoodForm.name}
                onChange={(e) => setCustomFoodForm((p) => ({ ...p, name: e.target.value }))}
                required
                className="rounded-xl border border-[#E6DEC8] bg-white px-3 py-2 text-sm text-[#1B2B22] focus:border-[#2D6A4F] focus:outline-none lg:col-span-2"
              />
              <select
                value={customFoodForm.mealType}
                onChange={(e) => setCustomFoodForm((p) => ({ ...p, mealType: e.target.value }))}
                className="rounded-xl border border-[#E6DEC8] bg-white px-3 py-2 text-sm text-[#1B2B22] focus:border-[#2D6A4F] focus:outline-none"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="20"
                placeholder="Calories (kcal)"
                value={customFoodForm.calories}
                onChange={(e) => setCustomFoodForm((p) => ({ ...p, calories: e.target.value }))}
                required
                className="rounded-xl border border-[#E6DEC8] bg-white px-3 py-2 text-sm text-[#1B2B22] focus:border-[#2D6A4F] focus:outline-none"
              />
              <input
                type="number"
                min="0"
                placeholder="Protein (g)"
                value={customFoodForm.protein}
                onChange={(e) => setCustomFoodForm((p) => ({ ...p, protein: e.target.value }))}
                className="rounded-xl border border-[#E6DEC8] bg-white px-3 py-2 text-sm text-[#1B2B22] focus:border-[#2D6A4F] focus:outline-none"
              />
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Add Food
              </Button>
            </form>
          </section>
        )}

        {/* Meal Sections with Balanced 3-Column Grid */}
        <div className="space-y-10">
          {visibleMealTypes.map((mealType) => {
            const foodsInSlot = getFilteredFoodsForSlot(mealType);

            return (
              <section key={mealType} aria-labelledby={`heading-${mealType}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DEC8] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF8F0] text-[#1B4332]">
                      <UtensilsCrossed className="h-4 w-4" />
                    </span>
                    <h2
                      id={`heading-${mealType}`}
                      className="font-display text-2xl font-semibold text-[#1B4332]"
                    >
                      {mealType}
                    </h2>
                  </div>

                  <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-semibold text-[#2D6A4F]">
                    Selected: {summary.byMeal[mealType]} kcal
                  </span>
                </div>

                {foodsInSlot.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {foodsInSlot.map((food) => (
                      <FoodCard
                        key={food.id}
                        food={food}
                        quantity={selectedQuantities[food.id] || 0}
                        isEaten={Boolean(eatenIds[food.id])}
                        onIncrement={incrementFood}
                        onDecrement={decrementFood}
                        onToggleEaten={toggleEaten}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#E6DEC8] bg-white p-6 text-center text-sm text-[#5C7065]">
                    No {mealType.toLowerCase()} items match &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
