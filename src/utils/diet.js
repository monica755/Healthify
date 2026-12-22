export const DEFAULT_DIET_STATE = {
  selectedCategory: 'Balanced Diet',
  selectedQuantities: {
    'bd-b1': 1,
    'bd-l1': 1,
    'bd-s1': 1,
    'bd-d1': 1,
  },
  customTarget: null,
  customFoods: [],
  eatenIds: {},
};

export function getDietStorageKey(userEmail) {
  return userEmail
    ? `healthify_diet_${userEmail.toLowerCase()}`
    : 'healthify_diet_guest';
}

export function loadDietState(userEmail) {
  try {
    const raw = localStorage.getItem(getDietStorageKey(userEmail));
    if (!raw) return DEFAULT_DIET_STATE;
    const parsed = JSON.parse(raw);
    return {
      selectedCategory: parsed.selectedCategory || DEFAULT_DIET_STATE.selectedCategory,
      selectedQuantities: parsed.selectedQuantities || {},
      customTarget: typeof parsed.customTarget === 'number' ? parsed.customTarget : null,
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      eatenIds: parsed.eatenIds || {},
    };
  } catch {
    return DEFAULT_DIET_STATE;
  }
}

export function saveDietState(userEmail, state) {
  try {
    localStorage.setItem(getDietStorageKey(userEmail), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Computes total calories, macros, item count, and per-meal-type calories for selected foods.
 */
export function calculateDietSummary(foods, selectedQuantities) {
  const byMeal = {
    Breakfast: 0,
    Lunch: 0,
    'Evening Snacks': 0,
    Dinner: 0,
  };

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let selectedCount = 0;

  for (const food of foods) {
    const qty = selectedQuantities[food.id] || 0;
    if (qty <= 0) continue;

    selectedCount += qty;
    const calories = food.calories * qty;
    totalCalories += calories;
    totalProtein += food.protein * qty;
    totalCarbs += food.carbs * qty;
    totalFat += food.fat * qty;

    if (food.mealType in byMeal) {
      byMeal[food.mealType] += calories;
    }
  }

  return {
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFat,
    selectedCount,
    byMeal,
  };
}
