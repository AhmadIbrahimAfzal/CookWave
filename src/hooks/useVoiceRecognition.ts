import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { DidYouMeanOption, VoiceIntent } from '../types/voice';
import { parseVoiceTranscript } from '../services/voiceParser';
import { feedbackEngine } from '../services/feedbackEngine';

// Extended type for Web Speech API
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

export function useVoiceRecognition(options: {
  onIntentRecognized: (intent: VoiceIntent) => void;
  onUncertainty?: (options: DidYouMeanOption[], rawTranscript: string) => void;
}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [didYouMeanOptions, setDidYouMeanOptions] = useState<DidYouMeanOption[]>([]);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef<WebSpeechRecognition | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear silence timeout
  const resetSilenceTimeout = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    // Stop listening after 6 seconds of silence (FR-6)
    silenceTimerRef.current = setTimeout(() => {
      stopListening();
    }, 6000);
  }, []);

  // Process incoming speech text
  const processTranscript = useCallback(
    (text: string) => {
      setTranscript(text);
      resetSilenceTimeout();

      const result = parseVoiceTranscript(text);
      if (result.matchFound && result.intent) {
        setDidYouMeanOptions([]);
        options.onIntentRecognized(result.intent);
      } else if (result.uncertain) {
        setDidYouMeanOptions(result.didYouMeanOptions);
        if (options.onUncertainty) {
          options.onUncertainty(result.didYouMeanOptions, text);
        }
        feedbackEngine.trigger({
          type: 'ERROR_SWEEP',
          speakText: 'I did not catch that. Please select an option or try again.',
        });
      }
    },
    [options, resetSilenceTimeout]
  );

  // Initialize Speech Recognition on mount if supported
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
            const spokenText = last[0].transcript;
            processTranscript(spokenText);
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
          // ignore
        }
      }
    };
  }, [processTranscript]);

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

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Simulation mode for Wizard-of-Oz testing (PRD Section 12.3)
  const simulateCommand = useCallback(
    (text: string) => {
      processTranscript(text);
    },
    [processTranscript]
  );

  const selectDidYouMeanOption = useCallback(
    (option: DidYouMeanOption) => {
      setDidYouMeanOptions([]);
      options.onIntentRecognized(option.intent);
    },
    [options]
  );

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
