import { useEffect, useState } from 'react';
import { CookWaveTimer } from '../types/timer';
import { timerService } from '../services/timerService';

export function useCookWaveTimers() {
  const [timers, setTimers] = useState<CookWaveTimer[]>([]);

  useEffect(() => {
    const unsubscribe = timerService.subscribe((updatedTimers) => {
      setTimers([...updatedTimers]);
    });
    return unsubscribe;
  }, []);

  const activeTimers = timers.filter((t) => t.status !== 'dismissed');
  const runningTimers = timers.filter((t) => t.status === 'running');
  const completedTimers = timers.filter((t) => t.status === 'completed');

  return {
    timers,
    activeTimers,
    runningTimers,
    completedTimers,
    startTimer: (name: string, seconds: number) => timerService.startTimer(name, seconds),
    pauseTimer: (id?: string) => timerService.pauseTimer(id),
    resumeTimer: (id?: string) => timerService.resumeTimer(id),
    dismissTimer: (id?: string) => timerService.dismissTimer(id),
    formatTime: (seconds: number) => timerService.formatTime(seconds),
    formatDurationWords: (seconds: number) => timerService.formatDurationWords(seconds),
  };
}
