import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

export function ScanFrame({ color }: { color: string }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: 220, duration: 1600, useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 1600, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [y]);
  const corner = [s.corner, { borderColor: color }];
  return (
    <View style={s.box}>
      <View style={[corner, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 }]} />
      <View style={[corner, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 }]} />
      <View style={[corner, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
      <View style={[corner, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 }]} />
      <Animated.View style={[s.line, { backgroundColor: color, transform: [{ translateY: y }] }]} />
    </View>
  );
}
const s = StyleSheet.create({
  box: { width: 250, height: 250 },
  corner: { position: 'absolute', width: 40, height: 40 },
  line: { height: 3, marginHorizontal: 12, marginTop: 14, borderRadius: 2 },
});