import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { COLORS } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  color?: string;
  small?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function NeonButton({ label, onPress, color = COLORS.cyan, small, disabled, style }: Props) {
  const sc = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => { sc.value = withSpring(0.94, { damping: 15 }); }}
      onPressOut={() => { sc.value = withSpring(1, { damping: 12 }); }}
    >
      <Animated.View
        style={[
          s.btn,
          small && s.small,
          { borderColor: color, shadowColor: color, opacity: disabled ? 0.45 : 1 },
          anim,
          style,
        ]}
      >
        <Text style={[s.label, small && { fontSize: 14 }, { color }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: {
    backgroundColor: COLORS.panel,
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: 'center',
    shadowOpacity: 0.9,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  small: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  label: { fontSize: 20, fontWeight: '900', letterSpacing: 2 },
});