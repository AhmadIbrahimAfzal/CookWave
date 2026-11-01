/**
 * Density lookups for in-place kitchen conversions (grams per 1 US Cup).
 * Used for volume-to-weight and weight-to-volume conversions (FR-21, FR-23).
 */
export interface IngredientDensity {
  name: string;
  aliases: string[];
  gramsPerCup: number; // 1 cup = 236.588 ml
}

export const INGREDIENT_DENSITIES: Record<string, IngredientDensity> = {
  flour: {
    name: 'All-Purpose Flour',
    aliases: ['flour', 'maida', 'plain flour', 'white flour', 'wheat flour'],
    gramsPerCup: 125, // standard sifted/spooned AP flour
  },
  sugar: {
    name: 'Granulated Sugar',
    aliases: ['sugar', 'white sugar', 'cheeni', 'granulated sugar'],
    gramsPerCup: 200,
  },
  brown_sugar: {
    name: 'Brown Sugar',
    aliases: ['brown sugar', 'packed brown sugar', 'shakkar', 'gur'],
    gramsPerCup: 220,
  },
  butter: {
    name: 'Butter',
    aliases: ['butter', 'makhan', 'unsalted butter', 'salted butter'],
    gramsPerCup: 227, // 2 sticks = 1 cup = 227g
  },
  oil: {
    name: 'Cooking Oil',
    aliases: ['oil', 'vegetable oil', 'olive oil', 'cooking oil', 'tel'],
    gramsPerCup: 216,
  },
  water: {
    name: 'Water',
    aliases: ['water', 'pani'],
    gramsPerCup: 237,
  },
  milk: {
    name: 'Milk',
    aliases: ['milk', 'doodh', 'whole milk'],
    gramsPerCup: 245,
  },
  honey: {
    name: 'Honey',
    aliases: ['honey', 'shahad', 'maple syrup'],
    gramsPerCup: 340,
  },
  cocoa_powder: {
    name: 'Cocoa Powder',
    aliases: ['cocoa', 'cocoa powder', 'cacao'],
    gramsPerCup: 100,
  },
  salt: {
    name: 'Table Salt',
    aliases: ['salt', 'namak', 'table salt'],
    gramsPerCup: 292,
  },
};

/**
 * Standard volume equivalents (in ml)
 */
export const VOLUME_TO_ML: Record<string, number> = {
  cup: 236.588,
  cups: 236.588,
  tbsp: 14.787,
  tablespoon: 14.787,
  tablespoons: 14.787,
  chammach: 14.787,
  tsp: 4.929,
  teaspoon: 4.929,
  teaspoons: 4.929,
  ml: 1,
  milliliter: 1,
  milliliters: 1,
  l: 1000,
  liter: 1000,
  liters: 1000,
  floz: 29.5735,
};

/**
 * Standard mass equivalents (in grams)
 */
export const MASS_TO_GRAMS: Record<string, number> = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kilogram: 1000,
  kilograms: 1000,
  oz: 28.3495,
  ounce: 28.3495,
  ounces: 28.3495,
  lb: 453.592,
  pound: 453.592,
  pounds: 453.592,
};
