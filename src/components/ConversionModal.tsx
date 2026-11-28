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
import { ArrowRightLeft, Volume2, X } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { LargeButton } from './LargeButton';
import { convertUnits, ConversionResult } from '../services/unitConverter';
import { feedbackEngine } from '../services/feedbackEngine';

interface ConversionModalProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * In-place culinary unit converter modal with ingredient density presets (FR-21, FR-22).
 * Keeps users in cooking mode while converting mass, volume, or ingredient-specific amounts.
 */
export const ConversionModal: React.FC<ConversionModalProps> = ({
  visible,
  onClose,
}) => {
  const [amount, setAmount] = useState('200');
  const [fromUnit, setFromUnit] = useState('g');
  const [toUnit, setToUnit] = useState('cup');
  const [ingredient, setIngredient] = useState('flour');
  const [result, setResult] = useState<ConversionResult | null>(null);

  const UNITS = ['g', 'kg', 'oz', 'cup', 'tbsp', 'tsp', 'ml'];
  const COMMON_INGREDIENTS = ['flour', 'sugar', 'brown sugar', 'butter', 'oil', 'milk', 'water'];

  const handleConvert = (
    amtStr = amount,
    fUnit = fromUnit,
    tUnit = toUnit,
    ing = ingredient
  ) => {
    const num = parseFloat(amtStr);
    if (isNaN(num)) return;

    const res = convertUnits(num, fUnit, tUnit, ing);
    setResult(res);

    if (res.success) {
      feedbackEngine.trigger({
        type: 'ACTION_CONFIRM',
        speakText: res.spokenString,
      });
    }
  };

  const handleSpeakResult = () => {
    if (result && result.spokenString) {
      feedbackEngine.speak(result.spokenString);
    }
  };

  const setPreset = (amt: string, fUnit: string, tUnit: string, ing: string) => {
    setAmount(amt);
    setFromUnit(fUnit);
    setToUnit(tUnit);
    setIngredient(ing);
    handleConvert(amt, fUnit, tUnit, ing);
  };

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
              <ArrowRightLeft size={24} color={colors.dark.primary} />
              <Text style={styles.title}>Unit Converter</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close unit converter"
            >
              <X size={20} color={colors.dark.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea}>
            {/* Quick Presets */}
            <Text style={styles.label}>QUICK KITCHEN PRESETS</Text>
            <View style={styles.presetRow}>
              <TouchableOpacity
                onPress={() => setPreset('200', 'g', 'cup', 'flour')}
                style={styles.presetChip}
              >
                <Text style={styles.presetChipText}>200g Flour → Cups</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setPreset('1', 'cup', 'g', 'sugar')}
                style={styles.presetChip}
              >
                <Text style={styles.presetChipText}>1 Cup Sugar → g</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setPreset('100', 'g', 'tbsp', 'butter')}
                style={styles.presetChip}
              >
                <Text style={styles.presetChipText}>100g Butter → Tbsp</Text>
              </TouchableOpacity>
            </View>

            {/* Amount & Ingredient Input */}
            <View style={styles.inputRow}>
              <View style={styles.inputGroupSmall}>
                <Text style={styles.label}>AMOUNT</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={styles.inputGroupLarge}>
                <Text style={styles.label}>INGREDIENT (DENSITY)</Text>
                <TextInput
                  value={ingredient}
                  onChangeText={setIngredient}
                  placeholder="e.g. flour, sugar, butter"
                  placeholderTextColor={colors.dark.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            {/* Quick Ingredient Chips */}
            <View style={styles.chipRow}>
              {COMMON_INGREDIENTS.map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setIngredient(item)}
                  style={[
                    styles.chip,
                    ingredient.toLowerCase() === item && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      ingredient.toLowerCase() === item && styles.chipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* From Unit Selection */}
            <Text style={styles.label}>FROM UNIT</Text>
            <View style={styles.unitGrid}>
              {UNITS.map((u) => (
                <TouchableOpacity
                  key={u}
                  onPress={() => setFromUnit(u)}
                  style={[styles.unitBtn, fromUnit === u && styles.unitBtnActive]}
                >
                  <Text
                    style={[
                      styles.unitBtnText,
                      fromUnit === u && styles.unitBtnTextActive,
                    ]}
                  >
                    {u}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* To Unit Selection */}
            <Text style={styles.label}>TO UNIT</Text>
            <View style={styles.unitGrid}>
              {UNITS.map((u) => (
                <TouchableOpacity
                  key={u}
                  onPress={() => setToUnit(u)}
                  style={[styles.unitBtn, toUnit === u && styles.unitBtnActive]}
                >
                  <Text
                    style={[
                      styles.unitBtnText,
                      toUnit === u && styles.unitBtnTextActive,
                    ]}
                  >
                    {u}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <LargeButton
              label="Calculate Conversion"
              onPress={() => handleConvert()}
              style={styles.convertBtn}
            />

            {/* Result Display per FR-22 */}
            {result && (
              <View
                style={[
                  styles.resultBox,
                  result.success ? styles.resultSuccess : styles.resultError,
                ]}
              >
                <View style={styles.resultHeader}>
                  <Text style={styles.resultTitle}>
                    {result.success ? 'CONVERSION RESULT' : 'CONVERSION ERROR'}
                  </Text>
                  {result.success && (
                    <TouchableOpacity
                      onPress={handleSpeakResult}
                      style={styles.speakBtn}
                      accessibilityLabel="Read result aloud"
                    >
                      <Volume2 size={20} color={colors.dark.primary} />
                      <Text style={styles.speakText}>Read Aloud</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <Text style={styles.resultDisplayString}>
                  {result.displayString}
                </Text>

                {result.isApproximate && (
                  <Text style={styles.approxNote}>
                    * Approximate calculation based on known density of{' '}
                    {result.ingredientName}.
                  </Text>
                )}
              </View>
            )}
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
  card: {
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
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.dark.primary,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 12,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  presetChip: {
    backgroundColor: colors.dark.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.dark.surfaceBorder,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroupSmall: {
    flex: 1,
  },
  inputGroupLarge: {
    flex: 2,
  },
  input: {
    backgroundColor: colors.dark.background,
    color: colors.dark.textPrimary,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.dark.surfaceElevated,
  },
  chipActive: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderColor: colors.dark.primary,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.dark.textMuted,
  },
  chipTextActive: {
    color: colors.dark.primary,
  },
  unitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  unitBtn: {
    flex: 1,
    minWidth: 44,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.dark.surfaceElevated,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
    alignItems: 'center',
  },
  unitBtnActive: {
    backgroundColor: colors.dark.primary,
    borderColor: colors.dark.primary,
  },
  unitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.dark.textSecondary,
  },
  unitBtnTextActive: {
    color: colors.dark.primaryText,
  },
  convertBtn: {
    marginTop: 18,
  },
  resultBox: {
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
  },
  resultSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: colors.dark.success,
  },
  resultError: {
    backgroundColor: colors.dark.errorBg,
    borderColor: colors.dark.error,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.dark.success,
    letterSpacing: 0.5,
  },
  speakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  speakText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.dark.primary,
  },
  resultDisplayString: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.dark.textPrimary,
  },
  approxNote: {
    fontSize: 12,
    color: colors.dark.textMuted,
    marginTop: 6,
    fontStyle: 'italic',
  },
});
