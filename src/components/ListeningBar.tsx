import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Mic, MicOff } from 'lucide-react-native';
import { colors } from '../constants/colors';

interface ListeningBarProps {
  isListening: boolean;
  transcript: string;
  onToggleListening: () => void;
}

/**
 * Persistent top microphone bar indicating active voice listening and latest transcript (FR-6).
 */
export const ListeningBar: React.FC<ListeningBarProps> = ({
  isListening,
  transcript,
  onToggleListening,
}) => {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!isListening) return;
    const interval = setInterval(() => {
      setPulse((prev) => !prev);
    }, 700);
    return () => clearInterval(interval);
  }, [isListening]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onToggleListening}
      style={[
        styles.container,
        {
          backgroundColor: isListening ? colors.dark.listeningBg : colors.dark.surfaceElevated,
          borderColor: isListening ? colors.dark.listening : colors.dark.surfaceBorder,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={isListening ? 'Microphone listening. Tap to pause.' : 'Microphone paused. Tap to listen.'}
    >
      <View
        style={[
          styles.indicatorDot,
          {
            backgroundColor: isListening ? colors.dark.listening : colors.dark.textMuted,
            transform: [{ scale: isListening && pulse ? 1.25 : 1.0 }],
          },
        ]}
      >
        {isListening ? (
          <Mic size={16} color="#FFFFFF" />
        ) : (
          <MicOff size={16} color="#FFFFFF" />
        )}
      </View>

      <View style={styles.textWrapper}>
        <Text
          numberOfLines={1}
          style={[
            styles.statusTitle,
            { color: isListening ? colors.dark.listening : colors.dark.textMuted },
          ]}
        >
          {isListening ? 'COOKWAVE LISTENING' : 'VOICE PAUSED'}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.transcriptText,
            { color: isListening ? colors.dark.textPrimary : colors.dark.textSecondary },
          ]}
        >
          {transcript
            ? `"${transcript}"`
            : isListening
            ? 'Say "Next step", "Start timer", "Read step"...'
            : 'Tap mic or say wake command to activate'}
        </Text>
      </View>

      <View style={styles.badge}>
        <Text style={[styles.badgeText, { color: isListening ? colors.dark.listening : colors.dark.textMuted }]}>
          {isListening ? 'MIC ACTIVE' : 'TAP TO MIC'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 2,
    minHeight: 52,
  },
  indicatorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  statusTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  transcriptText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
