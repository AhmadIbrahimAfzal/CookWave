import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Check,
  Hand,
  Shield,
  Smartphone,
  Volume2,
  Zap,
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { UserPreferences } from '../types/preferences';

interface SettingsViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
}

/**
 * Multimodal preferences screen allowing users to toggle gesture, TTS, chime,
 * and haptic settings in Guest Mode (FR-29, FR-31, FR-32).
 */
export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  onUpdatePreferences,
}) => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>CookWave Preferences</Text>
      <Text style={styles.subtitle}>
        Tailor multimodal inputs for your kitchen environment. Settings are saved locally on your device (Guest Mode).
      </Text>

      {/* Measurement System */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>MEASUREMENT UNITS</Text>
        <View style={styles.radioRow}>
          <TouchableOpacity
            onPress={() => onUpdatePreferences({ measurementSystem: 'metric' })}
            style={[
              styles.radioBtn,
              preferences.measurementSystem === 'metric' && styles.radioBtnActive,
            ]}
          >
            <Text
              style={[
                styles.radioText,
                preferences.measurementSystem === 'metric' && styles.radioTextActive,
              ]}
            >
              Metric (grams, ml)
            </Text>
            {preferences.measurementSystem === 'metric' && (
              <Check size={16} color={colors.dark.primaryText} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onUpdatePreferences({ measurementSystem: 'imperial' })}
            style={[
              styles.radioBtn,
              preferences.measurementSystem === 'imperial' && styles.radioBtnActive,
            ]}
          >
            <Text
              style={[
                styles.radioText,
                preferences.measurementSystem === 'imperial' && styles.radioTextActive,
              ]}
            >
              Imperial (cups, oz)
            </Text>
            {preferences.measurementSystem === 'imperial' && (
              <Check size={16} color={colors.dark.primaryText} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Multimodal Toggles */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>MULTIMODAL CONTROLS</Text>

        {/* Gesture Control Toggle */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <Hand size={20} color={colors.dark.gestureActive} />
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleLabel}>Air Gesture Control</Text>
              <Text style={styles.toggleSub}>
                Contactless swipes & palm holds via front camera (FR-13)
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.gestureControlEnabled}
            onValueChange={(val) => onUpdatePreferences({ gestureControlEnabled: val })}
            trackColor={{ false: '#3A3F4D', true: colors.dark.primary }}
          />
        </View>

        {/* Speech Readout Toggle */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <Volume2 size={20} color={colors.dark.listening} />
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleLabel}>Spoken Instructions (TTS)</Text>
              <Text style={styles.toggleSub}>
                Read instructions aloud on request and step change (FR-8)
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.speechReadoutEnabled}
            onValueChange={(val) => onUpdatePreferences({ speechReadoutEnabled: val })}
            trackColor={{ false: '#3A3F4D', true: colors.dark.primary }}
          />
        </View>

        {/* Audio Chimes Toggle */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <Zap size={20} color={colors.dark.timerActive} />
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleLabel}>Confirmation Audio Chimes</Text>
              <Text style={styles.toggleSub}>
                Pleasant tones confirming executed commands (FR-32)
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.audioChimesEnabled}
            onValueChange={(val) => onUpdatePreferences({ audioChimesEnabled: val })}
            trackColor={{ false: '#3A3F4D', true: colors.dark.primary }}
          />
        </View>

        {/* Haptics Toggle */}
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <Smartphone size={20} color={colors.dark.primary} />
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleLabel}>Haptic Feedback</Text>
              <Text style={styles.toggleSub}>
                Distinct vibration patterns for kitchen awareness (FR-32)
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.hapticsEnabled}
            onValueChange={(val) => onUpdatePreferences({ hapticsEnabled: val })}
            trackColor={{ false: '#3A3F4D', true: colors.dark.primary }}
          />
        </View>
      </View>

      {/* Legibility & Privacy Info */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Shield size={18} color={colors.dark.success} />
          <Text style={styles.infoTitle}>Privacy & On-Device Processing</Text>
        </View>
        <Text style={styles.infoBody}>
          Per NFR-7 & NFR-8, camera frames and voice audio are processed strictly on-device. No kitchen video or audio is ever recorded, stored, or transmitted.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.dark.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.dark.textMuted,
    lineHeight: 20,
    marginBottom: 20,
  },
  sectionCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.dark.surfaceBorder,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
    marginBottom: 14,
  },
  radioRow: {
    flexDirection: 'row',
    gap: 10,
  },
  radioBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.dark.surfaceElevated,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
    minHeight: 52,
  },
  radioBtnActive: {
    backgroundColor: colors.dark.primary,
    borderColor: colors.dark.primary,
  },
  radioText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark.textSecondary,
  },
  radioTextActive: {
    color: colors.dark.primaryText,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.divider,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  toggleTextCol: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark.textPrimary,
  },
  toggleSub: {
    fontSize: 12,
    color: colors.dark.textMuted,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.dark.success,
  },
  infoBody: {
    fontSize: 13,
    color: colors.dark.textSecondary,
    lineHeight: 18,
  },
});
