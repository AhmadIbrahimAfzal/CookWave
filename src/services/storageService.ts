import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPreferences } from '../types/preferences';

const PREFS_KEY = '@cookwave_preferences';
const FAVORITES_KEY = '@cookwave_favorites';
const RESUME_KEY = '@cookwave_resume_session';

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

class StorageService {
  private memPreferences: UserPreferences = { ...DEFAULT_PREFERENCES };
  private memFavorites: Set<string> = new Set();
  private memResumeSession: ResumeSession | null = null;

  public async getPreferences(): Promise<UserPreferences> {
    try {
      const data = await AsyncStorage.getItem(PREFS_KEY);
      if (data) {
        this.memPreferences = { ...DEFAULT_PREFERENCES, ...JSON.parse(data) };
      }
    } catch {
      // return in-memory
    }
    return this.memPreferences;
  }

  public async savePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    this.memPreferences = { ...this.memPreferences, ...prefs };
    try {
      await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(this.memPreferences));
    } catch {
      // ignore
    }
    return this.memPreferences;
  }

  public async getFavorites(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(FAVORITES_KEY);
      if (data) {
        this.memFavorites = new Set(JSON.parse(data));
      }
    } catch {
      // ignore
    }
    return Array.from(this.memFavorites);
  }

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
      // ignore
    }
    return this.memFavorites.has(recipeId);
  }

  public async saveResumeSession(recipeId: string, stepNumber: number): Promise<void> {
    this.memResumeSession = {
      recipeId,
      stepNumber,
      timestamp: Date.now(),
    };
    try {
      await AsyncStorage.setItem(RESUME_KEY, JSON.stringify(this.memResumeSession));
    } catch {
      // ignore
    }
  }

  public async getResumeSession(): Promise<ResumeSession | null> {
    try {
      const data = await AsyncStorage.getItem(RESUME_KEY);
      if (data) {
        this.memResumeSession = JSON.parse(data);
      }
    } catch {
      // ignore
    }
    return this.memResumeSession;
  }

  public async clearResumeSession(): Promise<void> {
    this.memResumeSession = null;
    try {
      await AsyncStorage.removeItem(RESUME_KEY);
    } catch {
      // ignore
    }
  }
}

export const storageService = new StorageService();
