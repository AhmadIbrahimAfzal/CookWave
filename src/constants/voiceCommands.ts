/**
 * CookWave Voice Vocabulary & Synsets (Appendix A & Open Question 5)
 * Supports primary English voice commands with Roman Urdu synonym mappings.
 */

/** Shape of a voice command entry used in the in-app help cheatsheet. */
export interface VoiceCommandDefinition {
  intent: string;
  patterns: RegExp[];
  examples: string[];
  description: string;
}

export const VOICE_COMMAND_DEFINITIONS: VoiceCommandDefinition[] = [
  {
    intent: 'NEXT_STEP',
    patterns: [
      /^(next\s*(step)?|forward|ahead|agla\s*(step)?)$/i,
      /^(go\s+to\s+next\s+step)$/i,
    ],
    examples: ['"Next step"', '"Next"', '"Agla step"'],
    description: 'Advance to the next recipe step',
  },
  {
    intent: 'PREV_STEP',
    patterns: [
      /^(previous\s*(step)?|prev\s*(step)?|back|go\s*back|pichla\s*(step)?)$/i,
      /^(go\s+to\s+previous\s+step)$/i,
    ],
    examples: ['"Previous step"', '"Go back"', '"Pichla step"'],
    description: 'Return to the preceding recipe step',
  },
  {
    intent: 'READ_STEP',
    patterns: [
      /^(read\s*(step)?|read\s*aloud|speak|parh\s*ke\s*sunao)$/i,
      /^(what\s+is\s+the\s+step)$/i,
    ],
    examples: ['"Read step"', '"Read aloud"', '"Parh ke sunao"'],
    description: 'Read the current step instructions aloud using TTS',
  },
  {
    intent: 'REPEAT_STEP',
    patterns: [
      /^(repeat\s*(step)?|say\s*again|phir\s*bolo)$/i,
    ],
    examples: ['"Repeat step"', '"Say again"'],
    description: 'Repeat the current step readout',
  },
  {
    intent: 'GO_TO_STEP',
    patterns: [
      /^(?:go\s+to|jump\s+to|step)\s+(?:step\s+)?(\d+)$/i,
    ],
    examples: ['"Go to step 3"', '"Step 5"'],
    description: 'Jump directly to a specific step number',
  },
  {
    intent: 'START_TIMER',
    patterns: [
      /^(?:start|set|create)\s+timer\s+(.+?)(?:,\s*|\s+for\s+)(\d+)\s*(minute|minutes|min|mins|second|seconds|sec|secs)$/i,
      /^(?:timer|start)\s+(\d+)\s*(minute|minutes|min|mins)\s*(?:for\s+)?(.+)?$/i,
    ],
    examples: [
      '"Start timer pasta, 10 minutes"',
      '"Set timer bake, 25 minutes"',
      '"Start timer 5 minutes for sauce"',
    ],
    description: 'Start a concurrent named kitchen timer',
  },
  {
    intent: 'PAUSE_TIMER',
    patterns: [
      /^(?:pause|stop|halt)\s+timer(?:\s+(.+))?$/i,
    ],
    examples: ['"Pause timer pasta"', '"Pause timer"'],
    description: 'Pause a running timer',
  },
  {
    intent: 'DISMISS_TIMER',
    patterns: [
      /^(?:dismiss|stop|cancel|clear|turn\s*off)\s+timer(?:\s+(.+))?$/i,
      /^(?:dismiss\s*alert|silence)$/i,
    ],
    examples: ['"Dismiss timer pasta"', '"Dismiss alert"', '"Silence"'],
    description: 'Dismiss an active or expired timer alert',
  },
  {
    intent: 'CHECK_TIMERS',
    patterns: [
      /^(?:how\s+much\s+time\s+is\s+left|check\s+timers?|time\s+left|kitna\s+time\s+hai)$/i,
    ],
    examples: ['"How much time is left?"', '"Check timers"'],
    description: 'Audibly report remaining time on all active timers',
  },
  {
    intent: 'REPEAT_TIMERS',
    patterns: [
      /^(?:repeat\s+timers?|status\s+of\s+timers?)$/i,
    ],
    examples: ['"Repeat timers"'],
    description: 'Repeat all active timer statuses aloud',
  },
  {
    intent: 'CONVERT_UNITS',
    patterns: [
      /^(?:convert)\s+([\d\.\/]+)\s*([a-zA-Z]+)(?:\s+of\s+([a-zA-Z\s]+))?\s+(?:to|into)\s+([a-zA-Z]+)$/i,
    ],
    examples: [
      '"Convert 200 grams of flour to cups"',
      '"Convert 2 cups to ml"',
      '"Convert 100 grams of butter to tablespoons"',
    ],
    description: 'Perform instant in-place measurement conversion',
  },
  {
    intent: 'STOP_LISTENING',
    patterns: [
      /^(?:stop\s+listening|quiet|sleep|chup)$/i,
    ],
    examples: ['"Stop listening"', '"Quiet"'],
    description: 'Deactivate active microphone listening',
  },
  {
    intent: 'HELP',
    patterns: [
      /^(?:help|what\s+can\s+i\s+say|commands|madad)$/i,
    ],
    examples: ['"Help"', '"What can I say?"'],
    description: 'Display quick hands-free voice command guidance',
  },
  {
    intent: 'UNDO',
    patterns: [
      /^(?:undo|revert|cancel\s+last)$/i,
    ],
    examples: ['"Undo"'],
    description: 'Undo the last navigation or timer change (FR-35)',
  },
];
