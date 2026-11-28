import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPreferences } from '../types/preferences';

// AsyncStorage keys for local guest-mode persistence.
const PREFS_KEY = '@cookwave_preferences';
const FAVORITES_KEY = '@cookwave_favorites';
const RESUME_KEY = '@cookwave_resume_session';

/** Snapshot of the last active recipe and step for crash/interruption recovery. */
export interface ResumeSession {
  recipeId: string;
  stepNumber: number;
  timestamp: number;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  measurementSystem: 'metric',
  highContrastMode: true,
  audioChimesEnabled: true,
  speechReadoutEnabled: true,
  speechRate: 0.95,
  hapticsEnabled: true,
  gestureControlEnabled: true,
  autoReadStepOnChange: true,
  keepScreenAwake: true,
};

/**
 * Offline-first local persistence service backed by AsyncStorage.
 * Serves as the local cache for Guest Mode (FR-29) and future Supabase cloud sync.
 */
class StorageService {
  private memPreferences: UserPreferences = { ...DEFAULT_PREFERENCES };
  private memFavorites: Set<string> = new Set();
  private memResumeSession: ResumeSession | null = null;

  /** Load saved user preferences, falling back to defaults on read failure. */
  public async getPreferences(): Promise<UserPreferences> {
    try {
      const data = await AsyncStorage.getItem(PREFS_KEY);
      if (data) {
        this.memPreferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(data) };
      }
    } catch {
      // Fall back to in-memory copy when storage is unavailable.
    }
    return this.memPreferences;
  }

  /** Merge and persist partial preference updates locally. */
  public async savePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    this.memPreferences = { ...this.memPreferences, ...prefs };
    try {
      await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(this.memPreferences));
    } catch {
      // Keep updated in-memory preferences even if disk write fails.
    }
    return this.memPreferences;
  }

  /** Return all locally favorited recipe IDs. */
  public async getFavorites(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(FAVORITES_KEY);
      if (data) {
        this.memFavorites = new Set(JSON.parse(data));
      }
    } catch {
      // Return cached in-memory favorites.
    }
    return Array.from(this.memFavorites);
  }

  /** Toggle a recipe ID in favorites and return its updated favorite state. */
  public async toggleFavorite(recipeId: string): Promise<boolean> {
    if (this.memFavorites.has(recipeId)) {
      this.memFavorites.delete(recipeId);
    } else {
      this.memFavorites.add(recipeId);
    }

    try {
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(Array.from(this.memFavorites))
      );
    } catch {
      // Keep in-memory state if AsyncStorage write fails.
    }
    return this.memFavorites.has(recipeId);
  }

  /** Save the active recipe and step index so cooking can resume after interruption. */
  public async saveResumeSession(recipeId: string, stepNumber: number): Promise<void> {
    this.memResumeSession = {
      recipeId,
      stepNumber,
      timestamp: Date.now(),
    };
    try {
      await AsyncStorage.setItem(RESUME_KEY, JSON.stringify(this.memResumeSession));
    } catch {
      // Ignore write error; in-memory session stays current.
    }
  }

  /** Retrieve the most recent cooking session, if any. */
  public async getResumeSession(): Promise<ResumeSession | null> {
    try {
      const data = await AsyncStorage.getItem(RESUME_KEY);
      if (data) {
        this.memResumeSession = JSON.parse(data);
      }
    } catch {
      // Ignore read error and return cached session.
    }
    return this.memResumeSession;
  }

  /** Clear the saved resume session (e.g. when resetting progress). */
  public async clearResumeSession(): Promise<void> {
    this.memResumeSession = null;
    try {
      await AsyncStorage.removeItem(RESUME_KEY);
    } catch {
      // Ignore remove error.
    }
  }
}

export const storageService = new StorageService();
