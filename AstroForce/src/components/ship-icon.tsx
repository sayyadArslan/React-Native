import React from 'react';
import { Canvas, Group, Path } from '@shopify/react-native-skia';
import { PLAYER_CORE, PLAYER_PATH } from '@/game/shapes';

export function ShipIcon({ size = 160, body, accent }: { size?: number; body: string; accent: string }) {
  const c = size / 2;
  return (
    <Canvas style={{ width: size, height: size }}>
      <Group transform={[{ translateX: c }, { translateY: c }, { scale: size * 0.42 }]}>
        <Path path={PLAYER_PATH} color={body} />
        <Path path={PLAYER_CORE} color={accent} />
      </Group>
    </Canvas>
  );
}