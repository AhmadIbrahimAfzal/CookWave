import { CookWaveTimer, TimerStatus } from '../types/timer';
import { feedbackEngine } from './feedbackEngine';

export type TimerChangeListener = (timers: CookWaveTimer[]) => void;

class TimerService {
  private timers: Map<string, CookWaveTimer> = new Map();
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private listeners: Set<TimerChangeListener> = new Set();
  private static MAX_CONCURRENT_TIMERS = 4; // FR-16

  constructor() {
    this.startTicker();
  }

  public subscribe(listener: TimerChangeListener): () => void {
    this.listeners.add(listener);
    listener(this.getAllTimers());
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const list = this.getAllTimers();
    this.listeners.forEach((listener) => listener(list));
  }

  public getAllTimers(): CookWaveTimer[] {
    return Array.from(this.timers.values());
  }

  public getActiveTimers(): CookWaveTimer[] {
    return this.getAllTimers().filter(
      (t) => t.status === 'running' || t.status === 'paused' || t.status === 'completed'
    );
  }

  public startTimer(name: string, durationSeconds: number): { success: boolean; timer?: CookWaveTimer; message: string } {
    const active = this.getActiveTimers().filter((t) => t.status !== 'completed');
    if (active.length >= TimerService.MAX_CONCURRENT_TIMERS) {
      return {
        success: false,
        message: `Maximum of ${TimerService.MAX_CONCURRENT_TIMERS} concurrent timers reached. Dismiss an existing timer first.`,
      };
    }

    const id = `timer-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newTimer: CookWaveTimer = {
      id,
      name: name.trim() || 'Kitchen Timer',
      totalSeconds: durationSeconds,
      remainingSeconds: durationSeconds,
      status: 'running',
      startedAt: Date.now(),
      lastUpdatedAt: Date.now(),
    };

    this.timers.set(id, newTimer);
    this.notify();

    feedbackEngine.trigger({
      type: 'TIMER_START',
      speakText: `Started ${newTimer.name} timer for ${this.formatDurationWords(durationSeconds)}`,
    });

    return {
      success: true,
      timer: newTimer,
      message: `Timer '${newTimer.name}' started for ${this.formatTime(durationSeconds)}`,
    };
  }

  public pauseTimer(identifier?: string): boolean {
    const timer = this.findTimer(identifier);
    if (!timer || timer.status !== 'running') return false;

    timer.status = 'paused';
    timer.lastUpdatedAt = Date.now();
    this.notify();

    feedbackEngine.trigger({
      type: 'ACTION_CONFIRM',
      speakText: `Paused ${timer.name} timer`,
    });
    return true;
  }

  public resumeTimer(identifier?: string): boolean {
    const timer = this.findTimer(identifier);
    if (!timer || timer.status !== 'paused') return false;

    timer.status = 'running';
    timer.lastUpdatedAt = Date.now();
    this.notify();

    feedbackEngine.trigger({
      type: 'ACTION_CONFIRM',
      speakText: `Resumed ${timer.name} timer`,
    });
    return true;
  }

  public dismissTimer(identifier?: string): boolean {
    const timer = this.findTimer(identifier);
    if (!timer) {
      // If no identifier provided, dismiss the first completed timer if one exists
      const completed = this.getAllTimers().find((t) => t.status === 'completed');
      if (completed) {
        this.timers.delete(completed.id);
        this.notify();
        feedbackEngine.trigger({
          type: 'ACTION_CONFIRM',
          speakText: `Dismissed ${completed.name} alert`,
        });
        return true;
      }
      return false;
    }

    this.timers.delete(timer.id);
    this.notify();

    feedbackEngine.trigger({
      type: 'ACTION_CONFIRM',
      speakText: `Dismissed ${timer.name}`,
    });
    return true;
  }

  private findTimer(identifier?: string): CookWaveTimer | undefined {
    if (!identifier) {
      // Return currently running or completed timer
      return (
        this.getAllTimers().find((t) => t.status === 'completed') ||
        this.getAllTimers().find((t) => t.status === 'running') ||
        this.getAllTimers()[0]
      );
    }

    const clean = identifier.toLowerCase().trim();
    return (
      this.timers.get(clean) ||
      this.getAllTimers().find((t) => t.name.toLowerCase().includes(clean))
    );
  }

  private startTicker() {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      const now = Date.now();
      let hasChanges = false;

      for (const timer of this.timers.values()) {
        if (timer.status === 'running') {
          const delta = Math.floor((now - timer.lastUpdatedAt) / 1000);
          if (delta >= 1) {
            timer.remainingSeconds = Math.max(0, timer.remainingSeconds - delta);
            timer.lastUpdatedAt = now;
            hasChanges = true;

            if (timer.remainingSeconds === 0) {
              timer.status = 'completed';
              this.onTimerExpired(timer);
            }
          }
        }
      }

      if (hasChanges) {
        this.notify();
      }
    }, 500);
  }

  private onTimerExpired(timer: CookWaveTimer) {
    feedbackEngine.trigger({
      type: 'TIMER_ALERT',
      speakText: `${timer.name} timer is done! Repeat, ${timer.name} timer is done!`,
    });
  }

  public formatTime(totalSeconds: number): string {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  public formatDurationWords(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0 && secs > 0) return `${mins} minutes and ${secs} seconds`;
    if (mins > 0) return `${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
    return `${secs} seconds`;
  }
}

export const timerService = new TimerService();
