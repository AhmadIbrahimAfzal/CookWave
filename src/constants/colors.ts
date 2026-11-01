/**
 * High-Contrast Kitchen Theme Colors (WCAG 2.1 AA Compliant)
 * Optimized for glanceability from 4 to 6 feet in bright or dim kitchen lighting.
 */

export const colors = {
  // Dark Theme (Default Kitchen Display)
  dark: {
    background: '#0D0F12',
    surface: '#181C24',
    surfaceElevated: '#222733',
    surfaceBorder: '#363E52',
    
    textPrimary: '#FFFFFF',
    textSecondary: '#D0D6E2',
    textMuted: '#9AA4B8',
    
    // Primary Actions (High luminance orange/amber for food/cooking context)
    primary: '#FF9800',
    primaryPressed: '#E68900',
    primaryText: '#000000',
    
    // Status & Modality Accents
    listening: '#38BDF8', // Sky blue for voice listening bar
    listeningBg: '#082F49',
    
    gestureActive: '#34D399', // Mint green for detected hands
    gestureZone: '#064E3B',
    
    timerActive: '#FBBF24', // Amber
    timerActiveBg: '#451A03',
    
    timerAlert: '#EF4444', // Red for timer expired / attention
    timerAlertBg: '#7F1D1D',
    
    success: '#10B981',
    error: '#F87171',
    errorBg: '#450A0A',
    
    divider: '#2A3142',
    overlay: 'rgba(0, 0, 0, 0.75)',
  },
  
  // Light Theme (Alternative high contrast for sunlit kitchen counters)
  light: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceElevated: '#EDF2F7',
    surfaceBorder: '#CBD5E1',
    
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    
    primary: '#EA580C',
    primaryPressed: '#C2410C',
    primaryText: '#FFFFFF',
    
    listening: '#0284C7',
    listeningBg: '#E0F2FE',
    
    gestureActive: '#059669',
    gestureZone: '#D1FAE5',
    
    timerActive: '#D97706',
    timerActiveBg: '#FEF3C7',
    
    timerAlert: '#DC2626',
    timerAlertBg: '#FEE2E2',
    
    success: '#059669',
    error: '#DC2626',
    errorBg: '#FEE2E2',
    
    divider: '#E2E8F0',
    overlay: 'rgba(15, 23, 42, 0.6)',
  },
};
