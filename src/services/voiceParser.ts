import { DidYouMeanOption, VoiceIntent } from '../types/voice';

/** Output returned by the voice command parser, including fallback suggestions. */
export interface ParseResult {
  matchFound: boolean;
  intent?: VoiceIntent;
  uncertain: boolean;
  didYouMeanOptions: DidYouMeanOption[];
  rawTranscript: string;
}

/**
 * Parse a spoken kitchen command into a structured VoiceIntent.
 * Falls back to up to 3 "Did you mean?" options when speech is noisy or partial (FR-7).
 */
export function parseVoiceTranscript(raw: string): ParseResult {
  const clean = raw.trim().toLowerCase();
  if (!clean) {
    return {
      matchFound: false,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
    };
  }

  // 1. Direct Pattern Matchers
  // A. Navigation
  if (/^(next\s*(step)?|forward|ahead|agla\s*(step)?)$/i.test(clean) || clean.includes('next step')) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'NEXT_STEP', rawTranscript: raw, confidence: 0.98 },
    };
  }

  if (/^(previous\s*(step)?|prev\s*(step)?|back|go\s*back|pichla\s*(step)?)$/i.test(clean) || clean.includes('previous step')) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'PREV_STEP', rawTranscript: raw, confidence: 0.98 },
    };
  }

  if (/^(read\s*(step)?|read\s*aloud|speak|parh\s*ke\s*sunao)$/i.test(clean) || clean.includes('read step')) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'READ_STEP', rawTranscript: raw, confidence: 0.95 },
    };
  }

  if (/^(repeat\s*(step)?|say\s*again|phir\s*bolo)$/i.test(clean)) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'REPEAT_STEP', rawTranscript: raw, confidence: 0.95 },
    };
  }

  // Step Jump (requires step number >= 1)
  const stepMatch = clean.match(/(?:go\s+to|jump\s+to|step)\s+(?:step\s+)?(\d+)/i);
  if (stepMatch && stepMatch[1]) {
    const stepNum = parseInt(stepMatch[1], 10);
    if (stepNum >= 1) {
      return {
        matchFound: true,
        uncertain: false,
        didYouMeanOptions: [],
        rawTranscript: raw,
        intent: {
          type: 'GO_TO_STEP',
          rawTranscript: raw,
          confidence: 0.95,
          params: { stepNumber: stepNum },
        },
      };
    }
  }

  // B. Timers
  // Match "start timer [name], [N] minutes" or "set timer [name] [N] mins"
  const timerStartMatch = clean.match(
    /(?:start|set|create)\s+timer\s+(.+?)(?:,\s*|\s+for\s+|\s+)(\d+)\s*(minute|minutes|min|mins|second|seconds|sec|secs)?/i
  );
  if (timerStartMatch) {
    const name = timerStartMatch[1].trim();
    const durationNum = parseInt(timerStartMatch[2], 10);
    const unit = timerStartMatch[3] || 'minutes';
    const isSeconds = unit.startsWith('sec');
    const totalSeconds = isSeconds ? durationNum : durationNum * 60;

    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: {
        type: 'START_TIMER',
        rawTranscript: raw,
        confidence: 0.96,
        params: {
          timerName: name,
          durationMinutes: isSeconds ? undefined : durationNum,
          durationSeconds: totalSeconds,
        },
      },
    };
  }

  // Check timers
  if (/how\s+much\s+time|check\s+timer|time\s+left|kitna\s+time/i.test(clean)) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'CHECK_TIMERS', rawTranscript: raw, confidence: 0.93 },
    };
  }

  // Pause timer
  const pauseMatch = clean.match(/(?:pause|stop)\s+timer(?:\s+(.+))?/i);
  if (pauseMatch) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: {
        type: 'PAUSE_TIMER',
        rawTranscript: raw,
        confidence: 0.92,
        params: { timerName: pauseMatch[1]?.trim() },
      },
    };
  }

  // Dismiss timer
  const dismissMatch = clean.match(/(?:dismiss|clear|cancel|silence|turn\s*off)\s+(?:timer|alert)(?:\s+(.+))?/i);
  if (dismissMatch || clean === 'dismiss' || clean === 'silence') {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: {
        type: 'DISMISS_TIMER',
        rawTranscript: raw,
        confidence: 0.94,
        params: { timerName: dismissMatch ? dismissMatch[1]?.trim() : undefined },
      },
    };
  }

  // C. Conversions: "Convert [amount] [fromUnit] [of ingredient] to [toUnit]"
  const convMatch = clean.match(
    /convert\s+([\d\.\/]+)\s*([a-zA-Z]+)(?:\s+of\s+([a-zA-Z\s]+))?\s+(?:to|into)\s+([a-zA-Z]+)/i
  );
  if (convMatch) {
    const rawAmt = convMatch[1];
    let amount = parseFloat(rawAmt);
    // Support spoken/typed fractions like "1/2 cup" while avoiding divide-by-zero.
    if (rawAmt.includes('/')) {
      const [numStr, denStr] = rawAmt.split('/');
      const num = parseFloat(numStr);
      const den = parseFloat(denStr);
      amount = Number.isFinite(num) && Number.isFinite(den) && den !== 0 ? num / den : NaN;
    }

    if (Number.isFinite(amount)) {
      const fromUnit = convMatch[2];
      const ingredient = convMatch[3]?.trim();
      const toUnit = convMatch[4];

      return {
        matchFound: true,
        uncertain: false,
        didYouMeanOptions: [],
        rawTranscript: raw,
        intent: {
          type: 'CONVERT_UNITS',
          rawTranscript: raw,
          confidence: 0.95,
          params: {
            amount,
            fromUnit,
            toUnit,
            ingredient,
          },
        },
      };
    }
  }

  // D. General Controls
  if (/^(stop\s+listening|quiet|sleep|chup)$/i.test(clean)) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'STOP_LISTENING', rawTranscript: raw, confidence: 0.95 },
    };
  }

  if (/^(help|commands|what\s+can\s+i\s+say|madad)$/i.test(clean)) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'HELP', rawTranscript: raw, confidence: 0.99 },
    };
  }

  if (/^(undo|cancel\s+last|wapas)$/i.test(clean)) {
    return {
      matchFound: true,
      uncertain: false,
      didYouMeanOptions: [],
      rawTranscript: raw,
      intent: { type: 'UNDO', rawTranscript: raw, confidence: 0.95 },
    };
  }

  // 2. High Noise / Ambiguous / Partial Matches -> "Did You Mean...?" Fallback (FR-7)
  const candidates: DidYouMeanOption[] = [];

  if (clean.includes('timer') || clean.includes('minute') || clean.includes('pasta') || clean.includes('bake')) {
    candidates.push({
      id: 'dym-timer-10',
      label: 'Start timer for 10 minutes',
      intent: {
        type: 'START_TIMER',
        rawTranscript: raw,
        confidence: 0.7,
        params: { timerName: 'Kitchen', durationSeconds: 600 },
      },
    });
    candidates.push({
      id: 'dym-timer-check',
      label: 'How much time is left?',
      intent: { type: 'CHECK_TIMERS', rawTranscript: raw, confidence: 0.65 },
    });
  }

  if (clean.includes('step') || clean.includes('next') || clean.includes('forward')) {
    candidates.push({
      id: 'dym-next-step',
      label: 'Go to next step',
      intent: { type: 'NEXT_STEP', rawTranscript: raw, confidence: 0.75 },
    });
    candidates.push({
      id: 'dym-read-step',
      label: 'Read step aloud',
      intent: { type: 'READ_STEP', rawTranscript: raw, confidence: 0.7 },
    });
  }

  if (clean.includes('convert') || clean.includes('cup') || clean.includes('gram')) {
    candidates.push({
      id: 'dym-convert',
      label: 'Convert 200g flour to cups',
      intent: {
        type: 'CONVERT_UNITS',
        rawTranscript: raw,
        confidence: 0.7,
        params: { amount: 200, fromUnit: 'grams', toUnit: 'cups', ingredient: 'flour' },
      },
    });
  }

  // Default fallback candidates if no specific words caught
  if (candidates.length === 0) {
    candidates.push(
      {
        id: 'dym-next',
        label: 'Next step',
        intent: { type: 'NEXT_STEP', rawTranscript: raw, confidence: 0.5 },
      },
      {
        id: 'dym-read',
        label: 'Read step aloud',
        intent: { type: 'READ_STEP', rawTranscript: raw, confidence: 0.5 },
      },
      {
        id: 'dym-help',
        label: 'Help / Show commands',
        intent: { type: 'HELP', rawTranscript: raw, confidence: 0.5 },
      }
    );
  }

  return {
    matchFound: false,
    uncertain: true,
    didYouMeanOptions: candidates.slice(0, 3), // Max 3 options per FR-7
    rawTranscript: raw,
  };
}
