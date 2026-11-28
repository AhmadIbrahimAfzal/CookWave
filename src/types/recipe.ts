/** Supported recipe categories in the curated kitchen library. */
export type RecipeCategory = 'Baking' | 'Quick Dinners' | 'Stove-top' | 'Beverages & Desserts';

/** Single ingredient entry with quantity, unit, and optional prep notes. */
export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string; // e.g. 'g', 'ml', 'cups', 'tbsp', 'tsp', 'oz', 'item'
  notes?: string;
}

/** Optional timer suggestion attached to a specific recipe step. */
export interface TimerPrompt {
  id: string;
  label: string; // e.g. "Boil pasta", "Bake crust"
  durationSeconds: number; // e.g. 600 for 10 minutes
  autoPrompt?: boolean;
}

/** One focused instruction card shown during hands-free cooking mode. */
export interface RecipeStep {
  stepNumber: number;
  instruction: string;
  highlightedIngredients?: string[];
  timerPrompt?: TimerPrompt;
  warningNote?: string;
  estimatedMinutes?: number;
}

/** Full recipe model matching the planned Supabase/Node.js schema. */
export interface Recipe {
  id: string;
  title: string;
  category: RecipeCategory;
  summary: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  ingredients: Ingredient[];
  steps: RecipeStep[];
  tags: string[];
}
