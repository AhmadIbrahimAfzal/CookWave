/** Contactless air gestures supported by the hand-tracking controller. */
export type GestureType = 'SWIPE_LEFT' | 'SWIPE_RIGHT' | 'PALM_HOLD' | 'NONE';

/** Live tracking state displayed by the gesture indicator pill. */
export interface HandTrackingState {
  isHandDetected: boolean;
  isInDetectionZone: boolean;
  activeGesture: GestureType;
  palmHoldProgress: number; // 0.0 to 1.0 (triggers at 1.0 after ~1 second)
  lastGestureTimestamp: number;
}
