import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { FeedbackEvent, FeedbackType } from '../types/feedback';
import { UserPreferences } from '../types/preferences';

/**
 * CookWave Triple Feedback Confirmation Engine (Visual, Audio, Haptic)
 * Every core action triggers synchronized visual cues, audio tones/readouts, and distinct vibrations (FR-32).
 */
class FeedbackEngine {
  private preferences: UserPreferences = {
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

  /** Update runtime preferences so audio/haptic toggles take effect immediately. */
  public updatePreferences(prefs: Partial<UserPreferences>) {
    this.preferences = { ...this.preferences, ...prefs };
  }

  /**
   * Main dispatch for multimodal feedback (haptics, chimes, and optional TTS).
   */
  public async trigger(event: FeedbackEvent): Promise<void> {
    const promises: Promise<void>[] = [];

    if (this.preferences.hapticsEnabled) {
      promises.push(this.triggerHaptic(event.type));
    }

    if (this.preferences.audioChimesEnabled) {
      this.playChime(event.type);
    }

    if (this.preferences.speechReadoutEnabled && event.speakText) {
      this.speak(event.speakText);
    }

    await Promise.all(promises);
  }

  /**
   * Haptic vibration patterns based on interaction type
   */
  private async triggerHaptic(type: FeedbackType): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        if ('vibrate' in navigator) {
          switch (type) {
            case 'ACTION_CONFIRM':
              navigator.vibrate(30);
              break;
            case 'STEP_NEXT':
            case 'STEP_PREV':
              navigator.vibrate([40, 30, 40]);
              break;
            case 'TIMER_START':
              navigator.vibrate([60, 40, 80]);
              break;
            case 'TIMER_ALERT':
              navigator.vibrate([200, 100, 200, 100, 400]);
              break;
            case 'ERROR_SWEEP':
              navigator.vibrate([100, 50, 100]);
              break;
          }
        }
        return;
      }

      switch (type) {
        case 'ACTION_CONFIRM':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'STEP_NEXT':
        case 'STEP_PREV':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'TIMER_START':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'TIMER_ALERT':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          Vibration.vibrate([0, 400, 200, 400, 200, 400]);
          break;
        case 'ERROR_SWEEP':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'WAKE_ACTIVE':
          await Haptics.selectionAsync();
          break;
      }
    } catch {
      // Fallback standard vibration
      Vibration.vibrate(50);
    }
  }

  /**
   * Subtle synthesizer / chime playback
   */
  private playChime(type: FeedbackType) {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        switch (type) {
          case 'ACTION_CONFIRM':
            osc.frequency.setValueAtTime(523.25, now); // C5
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
            break;
          case 'STEP_NEXT':
            osc.frequency.setValueAtTime(440, now); // A4
            osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12); // E5
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
            break;
          case 'STEP_PREV':
            osc.frequency.setValueAtTime(659.25, now);
            osc.frequency.exponentialRampToValueAtTime(440, now + 0.12);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
            break;
          case 'TIMER_START':
            osc.frequency.setValueAtTime(587.33, now); // D5
            osc.frequency.setValueAtTime(880, now + 0.08); // A5
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
            break;
          case 'TIMER_ALERT':
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.setValueAtTime(1046.5, now + 0.15);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            osc.start(now);
            osc.stop(now + 0.4);
            break;
          case 'ERROR_SWEEP':
            osc.frequency.setValueAtTime(329.63, now); // E4
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.2); // A3
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
            break;
        }
      } catch {
        // AudioContext not permitted or muted
      }
    }
  }

  /** Read text aloud via Expo Speech, interrupting any active utterance first. */
  public speak(text: string) {
    if (!this.preferences.speechReadoutEnabled) return;

    try {
      Speech.stop();
      Speech.speak(text, {
        rate: this.preferences.speechRate,
        pitch: 1.0,
      });
    } catch {
      // Speech service fallback
    }
  }

  /** Stop any in-progress TTS readout. */
  public stopSpeaking() {
    try {
      Speech.stop();
    } catch {
      // ignore
    }
  }
}

export const feedbackEngine = new FeedbackEngine();
