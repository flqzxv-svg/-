import { Platform } from 'react-native';

// Единая тёплая цветовая система приложения Аартык.
export const colors = {
  background: '#F7F6F0',
  white: '#FFFFFF',
  text: '#13292F',
  secondary: '#637371',
  accent: '#A13C30',
  green: '#DCE7DF',
  active: '#EEDAD3',
  border: '#DADDD5',
  chip: '#EBE9DF',
  dark: '#13292F',
  playerButton: '#DCE7DF',
  playerSecondary: '#637371',
  placeholder: '#EBE9DF',
  success: '#527B70',
  warning: '#B58A42',
  danger: '#A13C30',
};

export const fonts = {
  heading: Platform.select({ web: 'Georgia, serif', android: 'serif', ios: 'Georgia', default: 'serif' }),
};

export const radius = { small: 10, medium: 14, large: 18, full: 100 };
export const spacing = { small: 8, medium: 16, large: 20, section: 24 };
