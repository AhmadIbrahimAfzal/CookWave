import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HelpCircle, RefreshCw, X } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { DidYouMeanOption } from '../types/voice';
import { LargeButton } from './LargeButton';

interface DidYouMeanModalProps {
  visible: boolean;
  options: DidYouMeanOption[];
  rawTranscript: string;
  onSelectOption: (option: DidYouMeanOption) => void;
  onRetryVoice: () => void;
  onDismiss: () => void;
}

/**
 * Error-recovery dialog shown when voice input is ambiguous or noisy (FR-7).
 * Offers up to three coarse-touch command suggestions plus a retry button.
 */
export const DidYouMeanModal: React.FC<DidYouMeanModalProps> = ({
  visible,
  options,
  rawTranscript,
  onSelectOption,
  onRetryVoice,
  onDismiss,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <HelpCircle size={24} color={colors.dark.primary} />
              <Text style={styles.title}>I didn't quite catch that</Text>
            </View>
            <TouchableOpacity
              onPress={onDismiss}
              style={styles.closeBtn}
              accessibilityLabel="Dismiss suggestions"
            >
              <X size={20} color={colors.dark.textMuted} />
            </TouchableOpacity>
          </View>

          {rawTranscript ? (
            <Text style={styles.heardText}>
              Heard: <Text style={styles.heardQuote}>"{rawTranscript}"</Text>
            </Text>
          ) : null}

          <Text style={styles.promptText}>Did you mean one of these?</Text>

          {/* Up to 3 Candidates per FR-7 */}
          <View style={styles.optionsList}>
            {options.slice(0, 3).map((opt) => (
              <TouchableOpacity
                key={opt.id}
                activeOpacity={0.7}
                onPress={() => onSelectOption(opt)}
                style={styles.optionItem}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
              >
                <Text style={styles.optionLabel}>{opt.label}</Text>
                <View style={styles.selectBadge}>
                  <Text style={styles.selectBadgeText}>TAP TO DO</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.footerRow}>
            <LargeButton
              label="Try Speaking Again"
              icon={<RefreshCw size={18} color={colors.dark.primaryText} />}
              onPress={onRetryVoice}
              variant="primary"
              style={styles.retryBtn}
            />
            <LargeButton
              label="Cancel"
              onPress={onDismiss}
              variant="secondary"
              style={styles.cancelBtn}
            />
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: colors.dark.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: colors.dark.surfaceBorder,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitleRow: {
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
  heardText: {
    fontSize: 14,
    color: colors.dark.textMuted,
    marginBottom: 8,
  },
  heardQuote: {
    color: colors.dark.primary,
    fontStyle: 'italic',
    fontWeight: '700',
  },
  promptText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark.textSecondary,
    marginBottom: 16,
  },
  optionsList: {
    gap: 10,
    marginBottom: 20,
  },
  optionItem: {
    minHeight: 56, // >= 48dp coarse target
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  selectBadge: {
    backgroundColor: 'rgba(255, 152, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  selectBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.dark.primary,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  retryBtn: {
    flex: 2,
  },
  cancelBtn: {
    flex: 1,
  },
});
