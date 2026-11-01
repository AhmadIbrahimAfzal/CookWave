import { useCallback, useRef, useState } from 'react';
import { GestureType, HandTrackingState } from '../types/gesture';

interface GestureOptions {
  enabled: boolean;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  onPalmHold: () => void;
}

export function useGestureTracking(options: GestureOptions) {
  const [state, setState] = useState<HandTrackingState>({
    isHandDetected: false,
    isInDetectionZone: false,
    activeGesture: 'NONE',
    palmHoldProgress: 0,
    lastGestureTimestamp: 0,
  });

  const lastGestureTimeRef = useRef<number>(0);
  const palmHoldIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const SWIPE_COOLDOWN_MS = 800; // prevent repeated double swipes

  // Trigger Air Swipe
  const triggerSwipe = useCallback(
    (direction: 'LEFT_TO_RIGHT' | 'RIGHT_TO_LEFT') => {
      if (!options.enabled) return;
      const now = Date.now();
      if (now - lastGestureTimeRef.current < SWIPE_COOLDOWN_MS) return;

      lastGestureTimeRef.current = now;
      const gestureType: GestureType = direction === 'LEFT_TO_RIGHT' ? 'SWIPE_RIGHT' : 'SWIPE_LEFT';

      setState((prev) => ({
        ...prev,
        isHandDetected: true,
        isInDetectionZone: true,
        activeGesture: gestureType,
        lastGestureTimestamp: now,
      }));

      if (direction === 'LEFT_TO_RIGHT') {
        options.onSwipeNext();
      } else {
        options.onSwipePrev();
      }

      setTimeout(() => {
        setState((prev) => ({ ...prev, activeGesture: 'NONE' }));
      }, 500);
    },
    [options]
  );

  // Start Open Palm Hold (~1 second requirement per FR-11)
  const startPalmHold = useCallback(() => {
    if (!options.enabled) return;
    if (palmHoldIntervalRef.current) clearInterval(palmHoldIntervalRef.current);

    setState((prev) => ({
      ...prev,
      isHandDetected: true,
      isInDetectionZone: true,
      activeGesture: 'PALM_HOLD',
      palmHoldProgress: 0.1,
    }));

    let progress = 0.1;
    palmHoldIntervalRef.current = setInterval(() => {
      progress += 0.15;
      if (progress >= 1.0) {
        if (palmHoldIntervalRef.current) clearInterval(palmHoldIntervalRef.current);
        options.onPalmHold();
        setState((prev) => ({
          ...prev,
          palmHoldProgress: 1.0,
          activeGesture: 'NONE',
          lastGestureTimestamp: Date.now(),
        }));
        setTimeout(() => {
          setState((prev) => ({ ...prev, palmHoldProgress: 0 }));
        }, 600);
      } else {
        setState((prev) => ({ ...prev, palmHoldProgress: Math.min(1.0, progress) }));
      }
    }, 150);
  }, [options]);

  const cancelPalmHold = useCallback(() => {
    if (palmHoldIntervalRef.current) {
      clearInterval(palmHoldIntervalRef.current);
      palmHoldIntervalRef.current = null;
    }
    setState((prev) => ({
      ...prev,
      activeGesture: 'NONE',
      palmHoldProgress: 0,
    }));
  }, []);

  const setHandDetected = useCallback((detected: boolean, inZone: boolean = true) => {
    setState((prev) => ({
      ...prev,
      isHandDetected: detected,
      isInDetectionZone: detected && inZone,
      ...(detected ? {} : { activeGesture: 'NONE', palmHoldProgress: 0 }),
    }));
  }, []);

  return {
    gestureState: state,
    triggerSwipe,
    startPalmHold,
    cancelPalmHold,
    setHandDetected,
  };
}
