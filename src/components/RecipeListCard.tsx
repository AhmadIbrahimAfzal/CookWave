import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChefHat, Clock, Flame, Users } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { Recipe } from '../types/recipe';
import { LargeButton } from './LargeButton';

interface RecipeListCardProps {
  recipe: Recipe;
  onSelectRecipe: (recipe: Recipe) => void;
}

/**
 * Glanceable recipe card in the library catalog with coarse tap target to enter cooking mode.
 */
export const RecipeListCard: React.FC<RecipeListCardProps> = ({
  recipe,
  onSelectRecipe,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelectRecipe(recipe)}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open recipe: ${recipe.title}`}
    >
      <View style={styles.topRow}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{recipe.category.toUpperCase()}</Text>
        </View>
        <View style={styles.difficultyBadge}>
          <Flame size={14} color={colors.dark.primary} />
          <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
        </View>
      </View>

      <Text style={styles.title}>{recipe.title}</Text>
      <Text numberOfLines={2} style={styles.summary}>
        {recipe.summary}
      </Text>

      {/* Meta Specs: Prep, Cook, Servings, Steps */}
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Clock size={16} color={colors.dark.textMuted} />
          <Text style={styles.metaText}>{recipe.cookTimeMinutes}m cook</Text>
        </View>
        <View style={styles.metaItem}>
          <Users size={16} color={colors.dark.textMuted} />
          <Text style={styles.metaText}>{recipe.servings} servings</Text>
        </View>
        <View style={styles.metaItem}>
          <ChefHat size={16} color={colors.dark.textMuted} />
          <Text style={styles.metaText}>{recipe.steps.length} steps</Text>
        </View>
      </View>

      <LargeButton
        label="Start Cooking Hands-Free"
        onPress={() => onSelectRecipe(recipe)}
        size="compact"
        style={styles.startBtn}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.dark.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.dark.surfaceBorder,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: 'rgba(255, 152, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.dark.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.dark.textSecondary,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.dark.textPrimary,
    marginBottom: 6,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.dark.textSecondary,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: colors.dark.divider,
    paddingTop: 12,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark.textMuted,
  },
  startBtn: {
    width: '100%',
  },
});
