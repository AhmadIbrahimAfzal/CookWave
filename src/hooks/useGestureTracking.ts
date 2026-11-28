import { useCallback, useEffect, useRef, useState } from 'react';
import { GestureType, HandTrackingState } from '../types/gesture';

interface GestureOptions {
  enabled: boolean;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  onPalmHold: () => void;
}

// Minimum delay between swipe triggers to prevent double navigation.
const SWIPE_COOLDOWN_MS = 800;

/**
 * Manages contactless air gesture state, swipe debouncing, and 1-second palm holds.
 * Stage 1 drives these transitions via the HCI testing panel; Stage 2 binds camera frames.
 */
export function useGestureTracking(options: GestureOptions) {
  const [state, setState] = useState<HandTrackingState>({
    isHandDetected: false,
    isInDetectionZone: false,
    activeGesture: 'NONE',
    palmHoldProgress: 0,
    lastGestureTimestamp: 0,
  });

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const lastGestureTimeRef = useRef<number>(0);
  const palmHoldIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clean up any active intervals/timeouts when the component unmounts.
  useEffect(() => {
    return () => {
      if (palmHoldIntervalRef.current) clearInterval(palmHoldIntervalRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  /** Trigger a debounced horizontal air swipe (left-to-right or right-to-left). */
  const triggerSwipe = useCallback((direction: 'LEFT_TO_RIGHT' | 'RIGHT_TO_LEFT') => {
    const opts = optionsRef.current;
    if (!opts.enabled) return;

    const now = Date.now();
    if (now - lastGestureTimeRef.current < SWIPE_COOLDOWN_MS) return;

    lastGestureTimeRef.current = now;
    const gestureType: GestureType =
      direction === 'LEFT_TO_RIGHT' ? 'SWIPE_RIGHT' : 'SWIPE_LEFT';

    setState((prev) => ({
      ...prev,
      isHandDetected: true,
      isInDetectionZone: true,
      activeGesture: gestureType,
      lastGestureTimestamp: now,
    }));

    if (direction === 'LEFT_TO_RIGHT') {
      opts.onSwipeNext();
    } else {
      opts.onSwipePrev();
    }

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, activeGesture: 'NONE' }));
    }, 500);
  }, []);

  /** Start a ~1 second open-palm hold to pause or dismiss active timers (FR-11). */
  const startPalmHold = useCallback(() => {
    if (!optionsRef.current.enabled) return;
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
        if (palmHoldIntervalRef.current) {
          clearInterval(palmHoldIntervalRef.current);
          palmHoldIntervalRef.current = null;
        }
        optionsRef.current.onPalmHold();
        setState((prev) => ({
          ...prev,
          palmHoldProgress: 1.0,
          activeGesture: 'NONE',
          lastGestureTimestamp: Date.now(),
        }));

        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        resetTimerRef.current = setTimeout(() => {
          setState((prev) => ({ ...prev, palmHoldProgress: 0 }));
        }, 600);
      } else {
        setState((prev) => ({ ...prev, palmHoldProgress: Math.min(1.0, progress) }));
      }
    }, 150);
  }, []);

  /** Cancel an in-progress palm hold if the hand leaves the detection zone early. */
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

  /** Update hand-in-zone visibility for future camera frame processors. */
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
