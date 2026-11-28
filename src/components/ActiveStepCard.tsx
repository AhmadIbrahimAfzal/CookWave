import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { typography, touchTargets, isTablet } from '../constants/typography';
import { Recipe, RecipeStep } from '../types/recipe';
import { LargeButton } from './LargeButton';

interface ActiveStepCardProps {
  recipe: Recipe;
  currentStepIndex: number;
  onNextStep: () => void;
  onPrevStep: () => void;
  onJumpToStep: (stepIndex: number) => void;
  onReadStepAloud: () => void;
  onStartInlineTimer: (name: string, durationSeconds: number) => void;
  onUndoLastAction?: () => void;
  canUndo?: boolean;
}

/**
 * Single-step focused recipe card designed for 4–6 foot kitchen legibility (FR-1, FR-36).
 * Combines step progress dots, highlighted ingredients, inline timers, and coarse navigation buttons.
 */
export const ActiveStepCard: React.FC<ActiveStepCardProps> = ({
  recipe,
  currentStepIndex,
  onNextStep,
  onPrevStep,
  onJumpToStep,
  onReadStepAloud,
  onStartInlineTimer,
  onUndoLastAction,
  canUndo = false,
}) => {
  const currentStep: RecipeStep = recipe.steps[currentStepIndex] || recipe.steps[0];
  const totalSteps = recipe.steps.length;
  const progressPercent = ((currentStepIndex + 1) / totalSteps) * 100;

  return (
    <View style={styles.container}>
      {/* Top Header: Recipe Name & Step Counter */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrapper}>
          <Text numberOfLines={1} style={styles.recipeTitle}>
            {recipe.title}
          </Text>
          <Text style={styles.stepBadge}>
            STEP {currentStep.stepNumber} OF {totalSteps}
          </Text>
        </View>

        {canUndo && onUndoLastAction && (
          <TouchableOpacity
            onPress={onUndoLastAction}
            style={styles.undoBtn}
            accessibilityLabel="Undo last action"
          >
            <RotateCcw size={16} color={colors.dark.textSecondary} />
            <Text style={styles.undoText}>Undo</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Interactive Progress Bar (FR-1, Section 9.1) */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
      </View>

      {/* Interactive Step Jump Dots */}
      <View style={styles.stepDotsRow}>
        {recipe.steps.map((s, idx) => (
          <TouchableOpacity
            key={s.stepNumber}
            onPress={() => onJumpToStep(idx)}
            hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
            style={[
              styles.stepDot,
              idx === currentStepIndex && styles.stepDotActive,
              idx < currentStepIndex && styles.stepDotCompleted,
            ]}
            accessibilityLabel={`Jump to step ${s.stepNumber}`}
          >
            <Text
              style={[
                styles.stepDotText,
                idx === currentStepIndex && styles.stepDotTextActive,
              ]}
            >
              {s.stepNumber}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Center Instruction Card (FR-1, FR-36, Glanceable from 4-6 feet) */}
      <ScrollView
        contentContainerStyle={styles.cardContent}
        style={styles.cardScroll}
      >
        {/* Ingredient Callout Badges */}
        {currentStep.highlightedIngredients && currentStep.highlightedIngredients.length > 0 && (
          <View style={styles.ingredientsBox}>
            <View style={styles.ingredientBoxHeader}>
              <Sparkles size={16} color={colors.dark.primary} />
              <Text style={styles.ingredientsTitle}>KEY INGREDIENTS</Text>
            </View>
            <View style={styles.ingredientChipsRow}>
              {currentStep.highlightedIngredients.map((item, idx) => (
                <View key={idx} style={styles.ingredientChip}>
                  <Text style={styles.ingredientChipText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Huge Legible Instruction Text (>=24pt phone, >=28pt tablet) */}
        <Text style={[typography.stepBody, styles.instructionText]}>
          {currentStep.instruction}
        </Text>

        {/* Warning Callout if present */}
        {currentStep.warningNote && (
          <View style={styles.warningBox}>
            <AlertTriangle size={20} color={colors.dark.primary} />
            <Text style={styles.warningText}>{currentStep.warningNote}</Text>
          </View>
        )}

        {/* Inline Timer Prompt (e.g. Boil pasta 10m, Bake sponge 25m) */}
        {currentStep.timerPrompt && (
          <View style={styles.timerPromptCard}>
            <View style={styles.timerPromptLeft}>
              <Clock size={24} color={colors.dark.timerActive} />
              <View>
                <Text style={styles.timerPromptLabel}>
                  {currentStep.timerPrompt.label}
                </Text>
                <Text style={styles.timerPromptDuration}>
                  {Math.round(currentStep.timerPrompt.durationSeconds / 60)} minutes required
                </Text>
              </View>
            </View>
            <LargeButton
              label="Start Timer"
              size="compact"
              onPress={() =>
                onStartInlineTimer(
                  currentStep.timerPrompt!.label,
                  currentStep.timerPrompt!.durationSeconds
                )
              }
              variant="primary"
              style={styles.timerStartBtn}
            />
          </View>
        )}
      </ScrollView>

      {/* Large Coarse Touch Navigation Controls (FR-38: >=48dp) */}
      <View style={styles.navigationControls}>
        <LargeButton
          label="Prev"
          size="large"
          variant="secondary"
          icon={<ArrowLeft size={22} color={colors.dark.textPrimary} />}
          onPress={onPrevStep}
          disabled={currentStepIndex === 0}
          style={styles.navBtn}
          accessibilityLabel="Go to previous recipe step"
        />

        <LargeButton
          label="Read Step"
          size="large"
          variant="secondary"
          icon={<Volume2 size={22} color={colors.dark.primary} />}
          onPress={onReadStepAloud}
          style={styles.navBtn}
          accessibilityLabel="Read current step instructions aloud"
        />

        <LargeButton
          label={currentStepIndex === totalSteps - 1 ? 'Finish' : 'Next'}
          size="large"
          variant="primary"
          icon={
            <ArrowRight
              size={22}
              color={colors.dark.primaryText}
            />
          }
          onPress={onNextStep}
          style={styles.navBtn}
          accessibilityLabel="Advance to next recipe step"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleWrapper: {
    flex: 1,
    marginRight: 10,
  },
  recipeTitle: {
    fontSize: isTablet ? 26 : 20,
    fontWeight: '800',
    color: colors.dark.textPrimary,
  },
  stepBadge: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  undoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.dark.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
    minHeight: touchTargets.minTouchSize,
  },
  undoText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark.textSecondary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.dark.primary,
    borderRadius: 4,
  },
  stepDotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stepDot: {
    flex: 1,
    height: 36,
    marginHorizontal: 3,
    borderRadius: 8,
    backgroundColor: colors.dark.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
  },
  stepDotActive: {
    backgroundColor: colors.dark.primary,
    borderColor: colors.dark.primary,
  },
  stepDotCompleted: {
    backgroundColor: 'rgba(255, 152, 0, 0.25)',
    borderColor: colors.dark.primary,
  },
  stepDotText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.dark.textMuted,
  },
  stepDotTextActive: {
    color: colors.dark.primaryText,
  },
  cardScroll: {
    flex: 1,
    marginVertical: 4,
  },
  cardContent: {
    backgroundColor: colors.dark.surface,
    borderRadius: 20,
    padding: isTablet ? 32 : 22,
    borderWidth: 2,
    borderColor: colors.dark.surfaceBorder,
  },
  ingredientsBox: {
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.dark.primary,
  },
  ingredientBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  ingredientsTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
  },
  ingredientChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingredientChip: {
    backgroundColor: colors.dark.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
  },
  ingredientChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark.textPrimary,
  },
  instructionText: {
    color: colors.dark.textPrimary,
    marginVertical: 10,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 152, 0, 0.12)',
    padding: 14,
    borderRadius: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.dark.primary,
  },
  warningText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark.primary,
    flex: 1,
  },
  timerPromptCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.dark.surfaceElevated,
    borderRadius: 14,
    padding: 14,
    marginTop: 18,
    borderWidth: 1.5,
    borderColor: colors.dark.timerActive,
  },
  timerPromptLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  timerPromptLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.dark.textPrimary,
  },
  timerPromptDuration: {
    fontSize: 13,
    color: colors.dark.textMuted,
    marginTop: 2,
  },
  timerStartBtn: {
    minWidth: 110,
  },
  navigationControls: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  navBtn: {
    flex: 1,
    minHeight: touchTargets.heroTouchSize, // 64dp
  },
});
