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

export interface DidYouMeanOption {
  id: string;
  label: string;
  intent: VoiceIntent;
}

export interface RecognitionState {
  isListening: boolean;
  transcript: string;
  uncertaintyDetected: boolean;
  didYouMeanOptions: DidYouMeanOption[];
  lastError?: string;
}
