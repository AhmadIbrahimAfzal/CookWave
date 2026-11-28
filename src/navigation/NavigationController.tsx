import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowRightLeft, BookOpen, Clock, Settings, Utensils } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { touchTargets, isTablet } from '../constants/typography';

/** Top-level shallow navigation targets (Section 9.1). */
export type NavScreen = 'LIBRARY' | 'COOKING' | 'TIMERS' | 'CONVERSION' | 'SETTINGS';

interface NavigationControllerProps {
  currentScreen: NavScreen;
  onNavigate: (screen: NavScreen) => void;
  activeTimersCount: number;
  hasActiveRecipe: boolean;
}

/**
 * Shallow navigation bar (bottom bar on phones, side rail on tablets).
 * Keeps every primary tool within one tap using >=48dp touch targets.
 */
export const NavigationController: React.FC<NavigationControllerProps> = ({
  currentScreen,
  onNavigate,
  activeTimersCount,
  hasActiveRecipe,
}) => {
  const navItems = [
    {
      screen: 'LIBRARY' as NavScreen,
      label: 'Recipes',
      icon: <BookOpen size={22} color={currentScreen === 'LIBRARY' ? colors.dark.primary : colors.dark.textMuted} />,
    },
    {
      screen: 'COOKING' as NavScreen,
      label: 'Cooking',
      icon: <Utensils size={22} color={currentScreen === 'COOKING' ? colors.dark.primary : colors.dark.textMuted} />,
      badge: hasActiveRecipe ? 'ACTIVE' : undefined,
    },
    {
      screen: 'TIMERS' as NavScreen,
      label: 'Timers',
      icon: <Clock size={22} color={currentScreen === 'TIMERS' ? colors.dark.primary : colors.dark.textMuted} />,
      badge: activeTimersCount > 0 ? `${activeTimersCount}` : undefined,
    },
    {
      screen: 'CONVERSION' as NavScreen,
      label: 'Convert',
      icon: <ArrowRightLeft size={22} color={currentScreen === 'CONVERSION' ? colors.dark.primary : colors.dark.textMuted} />,
    },
    {
      screen: 'SETTINGS' as NavScreen,
      label: 'Settings',
      icon: <Settings size={22} color={currentScreen === 'SETTINGS' ? colors.dark.primary : colors.dark.textMuted} />,
    },
  ];

  return (
    <View style={isTablet ? styles.railContainer : styles.barContainer}>
      {navItems.map((item) => {
        const isActive = currentScreen === item.screen;
        return (
          <TouchableOpacity
            key={item.screen}
            activeOpacity={0.7}
            onPress={() => onNavigate(item.screen)}
            style={[
              styles.navItem,
              isActive && styles.navItemActive,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`${item.label} tab`}
          >
            <View style={styles.iconWrapper}>
              {item.icon}
              {item.badge && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.navLabel,
                { color: isActive ? colors.dark.primary : colors.dark.textMuted },
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  barContainer: {
    flexDirection: 'row',
    backgroundColor: colors.dark.surface,
    borderTopWidth: 2,
    borderTopColor: colors.dark.divider,
    height: 72,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  railContainer: {
    width: 90,
    backgroundColor: colors.dark.surface,
    borderRightWidth: 2,
    borderRightColor: colors.dark.divider,
    alignItems: 'center',
    paddingTop: 24,
    gap: 16,
  },
  navItem: {
    flex: 1,
    minHeight: touchTargets.minTouchSize, // >=48dp
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: 'rgba(255, 152, 0, 0.08)',
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: colors.dark.primary,
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.dark.primaryText,
  },
  navLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
});
