import React, { useCallback, useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors } from './src/constants/colors';
import { isTablet } from './src/constants/typography';
import { SEED_RECIPES } from './src/data/seedRecipes';
import { Recipe, RecipeCategory } from './src/types/recipe';
import { VoiceIntent, DidYouMeanOption } from './src/types/voice';
import { feedbackEngine } from './src/services/feedbackEngine';
import { storageService } from './src/services/storageService';
import { useCookWaveTimers } from './src/hooks/useCookWaveTimers';
import { useVoiceRecognition } from './src/hooks/useVoiceRecognition';
import { useGestureTracking } from './src/hooks/useGestureTracking';
import { usePreferences } from './src/hooks/usePreferences';

// Components
import { ListeningBar } from './src/components/ListeningBar';
import { TimerBar } from './src/components/TimerBar';
import { GestureIndicator } from './src/components/GestureIndicator';
import { ActiveStepCard } from './src/components/ActiveStepCard';
import { RecipeListCard } from './src/components/RecipeListCard';
import { TimerModal } from './src/components/TimerModal';
import { ConversionModal } from './src/components/ConversionModal';
import { DidYouMeanModal } from './src/components/DidYouMeanModal';
import { VoiceCommandHelpModal } from './src/components/VoiceCommandHelpModal';
import { HciTestingPanel } from './src/components/HciTestingPanel';
import { SettingsView } from './src/components/SettingsView';
import { NavigationController, NavScreen } from './src/navigation/NavigationController';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<NavScreen>('LIBRARY');
  const [activeRecipe, setActiveRecipe] = useState<Recipe>(SEED_RECIPES[0]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory | 'All'>('All');

  // Modals state
  const [timerModalVisible, setTimerModalVisible] = useState(false);
  const [conversionModalVisible, setConversionModalVisible] = useState(false);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [didYouMeanVisible, setDidYouMeanVisible] = useState(false);
  const [unrecognizedTranscript, setUnrecognizedTranscript] = useState('');

  // Undo history stack (FR-35)
  const [historyStack, setHistoryStack] = useState<number[]>([]);

  // Hooks
  const { preferences, updatePreferences } = usePreferences();
  const {
    timers,
    activeTimers,
    startTimer,
    pauseTimer,
    resumeTimer,
    dismissTimer,
    formatTime,
  } = useCookWaveTimers();

  // Navigation handlers
  const handleNextStep = useCallback(() => {
    if (currentStepIndex < activeRecipe.steps.length - 1) {
      setHistoryStack((prev) => [...prev, currentStepIndex]);
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);

      const nextStep = activeRecipe.steps[nextIdx];
      feedbackEngine.trigger({
        type: 'STEP_NEXT',
        speakText: preferences.autoReadStepOnChange
          ? `Step ${nextStep.stepNumber}. ${nextStep.instruction}`
          : undefined,
      });

      storageService.saveResumeSession(activeRecipe.id, nextIdx);
    } else {
      feedbackEngine.trigger({
        type: 'ACTION_CONFIRM',
        speakText: 'Recipe complete! Well done, Chef!',
      });
    }
  }, [currentStepIndex, activeRecipe, preferences.autoReadStepOnChange]);

  const handlePrevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setHistoryStack((prev) => [...prev, currentStepIndex]);
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);

      const prevStep = activeRecipe.steps[prevIdx];
      feedbackEngine.trigger({
        type: 'STEP_PREV',
        speakText: preferences.autoReadStepOnChange
          ? `Step ${prevStep.stepNumber}. ${prevStep.instruction}`
          : undefined,
      });

      storageService.saveResumeSession(activeRecipe.id, prevIdx);
    }
  }, [currentStepIndex, activeRecipe, preferences.autoReadStepOnChange]);

  const handleJumpToStep = useCallback(
    (stepIndex: number) => {
      if (stepIndex >= 0 && stepIndex < activeRecipe.steps.length) {
        setHistoryStack((prev) => [...prev, currentStepIndex]);
        setCurrentStepIndex(stepIndex);
        const targetStep = activeRecipe.steps[stepIndex];
        feedbackEngine.trigger({
          type: 'STEP_NEXT',
          speakText: `Step ${targetStep.stepNumber}. ${targetStep.instruction}`,
        });
        storageService.saveResumeSession(activeRecipe.id, stepIndex);
      }
    },
    [currentStepIndex, activeRecipe]
  );

  const handleUndo = useCallback(() => {
    if (historyStack.length > 0) {
      const last = historyStack[historyStack.length - 1];
      setHistoryStack((prev) => prev.slice(0, prev.length - 1));
      setCurrentStepIndex(last);
      feedbackEngine.trigger({
        type: 'ACTION_CONFIRM',
        speakText: `Reverted back to step ${last + 1}`,
      });
    }
  }, [historyStack]);

  const handleReadStepAloud = useCallback(() => {
    const step = activeRecipe.steps[currentStepIndex];
    if (step) {
      feedbackEngine.speak(`Step ${step.stepNumber}. ${step.instruction}`);
    }
  }, [activeRecipe, currentStepIndex]);

  // Central Action Dispatcher for Voice Intents (Architecture 9.4.1)
  const handleVoiceIntent = useCallback(
    (intent: VoiceIntent) => {
      switch (intent.type) {
        case 'NEXT_STEP':
          handleNextStep();
          break;
        case 'PREV_STEP':
          handlePrevStep();
          break;
        case 'READ_STEP':
        case 'REPEAT_STEP':
          handleReadStepAloud();
          break;
        case 'GO_TO_STEP':
          if (intent.params?.stepNumber) {
            handleJumpToStep(intent.params.stepNumber - 1);
          }
          break;
        case 'START_TIMER':
          if (intent.params?.durationSeconds) {
            const name = intent.params.timerName || 'Kitchen';
            startTimer(name, intent.params.durationSeconds);
          }
          break;
        case 'PAUSE_TIMER':
          pauseTimer(intent.params?.timerName);
          break;
        case 'DISMISS_TIMER':
          dismissTimer(intent.params?.timerName);
          break;
        case 'CHECK_TIMERS':
        case 'REPEAT_TIMERS':
          if (activeTimers.length === 0) {
            feedbackEngine.speak('No active timers are currently running.');
          } else {
            const summary = activeTimers
              .map((t) => `${t.name}: ${Math.ceil(t.remainingSeconds / 60)} minutes remaining`)
              .join('. ');
            feedbackEngine.speak(summary);
          }
          break;
        case 'CONVERT_UNITS':
          setConversionModalVisible(true);
          break;
        case 'STOP_LISTENING':
          voice.stopListening();
          feedbackEngine.trigger({
            type: 'ACTION_CONFIRM',
            speakText: 'Microphone paused.',
          });
          break;
        case 'HELP':
          setHelpModalVisible(true);
          break;
        case 'UNDO':
          handleUndo();
          break;
      }
    },
    [
      handleNextStep,
      handlePrevStep,
      handleReadStepAloud,
      handleJumpToStep,
      handleUndo,
      startTimer,
      pauseTimer,
      dismissTimer,
      activeTimers,
    ]
  );

  // Voice Recognition Hook
  const voice = useVoiceRecognition({
    onIntentRecognized: handleVoiceIntent,
    onUncertainty: (options, raw) => {
      setUnrecognizedTranscript(raw);
      setDidYouMeanVisible(true);
    },
  });

  // Air Gesture Tracking Hook (FR-10, FR-11, FR-12)
  const { gestureState, triggerSwipe, startPalmHold, setHandDetected } = useGestureTracking({
    enabled: preferences.gestureControlEnabled,
    onSwipeNext: handleNextStep,
    onSwipePrev: handlePrevStep,
    onPalmHold: () => {
      // Dismiss or pause active timer
      const dismissed = dismissTimer();
      if (!dismissed) {
        pauseTimer();
      }
    },
  });

  // Select Recipe from Catalog
  const handleSelectRecipe = (recipe: Recipe) => {
    setActiveRecipe(recipe);
    setCurrentStepIndex(0);
    setHistoryStack([]);
    setCurrentScreen('COOKING');
    storageService.saveResumeSession(recipe.id, 0);

    feedbackEngine.trigger({
      type: 'ACTION_CONFIRM',
      speakText: `Loaded ${recipe.title}. Say "Next step" or swipe left-to-right when ready.`,
    });
  };

  // Check for resumed session on mount (FR-28)
  useEffect(() => {
    storageService.getResumeSession().then((session) => {
      if (session) {
        const found = SEED_RECIPES.find((r) => r.id === session.recipeId);
        if (found) {
          setActiveRecipe(found);
          setCurrentStepIndex(session.stepNumber);
        }
      }
    });
  }, []);

  const CATEGORIES: (RecipeCategory | 'All')[] = [
    'All',
    'Baking',
    'Quick Dinners',
    'Stove-top',
    'Beverages & Desserts',
  ];

  const filteredRecipes =
    selectedCategory === 'All'
      ? SEED_RECIPES
      : SEED_RECIPES.filter((r) => r.category === selectedCategory);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Persistent Listening Bar at top (FR-6) */}
      <ListeningBar
        isListening={voice.isListening}
        transcript={voice.transcript}
        onToggleListening={voice.toggleListening}
      />

      {/* Active Timers Top Bar (FR-17) */}
      <TimerBar
        timers={activeTimers}
        onOpenTimerModal={() => setTimerModalVisible(true)}
        onPauseTimer={pauseTimer}
        onResumeTimer={resumeTimer}
        onDismissTimer={dismissTimer}
        formatTime={formatTime}
      />

      {/* Contactless Air Gesture Pill Indicator (FR-14) */}
      <GestureIndicator
        gestureState={gestureState}
        enabled={preferences.gestureControlEnabled}
      />

      {/* Main Content Area */}
      <View style={styles.mainContainer}>
        {currentScreen === 'COOKING' && (
          <ActiveStepCard
            recipe={activeRecipe}
            currentStepIndex={currentStepIndex}
            onNextStep={handleNextStep}
            onPrevStep={handlePrevStep}
            onJumpToStep={handleJumpToStep}
            onReadStepAloud={handleReadStepAloud}
            onStartInlineTimer={(name, secs) => startTimer(name, secs)}
            onUndoLastAction={handleUndo}
            canUndo={historyStack.length > 0}
          />
        )}

        {currentScreen === 'LIBRARY' && (
          <View style={styles.libraryContainer}>
            <View style={styles.libraryHeader}>
              <Text style={styles.libraryTitle}>Recipe Collection</Text>
              <Text style={styles.librarySubtitle}>
                Select a recipe to enter hands-free cooking mode.
              </Text>

              {/* Category Filter Pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoryScroll}
              >
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    style={[
                      styles.catChip,
                      selectedCategory === cat && styles.catChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.catText,
                        selectedCategory === cat && styles.catTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <ScrollView contentContainerStyle={styles.recipeListContent}>
              {filteredRecipes.map((recipe) => (
                <RecipeListCard
                  key={recipe.id}
                  recipe={recipe}
                  onSelectRecipe={handleSelectRecipe}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {currentScreen === 'TIMERS' && (
          <View style={styles.screenPlaceholder}>
            <Text style={styles.screenTitle}>Kitchen Timers</Text>
            <TouchableOpacity
              onPress={() => setTimerModalVisible(true)}
              style={styles.openBtn}
            >
              <Text style={styles.openBtnText}>Open Timers Control Panel</Text>
            </TouchableOpacity>
          </View>
        )}

        {currentScreen === 'CONVERSION' && (
          <View style={styles.screenPlaceholder}>
            <Text style={styles.screenTitle}>In-Place Unit Converter</Text>
            <TouchableOpacity
              onPress={() => setConversionModalVisible(true)}
              style={styles.openBtn}
            >
              <Text style={styles.openBtnText}>Open Unit Converter</Text>
            </TouchableOpacity>
          </View>
        )}

        {currentScreen === 'SETTINGS' && (
          <SettingsView
            preferences={preferences}
            onUpdatePreferences={updatePreferences}
          />
        )}
      </View>

      {/* HCI Wizard-of-Oz Testing Bar (For Evaluators & Kitchen testing) */}
      <HciTestingPanel
        onSimulateSwipeLeft={() => triggerSwipe('RIGHT_TO_LEFT')}
        onSimulateSwipeRight={() => triggerSwipe('LEFT_TO_RIGHT')}
        onSimulatePalmHold={startPalmHold}
        onSimulateVoiceCommand={(cmd) => voice.simulateCommand(cmd)}
        onSimulateVoiceError={() => {
          setUnrecognizedTranscript('unrecognized noise command');
          setDidYouMeanVisible(true);
        }}
      />

      {/* Shallow Global Bottom Navigation Bar (Section 9.1) */}
      <NavigationController
        currentScreen={currentScreen}
        onNavigate={(screen) => {
          if (screen === 'TIMERS') {
            setTimerModalVisible(true);
          } else if (screen === 'CONVERSION') {
            setConversionModalVisible(true);
          } else {
            setCurrentScreen(screen);
          }
        }}
        activeTimersCount={activeTimers.length}
        hasActiveRecipe={Boolean(activeRecipe)}
      />

      {/* Modals & Overlays */}
      <TimerModal
        visible={timerModalVisible}
        onClose={() => setTimerModalVisible(false)}
        timers={activeTimers}
        onStartTimer={startTimer}
        onPauseTimer={pauseTimer}
        onResumeTimer={resumeTimer}
        onDismissTimer={dismissTimer}
        formatTime={formatTime}
      />

      <ConversionModal
        visible={conversionModalVisible}
        onClose={() => setConversionModalVisible(false)}
      />

      <VoiceCommandHelpModal
        visible={helpModalVisible}
        onClose={() => setHelpModalVisible(false)}
        onSimulateCommand={(cmd) => voice.simulateCommand(cmd)}
      />

      <DidYouMeanModal
        visible={didYouMeanVisible}
        rawTranscript={unrecognizedTranscript}
        options={voice.didYouMeanOptions}
        onSelectOption={(opt) => {
          setDidYouMeanVisible(false);
          voice.selectDidYouMeanOption(opt);
        }}
        onRetryVoice={() => {
          setDidYouMeanVisible(false);
          voice.startListening();
        }}
        onDismiss={() => setDidYouMeanVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  mainContainer: {
    flex: 1,
    flexDirection: isTablet ? 'row' : 'column',
  },
  libraryContainer: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  libraryHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.dark.divider,
  },
  libraryTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.dark.textPrimary,
  },
  librarySubtitle: {
    fontSize: 14,
    color: colors.dark.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.dark.surfaceElevated,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: colors.dark.surfaceBorder,
  },
  catChipActive: {
    backgroundColor: colors.dark.primary,
    borderColor: colors.dark.primary,
  },
  catText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark.textSecondary,
  },
  catTextActive: {
    color: colors.dark.primaryText,
  },
  recipeListContent: {
    padding: 20,
  },
  screenPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.dark.textPrimary,
    marginBottom: 16,
  },
  openBtn: {
    backgroundColor: colors.dark.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  openBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.dark.primaryText,
  },
});
