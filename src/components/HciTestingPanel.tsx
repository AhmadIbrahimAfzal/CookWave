import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChevronDown, ChevronUp, FlaskConical } from 'lucide-react-native';
import { colors } from '../constants/colors';

interface HciTestingPanelProps {
  onSimulateSwipeRight: () => void;
  onSimulateSwipeLeft: () => void;
  onSimulatePalmHold: () => void;
  onSimulateVoiceCommand: (cmd: string) => void;
  onSimulateVoiceError: () => void;
}

/**
 * Collapsible Wizard-of-Oz evaluation toolbar (PRD Section 12.3).
 * Allows simulating air gestures, voice commands, and noisy fallbacks without hardware sensors.
 */
export const HciTestingPanel: React.FC<HciTestingPanelProps> = ({
  onSimulateSwipeRight,
  onSimulateSwipeLeft,
  onSimulatePalmHold,
  onSimulateVoiceCommand,
  onSimulateVoiceError,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setExpanded(!expanded)}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <FlaskConical size={16} color={colors.dark.primary} />
          <Text style={styles.title}>HCI WIZARD-OF-OZ & EVALUATION CONTROLS</Text>
        </View>
        {expanded ? (
          <ChevronDown size={18} color={colors.dark.textMuted} />
        ) : (
          <ChevronUp size={18} color={colors.dark.textMuted} />
        )}
      </TouchableOpacity>

      {expanded && (
        <View style={styles.body}>
          <Text style={styles.hint}>
            Phase 4/5 Evaluator Toolbar: Trigger air gestures & speech fallbacks to test HCI error recovery without physical kitchen sensors.
          </Text>

          {/* Gesture Simulator */}
          <Text style={styles.subTitle}>🖐️ SIMULATE AIR GESTURES</Text>
          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={onSimulateSwipeLeft}
              style={styles.simBtn}
            >
              <Text style={styles.simBtnText}>Swipe R→L (Prev)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSimulateSwipeRight}
              style={[styles.simBtn, styles.simBtnPrimary]}
            >
              <Text style={[styles.simBtnText, styles.simBtnTextPrimary]}>
                Swipe L→R (Next)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSimulatePalmHold}
              style={[styles.simBtn, styles.simBtnDanger]}
            >
              <Text style={[styles.simBtnText, styles.simBtnTextDanger]}>
                Hold Palm (1s)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Voice Command Simulator */}
          <Text style={[styles.subTitle, { marginTop: 12 }]}>
            🎙️ SIMULATE VOICE & ERROR RECOVERY
          </Text>
          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={() => onSimulateVoiceCommand('Next step')}
              style={styles.simBtn}
            >
              <Text style={styles.simBtnText}>"Next step"</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onSimulateVoiceCommand('Start timer pasta, 10 minutes')}
              style={styles.simBtn}
            >
              <Text style={styles.simBtnText}>"Start timer pasta 10m"</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onSimulateVoiceCommand('Convert 200 grams of flour to cups')}
              style={styles.simBtn}
            >
              <Text style={styles.simBtnText}>"Convert 200g flour"</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSimulateVoiceError}
              style={[styles.simBtn, styles.simBtnWarn]}
            >
              <Text style={[styles.simBtnText, styles.simBtnTextWarn]}>
                Simulate Noise / Fallback
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F1218',
    borderTopWidth: 2,
    borderTopColor: colors.dark.surfaceBorder,
    zIndex: 99,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  hint: {
    fontSize: 11,
    color: colors.dark.textMuted,
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.dark.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  simBtn: {
    backgroundColor: colors.dark.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
  },
  simBtnPrimary: {
    backgroundColor: 'rgba(255, 152, 0, 0.15)',
    borderColor: colors.dark.primary,
  },
  simBtnDanger: {
    backgroundColor: colors.dark.timerAlertBg,
    borderColor: colors.dark.timerAlert,
  },
  simBtnWarn: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: colors.dark.listening,
  },
  simBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.dark.textSecondary,
  },
  simBtnTextPrimary: {
    color: colors.dark.primary,
  },
  simBtnTextDanger: {
    color: colors.dark.timerAlert,
  },
  simBtnTextWarn: {
    color: colors.dark.listening,
  },
});
