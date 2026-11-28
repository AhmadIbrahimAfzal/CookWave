import { useEffect, useState } from 'react';
import { UserPreferences } from '../types/preferences';
import { storageService } from '../services/storageService';
import { feedbackEngine } from '../services/feedbackEngine';

/**
 * Loads, stores, and synchronizes user preferences with StorageService and FeedbackEngine.
 */
export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>({
    measurementSystem: 'metric',
    highContrastMode: true,
    audioChimesEnabled: true,
    speechReadoutEnabled: true,
    speechRate: 0.95,
    hapticsEnabled: true,
    gestureControlEnabled: true,
    autoReadStepOnChange: true,
    keepScreenAwake: true,
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Hydrate saved preferences from AsyncStorage on startup.
    storageService.getPreferences().then((prefs) => {
      setPreferences(prefs);
      feedbackEngine.updatePreferences(prefs);
      setIsLoaded(true);
    });
  }, []);

  /** Persist partial preference updates and apply them to the feedback engine. */
  const updatePreferences = async (newPrefs: Partial<UserPreferences>) => {
    const updated = await storageService.savePreferences(newPrefs);
    setPreferences(updated);
    feedbackEngine.updatePreferences(updated);
  };

  return {
    preferences,
    isLoaded,
    updatePreferences,
  };
}
