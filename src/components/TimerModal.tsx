import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Bell, Clock, Pause, Play, Plus, X } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { typography } from '../constants/typography';
import { CookWaveTimer } from '../types/timer';
import { LargeButton } from './LargeButton';

interface TimerModalProps {
  visible: boolean;
  onClose: () => void;
  timers: CookWaveTimer[];
  onStartTimer: (name: string, durationSeconds: number) => { success: boolean; message: string };
  onPauseTimer: (id: string) => void;
  onResumeTimer: (id: string) => void;
  onDismissTimer: (id: string) => void;
  formatTime: (seconds: number) => string;
}

/**
 * Full-screen bottom-sheet modal for managing active timers and starting preset countdowns.
 */
export const TimerModal: React.FC<TimerModalProps> = ({
  visible,
  onClose,
  timers,
  onStartTimer,
  onPauseTimer,
  onResumeTimer,
  onDismissTimer,
  formatTime,
}) => {
  const [customName, setCustomName] = useState('');
  const [selectedMins, setSelectedMins] = useState(5);
  const [errorMsg, setErrorMsg] = useState('');

  const PRESETS = [1, 3, 5, 10, 15, 20, 25, 30];

  const handleCreateTimer = () => {
    setErrorMsg('');
    const name = customName.trim() || `Timer ${selectedMins}m`;
    const res = onStartTimer(name, selectedMins * 60);
    if (res.success) {
      setCustomName('');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Clock size={24} color={colors.dark.primary} />
              <Text style={styles.title}>Kitchen Timers</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close timers"
            >
              <X size={24} color={colors.dark.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea}>
            {/* Active Timers List */}
            <Text style={styles.sectionHeader}>
              ACTIVE TIMERS ({timers.length}/4)
            </Text>

            {timers.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No active timers running.</Text>
                <Text style={styles.emptySubtext}>
                  Say "Start timer pasta, 10 minutes" or tap below.
                </Text>
              </View>
            ) : (
              timers.map((timer) => {
                const isDone = timer.status === 'completed';
                const isPaused = timer.status === 'paused';

                return (
                  <View
                    key={timer.id}
                    style={[
                      styles.timerRow,
                      {
                        backgroundColor: isDone
                          ? colors.dark.timerAlertBg
                          : colors.dark.surfaceElevated,
                        borderColor: isDone
                          ? colors.dark.timerAlert
                          : colors.dark.surfaceBorder,
                      },
                    ]}
                  >
                    <View style={styles.timerRowLeft}>
                      {isDone && <Bell size={20} color={colors.dark.timerAlert} />}
                      <Text
                        style={[
                          styles.timerRowName,
                          { color: isDone ? colors.dark.timerAlert : colors.dark.textPrimary },
                        ]}
                      >
                        {timer.name}
                      </Text>
                    </View>

                    {/* Right-aligned huge numerals (FR-17) */}
                    <Text
                      style={[
                        typography.timerDisplay,
                        styles.timerDigits,
                        {
                          color: isDone
                            ? colors.dark.timerAlert
                            : isPaused
                            ? colors.dark.textMuted
                            : colors.dark.timerActive,
                        },
                      ]}
                    >
                      {isDone ? 'DONE' : formatTime(timer.remainingSeconds)}
                    </Text>

                    <View style={styles.rowActions}>
                      {!isDone && (
                        <TouchableOpacity
                          onPress={() =>
                            isPaused ? onResumeTimer(timer.id) : onPauseTimer(timer.id)
                          }
                          style={styles.actionCircle}
                          accessibilityLabel={isPaused ? `Resume ${timer.name}` : `Pause ${timer.name}`}
                        >
                          {isPaused ? (
                            <Play size={20} color="#FFFFFF" />
                          ) : (
                            <Pause size={20} color="#FFFFFF" />
                          )}
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        onPress={() => onDismissTimer(timer.id)}
                        style={[
                          styles.actionCircle,
                          isDone && { backgroundColor: colors.dark.timerAlert },
                        ]}
                        accessibilityLabel={`Dismiss ${timer.name}`}
                      >
                        <X size={20} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}

            {/* Quick Add Timer Section */}
            <View style={styles.createCard}>
              <Text style={styles.sectionHeader}>START QUICK TIMER</Text>

              {errorMsg ? (
                <Text style={styles.errorBanner}>{errorMsg}</Text>
              ) : null}

              <TextInput
                value={customName}
                onChangeText={setCustomName}
                placeholder="Timer name (e.g. Boil pasta, Bake crust)"
                placeholderTextColor={colors.dark.textMuted}
                style={styles.input}
              />

              {/* Preset buttons */}
              <View style={styles.presetGrid}>
                {PRESETS.map((mins) => (
                  <TouchableOpacity
                    key={mins}
                    onPress={() => setSelectedMins(mins)}
                    style={[
                      styles.presetBtn,
                      selectedMins === mins && styles.presetBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        selectedMins === mins && styles.presetTextActive,
                      ]}
                    >
                      {mins}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <LargeButton
                label={`Start ${selectedMins} Min Timer`}
                icon={<Plus size={20} color={colors.dark.primaryText} />}
                onPress={handleCreateTimer}
                style={styles.startBtn}
              />
            </View>
          </ScrollView>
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
  modalCard: {
    backgroundColor: colors.dark.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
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
    fontSize: 22,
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
  sectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 1,
    marginBottom: 12,
  },
  emptyState: {
    padding: 24,
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark.textPrimary,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.dark.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 12,
  },
  timerRowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerRowName: {
    fontSize: 18,
    fontWeight: '700',
  },
  timerDigits: {
    fontSize: 34,
    marginRight: 16,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createCard: {
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 18,
    padding: 16,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
  },
  errorBanner: {
    backgroundColor: colors.dark.errorBg,
    color: colors.dark.error,
    padding: 10,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
    backgroundColor: colors.dark.background,
    color: colors.dark.textPrimary,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
    marginBottom: 12,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  presetBtn: {
    flex: 1,
    minWidth: 64,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.dark.background,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
    alignItems: 'center',
  },
  presetBtnActive: {
    backgroundColor: colors.dark.primary,
    borderColor: colors.dark.primary,
  },
  presetText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.dark.textSecondary,
  },
  presetTextActive: {
    color: colors.dark.primaryText,
  },
  startBtn: {
    marginTop: 4,
  },
});
