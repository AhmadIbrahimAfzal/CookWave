import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '../constants/colors';
import { touchTargets } from '../constants/typography';
import { feedbackEngine } from '../services/feedbackEngine';

export interface LargeButtonProps {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'standard' | 'large' | 'compact';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

/**
 * Coarse touch button meeting CookWave's >=48dp touch-target requirement (FR-38).
 * Triggers tactile/audio confirmation feedback on press.
 */
export const LargeButton: React.FC<LargeButtonProps> = ({
  label,
  onPress,
  icon,
  variant = 'primary',
  size = 'standard',
  disabled = false,
  loading = false,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const handlePress = () => {
    if (disabled || loading) return;
    feedbackEngine.trigger({ type: 'ACTION_CONFIRM' });
    onPress();
  };

  const getBackgroundColor = () => {
    if (disabled) return '#2A3142';
    switch (variant) {
      case 'primary':
        return colors.dark.primary;
      case 'secondary':
        return colors.dark.surfaceElevated;
      case 'danger':
        return colors.dark.timerAlert;
      case 'ghost':
        return 'transparent';
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.dark.textMuted;
    switch (variant) {
      case 'primary':
        return colors.dark.primaryText;
      case 'secondary':
        return colors.dark.textPrimary;
      case 'danger':
        return '#FFFFFF';
      case 'ghost':
        return colors.dark.primary;
    }
  };

  const getHeight = () => {
    switch (size) {
      case 'compact':
        return touchTargets.minTouchSize; // 48dp minimum (FR-38)
      case 'large':
        return touchTargets.heroTouchSize; // 64dp
      case 'standard':
      default:
        return touchTargets.preferredTouchSize; // 56dp
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={handlePress}
      disabled={disabled || loading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          minHeight: getHeight(),
          borderColor: variant === 'secondary' ? colors.dark.surfaceBorder : 'transparent',
          borderWidth: variant === 'secondary' ? 1.5 : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text
            style={[
              styles.text,
              {
                color: getTextColor(),
                fontSize: size === 'large' ? 20 : 18,
              },
              textStyle,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    minWidth: touchTargets.minTouchSize,
  },
  iconContainer: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
