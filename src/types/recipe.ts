export type RecipeCategory = 'Baking' | 'Quick Dinners' | 'Stove-top' | 'Beverages & Desserts';

export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string; // e.g. 'g', 'ml', 'cups', 'tbsp', 'tsp', 'oz', 'item'
  notes?: string;
}

export interface TimerPrompt {
  id: string;
  label: string; // e.g. "Boil pasta", "Bake crust"
  durationSeconds: number; // e.g. 600 for 10 minutes
  autoPrompt?: boolean;
}

export interface RecipeStep {
  stepNumber: number;
  instruction: string;
  highlightedIngredients?: string[];
  timerPrompt?: TimerPrompt;
  warningNote?: string;
  estimatedMinutes?: number;
}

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
