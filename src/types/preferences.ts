/** Preferred unit system for recipe display and unit conversion defaults. */
export type MeasurementSystem = 'metric' | 'imperial';

/** Persisted user settings stored locally (and synced via Supabase in Stage 2). */
export interface UserPreferences {
  measurementSystem: MeasurementSystem; // 'metric' (g, ml) or 'imperial' (cups, oz)
  highContrastMode: boolean; // default true for high kitchen legibility
  audioChimesEnabled: boolean; // default true
  speechReadoutEnabled: boolean; // default true
  speechRate: number; // 0.8 to 1.2
  hapticsEnabled: boolean; // default true
  gestureControlEnabled: boolean; // default true
  autoReadStepOnChange: boolean; // default true
  keepScreenAwake: boolean; // default true
}
