export type FeedbackType =
  | 'ACTION_CONFIRM' // short pleasant tone + light haptic
  | 'STEP_NEXT'       // ascending two-tone + medium haptic
  | 'STEP_PREV'       // descending two-tone + medium haptic
  | 'TIMER_START'     // brisk confirmation chime + double haptic
  | 'TIMER_ALERT'     // persistent prominent chime + repeating strong haptic
  | 'ERROR_SWEEP'     // low gentle sweep + error vibration
  | 'WAKE_ACTIVE';    // subtle activation tone

export interface FeedbackEvent {
  type: FeedbackType;
  message?: string;
  speakText?: string;
}
