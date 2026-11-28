import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Hand } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { HandTrackingState } from '../types/gesture';

interface GestureIndicatorProps {
  gestureState: HandTrackingState;
  enabled: boolean;
}

/**
 * Compact status pill showing whether air gestures are ready, a hand is in zone,
 * or a 1-second open-palm hold is in progress (FR-14).
 */
export const GestureIndicator: React.FC<GestureIndicatorProps> = ({
  gestureState,
  enabled,
}) => {
  if (!enabled) return null;

  const isDetected = gestureState.isHandDetected && gestureState.isInDetectionZone;
  const isHolding = gestureState.activeGesture === 'PALM_HOLD';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDetected ? colors.dark.gestureZone : 'rgba(255, 255, 255, 0.05)',
          borderColor: isDetected ? colors.dark.gestureActive : colors.dark.surfaceBorder,
        },
      ]}
    >
      <View style={styles.iconRow}>
        <Hand
          size={16}
          color={isDetected ? colors.dark.gestureActive : colors.dark.textMuted}
        />
        <Text
          style={[
            styles.text,
            { color: isDetected ? colors.dark.gestureActive : colors.dark.textMuted },
          ]}
        >
          {isDetected
            ? isHolding
              ? `PALM HOLD (${Math.round(gestureState.palmHoldProgress * 100)}%)`
              : 'HAND DETECTED'
            : 'AIR GESTURES READY'}
        </Text>
      </View>

      {isHolding && (
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(100, Math.round(gestureState.palmHoldProgress * 100))}%` },
            ]}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    alignSelf: 'center',
    marginVertical: 4,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginTop: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.dark.gestureActive,
  },
});
