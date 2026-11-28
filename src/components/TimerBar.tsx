import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Bell, Clock, Pause, Play, X } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { CookWaveTimer } from '../types/timer';

interface TimerBarProps {
  timers: CookWaveTimer[];
  onOpenTimerModal: () => void;
  onPauseTimer: (id: string) => void;
  onResumeTimer: (id: string) => void;
  onDismissTimer: (id: string) => void;
  formatTime: (seconds: number) => string;
}

/**
 * Top banner showing up to 4 concurrent active/expired kitchen timers at a glance (FR-17).
 */
export const TimerBar: React.FC<TimerBarProps> = ({
  timers,
  onOpenTimerModal,
  onPauseTimer,
  onResumeTimer,
  onDismissTimer,
  formatTime,
}) => {
  if (timers.length === 0) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onOpenTimerModal}
        style={styles.headerRow}
      >
        <View style={styles.headerLeft}>
          <Clock size={16} color={colors.dark.primary} />
          <Text style={styles.headerTitle}>
            ACTIVE TIMERS ({timers.length}/4)
          </Text>
        </View>
        <Text style={styles.tapToManage}>TAP TO MANAGE</Text>
      </TouchableOpacity>

      <View style={styles.timersRow}>
        {timers.map((timer) => {
          const isDone = timer.status === 'completed';
          const isPaused = timer.status === 'paused';

          return (
            <View
              key={timer.id}
              style={[
                styles.timerCard,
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
              <View style={styles.timerInfo}>
                <View style={styles.nameRow}>
                  {isDone && <Bell size={14} color={colors.dark.timerAlert} />}
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.timerName,
                      { color: isDone ? colors.dark.timerAlert : colors.dark.textPrimary },
                    ]}
                  >
                    {timer.name}
                  </Text>
                </View>
                <Text
                  style={[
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
                  {isDone ? 'DONE!' : formatTime(timer.remainingSeconds)}
                </Text>
              </View>

              <View style={styles.controlsRow}>
                {isDone ? (
                  <TouchableOpacity
                    onPress={() => onDismissTimer(timer.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.actionBtnDismiss}
                    accessibilityLabel={`Dismiss ${timer.name} alert`}
                  >
                    <X size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                ) : (
                  <>
                    <TouchableOpacity
                      onPress={() =>
                        isPaused ? onResumeTimer(timer.id) : onPauseTimer(timer.id)
                      }
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={styles.actionBtn}
                      accessibilityLabel={isPaused ? `Resume ${timer.name}` : `Pause ${timer.name}`}
                    >
                      {isPaused ? (
                        <Play size={14} color={colors.dark.textPrimary} />
                      ) : (
                        <Pause size={14} color={colors.dark.textPrimary} />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onDismissTimer(timer.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={styles.actionBtn}
                      accessibilityLabel={`Dismiss ${timer.name}`}
                    >
                      <X size={14} color={colors.dark.textMuted} />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.dark.divider,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
  },
  tapToManage: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.dark.textMuted,
  },
  timersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timerCard: {
    flex: 1,
    minWidth: 140,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  timerInfo: {
    flex: 1,
    marginRight: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerName: {
    fontSize: 12,
    fontWeight: '700',
  },
  timerDigits: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnDismiss: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.dark.timerAlert,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
