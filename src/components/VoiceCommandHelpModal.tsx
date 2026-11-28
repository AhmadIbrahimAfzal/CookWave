import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { HelpCircle, Mic, X } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { VOICE_COMMAND_DEFINITIONS } from '../constants/voiceCommands';
import { LargeButton } from './LargeButton';

interface VoiceCommandHelpModalProps {
  visible: boolean;
  onClose: () => void;
  onSimulateCommand?: (cmd: string) => void;
}

/**
 * Interactive voice command cheatsheet and air-gesture quick guide.
 * Tapping any example chip triggers that command directly for fast discovery.
 */
export const VoiceCommandHelpModal: React.FC<VoiceCommandHelpModalProps> = ({
  visible,
  onClose,
  onSimulateCommand,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <HelpCircle size={24} color={colors.dark.primary} />
              <Text style={styles.title}>Hands-Free Voice Commands</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close voice command help"
            >
              <X size={20} color={colors.dark.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea}>
            <Text style={styles.intro}>
              Speak naturally while cooking. CookWave recognizes commands even with background kitchen noise or extractor fans.
            </Text>

            {VOICE_COMMAND_DEFINITIONS.map((def, idx) => (
              <View key={idx} style={styles.commandCard}>
                <View style={styles.cmdHeader}>
                  <Mic size={16} color={colors.dark.listening} />
                  <Text style={styles.cmdIntent}>{def.intent.replace('_', ' ')}</Text>
                </View>
                <Text style={styles.cmdDesc}>{def.description}</Text>

                <View style={styles.examplesRow}>
                  {def.examples.map((ex, eIdx) => (
                    <TouchableOpacity
                      key={eIdx}
                      onPress={() => {
                        if (onSimulateCommand) {
                          onSimulateCommand(ex.replace(/"/g, ''));
                          onClose();
                        }
                      }}
                      style={styles.exampleChip}
                    >
                      <Text style={styles.exampleText}>{ex}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}

            <View style={styles.gestureTipsCard}>
              <Text style={styles.gestureTipsTitle}>🖐️ AIR GESTURES QUICK GUIDE</Text>
              <Text style={styles.gestureTipsBody}>
                • Swipe Left-to-Right in air: Next Step{'\n'}
                • Swipe Right-to-Left in air: Previous Step{'\n'}
                • Open Palm Hold (~1s): Pause or Dismiss Timer Alarm
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <LargeButton label="Got It, Return to Kitchen" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.dark.overlay,
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: colors.dark.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 24,
    borderTopWidth: 2,
    borderTopColor: colors.dark.surfaceBorder,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.dark.divider,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.dark.textPrimary,
  },
  closeBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.dark.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollArea: {
    padding: 20,
  },
  intro: {
    fontSize: 14,
    color: colors.dark.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  commandCard: {
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
  },
  cmdHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  cmdIntent: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.dark.listening,
    letterSpacing: 0.5,
  },
  cmdDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.textPrimary,
    marginBottom: 8,
  },
  examplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  exampleChip: {
    backgroundColor: colors.dark.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
  },
  exampleText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark.primary,
  },
  gestureTipsCard: {
    backgroundColor: colors.dark.gestureZone,
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: colors.dark.gestureActive,
  },
  gestureTipsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.dark.gestureActive,
    marginBottom: 6,
  },
  gestureTipsBody: {
    fontSize: 13,
    color: colors.dark.textPrimary,
    lineHeight: 20,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
});
