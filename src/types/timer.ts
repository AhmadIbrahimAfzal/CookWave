/** Lifecycle state of a kitchen timer. */
export type TimerStatus = 'running' | 'paused' | 'completed' | 'dismissed';

/** Named countdown timer managed by TimerService (up to 4 concurrent). */
export interface CookWaveTimer {
  id: string;
  name: string; // e.g. "Pasta", "Cake Crust"
  totalSeconds: number;
  remainingSeconds: number;
  status: TimerStatus;
  startedAt: number;
  lastUpdatedAt: number;
}

/** Supported timer reducer/service actions. */
export type TimerAction =
  | { type: 'START'; name: string; durationSeconds: number }
  | { type: 'PAUSE'; timerId?: string; name?: string }
  | { type: 'RESUME'; timerId?: string; name?: string }
  | { type: 'DISMISS'; timerId?: string; name?: string }
  | { type: 'TICK' };
