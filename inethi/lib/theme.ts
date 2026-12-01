import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

export const THEME = {
  light: {
    background: 'hsl(216 25% 96%)',
    foreground: 'hsl(213 40% 12%)',
    card: 'hsl(0 0% 100%)',
    cardForeground: 'hsl(213 40% 12%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(213 40% 12%)',
    primary: 'hsl(213 50% 33%)',
    primaryForeground: 'hsl(0 0% 98%)',
    secondary: 'hsl(214 20% 93%)',
    secondaryForeground: 'hsl(213 50% 25%)',
    muted: 'hsl(216 18% 94%)',
    mutedForeground: 'hsl(215 15% 45%)',
    accent: 'hsl(214 20% 92%)',
    accentForeground: 'hsl(213 40% 12%)',
    destructive: 'hsl(0 84.2% 60.2%)',
    highlight: 'hsl(33 70% 51%)',
    highlightForeground: 'hsl(33 80% 15%)',
    border: 'hsl(216 15% 88%)',
    input: 'hsl(216 15% 85%)',
    ring: 'hsl(213 50% 55%)',
    radius: '0.75rem',
    chart1: 'hsl(12 76% 61%)',
    chart2: 'hsl(173 58% 39%)',
    chart3: 'hsl(197 37% 24%)',
    chart4: 'hsl(43 74% 66%)',
    chart5: 'hsl(27 87% 67%)',
  },
  dark: {
    background: 'hsl(215 25% 12%)',
    foreground: 'hsl(210 15% 93%)',
    card: 'hsl(215 20% 16%)',
    cardForeground: 'hsl(210 15% 93%)',
    popover: 'hsl(215 20% 16%)',
    popoverForeground: 'hsl(210 15% 93%)',
    primary: 'hsl(213 55% 55%)',
    primaryForeground: 'hsl(213 50% 8%)',
    secondary: 'hsl(215 20% 22%)',
    secondaryForeground: 'hsl(210 15% 90%)',
    muted: 'hsl(215 18% 20%)',
    mutedForeground: 'hsl(215 10% 58%)',
    accent: 'hsl(215 18% 22%)',
    accentForeground: 'hsl(210 15% 93%)',
    destructive: 'hsl(0 70.9% 59.4%)',
    highlight: 'hsl(33 75% 55%)',
    highlightForeground: 'hsl(33 80% 95%)',
    border: 'hsl(215 15% 24%)',
    input: 'hsl(215 15% 24%)',
    ring: 'hsl(213 55% 55%)',
    radius: '0.75rem',
    chart1: 'hsl(220 70% 50%)',
    chart2: 'hsl(160 60% 45%)',
    chart3: 'hsl(30 80% 55%)',
    chart4: 'hsl(280 65% 60%)',
    chart5: 'hsl(340 75% 55%)',
  },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};

export function getScreenOptions(colorScheme: 'light' | 'dark', title: string = '') {
  return {
    title,
    headerTransparent: false,
    headerShadowVisible: false,
    headerStyle: {
      backgroundColor: NAV_THEME[colorScheme].colors.background,
    },
  };
}
