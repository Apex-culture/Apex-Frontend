import { colors } from '@apex/shared';
import { useMobileStore } from '@/services/MobileStoreContext';

export interface AppTheme {
  isDark: boolean;
  surface: string;
  webBackdrop: string;
  surfaceCard: string;
  surfaceCardAlpha: string;
  surfaceMuted: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  tabBarBg: string;
}

const LIGHT_THEME: AppTheme = {
  isDark: false,
  surface: colors.surface.cream,
  webBackdrop: '#EDE6D3',
  surfaceCard: colors.surface.white,
  surfaceCardAlpha: 'rgba(255, 253, 245, 0.95)',
  surfaceMuted: colors.surface.parchment,
  textPrimary: colors.brand.deepGreen,
  textSecondary: colors.text.secondary,
  border: colors.border.subtle,
  accent: colors.brand.jadeGreen,
  tabBarBg: colors.surface.white,
};

const DARK_THEME: AppTheme = {
  isDark: true,
  surface: '#0F1F1A',
  webBackdrop: '#091410',
  surfaceCard: '#172B24',
  surfaceCardAlpha: 'rgba(23, 43, 36, 0.96)',
  surfaceMuted: '#1E372E',
  textPrimary: '#FFFFFF',
  textSecondary: '#C8D6CF',
  border: '#29483D',
  accent: '#34A884',
  tabBarBg: '#142620',
};

export function useAppTheme(): AppTheme {
  const { darkMode } = useMobileStore();
  return darkMode ? DARK_THEME : LIGHT_THEME;
}
