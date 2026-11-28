import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { DidYouMeanOption, VoiceIntent } from '../types/voice';
import { parseVoiceTranscript } from '../services/voiceParser';
import { feedbackEngine } from '../services/feedbackEngine';

// Minimal Web Speech API typings used when running in Expo Web / browser simulators.
interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
      isFinal: boolean;
    };
  };
}

interface WebSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: () => void;
  onend: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: unknown) => void;
}

interface VoiceRecognitionOptions {
  onIntentRecognized: (intent: VoiceIntent) => void;
  onUncertainty?: (options: DidYouMeanOption[], rawTranscript: string) => void;
}

/**
 * Manages microphone listening state, silence timeouts, and intent parsing.
 * Uses Web Speech API on web and supports simulated commands for native Wizard-of-Oz testing.
 */
export function useVoiceRecognition(options: VoiceRecognitionOptions) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [didYouMeanOptions, setDidYouMeanOptions] = useState<DidYouMeanOption[]>([]);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef<WebSpeechRecognition | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep latest callbacks in refs so SpeechRecognition is initialized only once on mount.
  const optionsRef = useRef(options);
  optionsRef.current = options;

  /** Stop active listening and clear any pending silence timeout. */
  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition was already idle.
      }
    }
    setIsListening(false);
  }, []);

  /** Reset the 6-second inactivity timer that pauses listening (FR-6). */
  const resetSilenceTimeout = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = setTimeout(() => {
      stopListening();
    }, 6000);
  }, [stopListening]);

  /** Parse a spoken or simulated transcript into an intent or fallback prompt. */
  const processTranscript = useCallback(
    (text: string) => {
      setTranscript(text);
      resetSilenceTimeout();

      const result = parseVoiceTranscript(text);
      if (result.matchFound && result.intent) {
        setDidYouMeanOptions([]);
        optionsRef.current.onIntentRecognized(result.intent);
      } else if (result.uncertain) {
        setDidYouMeanOptions(result.didYouMeanOptions);
        optionsRef.current.onUncertainty?.(result.didYouMeanOptions, text);
        feedbackEngine.trigger({
          type: 'ERROR_SWEEP',
          speakText: 'I did not catch that. Please select an option or try again.',
        });
      }
    },
    [resetSilenceTimeout]
  );

  // Initialize browser speech recognition once on mount when running on web.
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as unknown as { SpeechRecognition?: new () => WebSpeechRecognition }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => WebSpeechRecognition }).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
          feedbackEngine.trigger({ type: 'WAKE_ACTIVE' });
        };

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const last = event.results[Object.keys(event.results).length - 1];
          if (last && last[0]) {
            processTranscript(last[0].transcript);
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } else {
        setIsSupported(false);
      }
    }

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors on unmount.
        }
      }
    };
  }, [processTranscript]);

  /** Activate listening and clear any stale ambiguity suggestions. */
  const startListening = useCallback(() => {
    setDidYouMeanOptions([]);
    setTranscript('');
    resetSilenceTimeout();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch {
        setIsListening(true);
      }
    } else {
      setIsListening(true);
      feedbackEngine.trigger({ type: 'WAKE_ACTIVE' });
    }
  }, [resetSilenceTimeout]);

  /** Toggle microphone listening state. */
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  /** Inject a simulated transcript for Wizard-of-Oz evaluation (PRD Section 12.3). */
  const simulateCommand = useCallback(
    (text: string) => {
      processTranscript(text);
    },
    [processTranscript]
  );

  /** Dispatch the user's chosen option from the "Did you mean?" dialog. */
  const selectDidYouMeanOption = useCallback((option: DidYouMeanOption) => {
    setDidYouMeanOptions([]);
    optionsRef.current.onIntentRecognized(option.intent);
  }, []);

  return {
    isListening,
    transcript,
    isSupported,
    didYouMeanOptions,
    startListening,
    stopListening,
    toggleListening,
    simulateCommand,
    selectDidYouMeanOption,
    clearDidYouMean: () => setDidYouMeanOptions([]),
  };
}
