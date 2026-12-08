import type { ViewStyle } from 'react-native';

/** 全局配色：简洁浅色 */
export const colors = {
  bg: '#F4F6F8',
  card: '#FFFFFF',
  text: '#101828',
  sub: '#667085',
  faint: '#98A2B3',
  border: '#EDEFF2',
  track: '#EEF1F5',
  primary: '#2563EB',
  primarySoft: '#EAF1FE',
  successSoft: '#E7F7F0',
  carbs: '#3B82F6',
  protein: '#10B981',
  fat: '#F5A524',
  danger: '#E5484D',
  white: '#FFFFFF',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
};

export const cardShadow: ViewStyle = {
  shadowColor: '#101828',
  shadowOpacity: 0.05,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};
