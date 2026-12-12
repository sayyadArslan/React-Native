import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

type StarP = { x: number; size: number; dur: number; delay: number; h: number; op: number };

function StarDot({ x, size, dur, delay, h, op }: StarP) {
  const y = useSharedValue(-10);
  useEffect(() => {
    y.value = withDelay(delay, withRepeat(withTiming(h + 10, { duration: dur, easing: Easing.linear }), -1, false));
  }, [y, delay, dur, h]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x, width: size, height: size, borderRadius: size, backgroundColor: '#fff', opacity: op }, st]}
    />
  );
}

export function Starfield() {
  const { width, height } = useWindowDimensions();
  const stars = useMemo<StarP[]>(
    () =>
      Array.from({ length: 36 }, () => ({
        x: Math.random() * width,
        size: 1 + Math.random() * 2,
        dur: 3000 + Math.random() * 7000,
        delay: Math.random() * 4000,
        h: height,
        op: 0.3 + Math.random() * 0.6,
      })),
    [width, height]
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((s, i) => (
        <StarDot key={i} {...s} />
      ))}
    </View>
  );
}