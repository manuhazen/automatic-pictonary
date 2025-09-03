import React from 'react';
import { GestureResponderEvent, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

type Props = {
  title: string;
  onPress?: (e: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: ViewStyle;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md';
  leftIcon?: React.ReactNode;
};

export function Button({ title, onPress, disabled, style, variant = 'primary', size = 'md', leftIcon }: Props) {
  const cs = useColorScheme() ?? 'light';
  const bgPrimary = Colors[cs].tint;
  const textOnPrimary = cs === 'dark' ? '#1f2937' : '#0f172a';
  const height = size === 'sm' ? 38 : 46;
  const paddingH = size === 'sm' ? 12 : 16;

  const base: ViewStyle = {
    height,
    paddingHorizontal: paddingH,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    opacity: disabled ? 0.6 : 1,
  } as any;

  let themed: ViewStyle = {} as any;
  let textColor = '#111827';
  switch (variant) {
    case 'primary':
      themed = { backgroundColor: bgPrimary } as any;
      textColor = textOnPrimary;
      break;
    case 'outline':
      themed = { borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#ffffff' } as any;
      textColor = '#111827';
      break;
    case 'ghost':
      themed = { backgroundColor: 'transparent' } as any;
      textColor = Colors[cs].text;
      break;
  }

  return (
    <TouchableOpacity style={[base, themed, style]} onPress={onPress} disabled={disabled} activeOpacity={0.8}>
      {leftIcon}
      <Text style={{ color: textColor, fontWeight: '600' }}>{title}</Text>
    </TouchableOpacity>
  );
}

