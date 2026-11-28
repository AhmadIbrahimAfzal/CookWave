/** Canonical voice intent identifiers supported by the command dispatcher. */
export type VoiceIntentType =
  | 'NEXT_STEP'
  | 'PREV_STEP'
  | 'READ_STEP'
  | 'REPEAT_STEP'
  | 'GO_TO_STEP'
  | 'START_TIMER'
  | 'PAUSE_TIMER'
  | 'DISMISS_TIMER'
  | 'CHECK_TIMERS'
  | 'REPEAT_TIMERS'
  | 'CONVERT_UNITS'
  | 'STOP_LISTENING'
  | 'HELP'
  | 'UNDO';

/** Structured intent extracted from a raw voice transcript. */
export interface VoiceIntent {
  type: VoiceIntentType;
  rawTranscript: string;
  confidence: number;
  params?: {
    stepNumber?: number;
    timerName?: string;
    durationMinutes?: number;
    durationSeconds?: number;
    amount?: number;
    fromUnit?: string;
    toUnit?: string;
    ingredient?: string;
  };
}

/** Fallback suggestion shown in the "Did you mean?" modal for noisy speech. */
export interface DidYouMeanOption {
  id: string;
  label: string;
  intent: VoiceIntent;
}

/** Reactive voice recognition state exposed to the UI. */
export interface RecognitionState {
  isListening: boolean;
  transcript: string;
  uncertaintyDetected: boolean;
  didYouMeanOptions: DidYouMeanOption[];
  lastError?: string;
}
