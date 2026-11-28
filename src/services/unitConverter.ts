import {
  INGREDIENT_DENSITIES,
  MASS_TO_GRAMS,
  VOLUME_TO_ML,
  IngredientDensity,
} from '../constants/densities';

/** Structured output returned by convertUnits for UI and TTS display. */
export interface ConversionResult {
  success: boolean;
  sourceAmount: number;
  sourceUnit: string;
  targetAmount: number;
  targetUnit: string;
  ingredientName?: string;
  isApproximate: boolean;
  displayString: string;
  spokenString: string;
  errorMessage?: string;
}

/** Look up an ingredient's density entry by matching common names or aliases. */
export function findDensity(ingredientQuery?: string): IngredientDensity | undefined {
  if (!ingredientQuery) return undefined;
  const clean = ingredientQuery.toLowerCase().trim();
  if (!clean) return undefined;

  for (const key of Object.keys(INGREDIENT_DENSITIES)) {
    const item = INGREDIENT_DENSITIES[key];
    if (item.aliases.some((alias) => clean.includes(alias) || alias.includes(clean))) {
      return item;
    }
  }
  return undefined;
}

/**
 * Convert between mass and/or volume culinary units.
 * Uses ingredient density tables when crossing between mass and volume (FR-21, FR-23).
 */
export function convertUnits(
  amount: number,
  fromUnit: string,
  toUnit: string,
  ingredientQuery?: string
): ConversionResult {
  if (!Number.isFinite(amount) || amount < 0) {
    return {
      success: false,
      sourceAmount: amount,
      sourceUnit: fromUnit,
      targetAmount: 0,
      targetUnit: toUnit,
      isApproximate: false,
      displayString: 'Enter a valid positive amount',
      spokenString: 'Please provide a valid positive amount to convert.',
      errorMessage: 'Invalid conversion amount',
    };
  }

  const fromClean = fromUnit.toLowerCase().trim();
  const toClean = toUnit.toLowerCase().trim();

  const isFromMass = fromClean in MASS_TO_GRAMS;
  const isFromVolume = fromClean in VOLUME_TO_ML;
  const isToMass = toClean in MASS_TO_GRAMS;
  const isToVolume = toClean in VOLUME_TO_ML;

  if ((!isFromMass && !isFromVolume) || (!isToMass && !isToVolume)) {
    return {
      success: false,
      sourceAmount: amount,
      sourceUnit: fromUnit,
      targetAmount: 0,
      targetUnit: toUnit,
      isApproximate: false,
      displayString: `Cannot convert ${fromUnit} to ${toUnit}`,
      spokenString: `Sorry, I cannot convert from ${fromUnit} to ${toUnit}`,
      errorMessage: `Unsupported unit pairing: ${fromUnit} and ${toUnit}`,
    };
  }

  const density = findDensity(ingredientQuery);

  // Case 1: Mass to Mass (Exact)
  if (isFromMass && isToMass) {
    const grams = amount * MASS_TO_GRAMS[fromClean];
    const target = grams / MASS_TO_GRAMS[toClean];
    const formatted = parseFloat(target.toFixed(2));
    return {
      success: true,
      sourceAmount: amount,
      sourceUnit: fromClean,
      targetAmount: formatted,
      targetUnit: toClean,
      isApproximate: false,
      displayString: `${amount} ${fromClean} = ${formatted} ${toClean}`,
      spokenString: `${amount} ${fromClean} is equal to ${formatted} ${toClean}`,
    };
  }

  // Case 2: Volume to Volume (Exact)
  if (isFromVolume && isToVolume) {
    const ml = amount * VOLUME_TO_ML[fromClean];
    const target = ml / VOLUME_TO_ML[toClean];
    const formatted = parseFloat(target.toFixed(2));
    return {
      success: true,
      sourceAmount: amount,
      sourceUnit: fromClean,
      targetAmount: formatted,
      targetUnit: toClean,
      isApproximate: false,
      displayString: `${amount} ${fromClean} = ${formatted} ${toClean}`,
      spokenString: `${amount} ${fromClean} is equal to ${formatted} ${toClean}`,
    };
  }

  // Case 3: Mass to Volume or Volume to Mass (Requires density)
  let grams = 0;
  let isApprox = false;

  if (isFromMass) {
    grams = amount * MASS_TO_GRAMS[fromClean];
  } else {
    // from Volume to grams
    const ml = amount * VOLUME_TO_ML[fromClean];
    const cups = ml / VOLUME_TO_ML['cup'];
    if (density) {
      grams = cups * density.gramsPerCup;
      isApprox = true;
    } else {
      // assume water density (1g = 1ml)
      grams = ml;
      isApprox = true;
    }
  }

  let finalAmount = 0;
  if (isToMass) {
    finalAmount = grams / MASS_TO_GRAMS[toClean];
  } else {
    // to Volume
    const cupsNeeded = density ? grams / density.gramsPerCup : grams / 236.588;
    const mlNeeded = cupsNeeded * VOLUME_TO_ML['cup'];
    finalAmount = mlNeeded / VOLUME_TO_ML[toClean];
    isApprox = true;
  }

  const formatted = parseFloat(finalAmount.toFixed(2));
  const ingName = density ? density.name : (ingredientQuery || 'generic');

  return {
    success: true,
    sourceAmount: amount,
    sourceUnit: fromClean,
    targetAmount: formatted,
    targetUnit: toClean,
    ingredientName: ingName,
    isApproximate: isApprox,
    displayString: `${amount} ${fromClean} ${ingName} ≈ ${formatted} ${toClean} (approx.)`,
    spokenString: `${amount} ${fromClean} of ${ingName} is approximately ${formatted} ${toClean}`,
  };
}
