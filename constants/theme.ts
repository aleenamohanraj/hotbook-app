/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  primary: '#ED3F5E', // Hotbook Pink
  secondary: '#FB7185',
  accent: '#ED3F5E',
  gold: '#FBBF24',
  light: {
    text: '#000000',
    textMuted: '#6B7280',
    background: '#FAF7F2', // Cream Background
    surface: '#FFFFFF',
    border: '#E5E7EB',
    tint: '#ED3F5E',
    icon: '#6B7280',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: '#ED3F5E',
  },
  dark: {
    text: '#F9FAFB',
    textMuted: '#9CA3AF',
    background: '#0F172A',
    surface: '#1E293B',
    border: '#334155',
    tint: '#818CF8',
    icon: '#9CA3AF',
    tabIconDefault: '#4B5563',
    tabIconSelected: '#818CF8',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
