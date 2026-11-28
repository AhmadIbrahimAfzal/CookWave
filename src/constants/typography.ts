import { Dimensions } from 'react-native';

// Determine tablet layout breakpoint once at load for responsive scaling.
const { width } = Dimensions.get('window');
export const isTablet = width >= 768;

/**
 * Kitchen-Distance Typography Tokens
 * Legible from 4 to 6 feet away (FR-36: >=24pt on phone, >=28pt on tablet).
 */
export const typography = {
  // Step instruction body text (glanceable from distance)
  stepBody: {
    fontSize: isTablet ? 28 : 24,
    lineHeight: isTablet ? 40 : 34,
    fontWeight: '600' as const,
  },
  
  // Timer digits (huge glanceable numerals)
  timerDisplay: {
    fontSize: isTablet ? 64 : 48,
    lineHeight: isTablet ? 72 : 56,
    fontWeight: '800' as const,
    fontVariant: ['tabular-nums' as const],
  },
  
  // Step header / counters (e.g. "Step 3 of 8")
  stepCounter: {
    fontSize: isTablet ? 22 : 18,
    lineHeight: isTablet ? 28 : 24,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  
  // Recipe Titles
  recipeTitle: {
    fontSize: isTablet ? 32 : 26,
    lineHeight: isTablet ? 40 : 32,
    fontWeight: '800' as const,
  },
  
  // Button Labels (High contrast, coarse touch)
  buttonLabel: {
    fontSize: isTablet ? 20 : 18,
    fontWeight: '700' as const,
    letterSpacing: 0.25,
  },
  
  // Supporting captions & ingredient highlights
  caption: {
    fontSize: isTablet ? 18 : 16,
    lineHeight: isTablet ? 24 : 22,
    fontWeight: '500' as const,
  },
};

/**
 * Layout constraints ensuring accessibility (FR-38: touch targets >= 48dp)
 */
export const touchTargets = {
  minTouchSize: 48,
  preferredTouchSize: 56,
  heroTouchSize: 64,
  touchSpacing: 12,
};
