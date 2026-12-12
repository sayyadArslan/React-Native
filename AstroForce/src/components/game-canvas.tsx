'use no memo';
import React from 'react';
import { Canvas, Circle, Group, LinearGradient, Path, Points, Rect, vec } from '@shopify/react-native-skia';
import type { Engine, PickupType } from '@/game/engine';
import { BOSS_PATH, ENEMY_PATHS, PLAYER_CORE, PLAYER_PATH, ROCK_PATHS } from '@/game/shapes';

const PICK: Record<PickupType, string> = {
  coin: '#FFC934',
  shield: '#2FE6FF',
  power: '#B36BFF',
  bomb: '#FF4D5E',
  heal: '#3DFF9A',
  weapon: '#FF7BD5',
};
const ENEMY_COL = ['#FF4D5E', '#FF8A2F', '#9B5CFF', '#FFE14D', '#3DFFD0'];

export function GameCanvas({ e, body, accent }: { e: Engine; body: string; accent: string }) {
  const sx = (Math.random() - 0.5) * e.shake;
  const sy = (Math.random() - 0.5) * e.shake;
  const flick = Math.sin(e.time * 60) * 3;
  const showShip = e.outcome !== 'lost' && (e.invul <= 0 || Math.floor(e.time * 20) % 2 === 0);

  const layers = [0, 1, 2].map((l) => e.stars.filter((s) => s.l === l).map((s) => ({ x: s.x, y: s.y })));
  const pBullets = e.bullets.filter((b) => !b.missile).flatMap((b) => [{ x: b.x, y: b.y }, { x: b.x, y: b.y + 18 }]);
  const missiles = e.bullets.filter((b) => b.missile);
  const eBullets = e.ebullets.map((b) => ({ x: b.x, y: b.y }));

  const mega = e.megaT > 0;
  const beamCol = mega ? '#FFC934' : body;
  const lw = e.laserW * (1 + 0.12 * Math.sin(e.time * 50));
  const beamBottom = e.py - 24;

  return (
    <Canvas style={{ flex: 1 }} pointerEvents="none">
      <Rect x={0} y={0} width={e.w} height={e.h}>
        <LinearGradient start={vec(0, 0)} end={vec(0, e.h)} colors={['#02030F', '#0A1030', '#1A0B3B']} />
      </Rect>

      <Group transform={[{ translateX: sx }, { translateY: sy }]}>
        {layers.map((pts, l) => (
          <Points key={l} points={pts} mode="points" color="#FFFFFF" opacity={0.3 + l * 0.3}
            style="stroke" strokeWidth={1 + l} strokeCap="round" />
        ))}

        {e.pickups.map((p, i) => (
          <Group key={i}>
            <Circle cx={p.x} cy={p.y} r={15} color={PICK[p.type]} opacity={0.28} />
            <Circle cx={p.x} cy={p.y} r={8} color={PICK[p.type]} />
            <Circle cx={p.x} cy={p.y} r={3} color="#FFFFFF" />
          </Group>
        ))}

        {e.rocks.map((r, i) => (
          <Group key={i} transform={[{ translateX: r.x }, { translateY: r.y }, { rotate: r.rot }, { scale: r.r }]}>
            <Path path={ROCK_PATHS[r.shape]} color={r.flash > 0 ? '#FFFFFF' : '#7A6A5A'} />
            <Path path={ROCK_PATHS[r.shape]} color="#C9B89E" style="stroke" strokeWidth={0.08} />
            <Circle cx={-0.25} cy={-0.2} r={0.18} color="#5A4C40" />
            <Circle cx={0.3} cy={0.25} r={0.12} color="#5A4C40" />
          </Group>
        ))}

        {e.enemies.map((en, i) => {
          const c = en.flash > 0 ? '#FFFFFF' : en.boss ? '#D13BFF' : ENEMY_COL[en.kind];
          return (
            <Group key={i} transform={[{ translateX: en.x }, { translateY: en.y }, { scale: en.r }]}>
              <Path path={en.boss ? BOSS_PATH : ENEMY_PATHS[en.kind]} color={c} />
              <Circle cx={0} cy={0.1} r={0.24} color="#FFE08A" />
            </Group>
          );
        })}

        {e.laserOn && showShip && (
          <Group>
            <Rect x={e.px - lw} y={0} width={lw * 2} height={beamBottom} color={beamCol} opacity={0.25} />
            <Rect x={e.px - lw / 2} y={0} width={lw} height={beamBottom} color={beamCol} opacity={0.7} />
            <Rect x={e.px - lw / 5} y={0} width={(lw / 5) * 2} height={beamBottom} color="#FFFFFF" />
          </Group>
        )}

        <Points points={pBullets} mode="lines" color={body} opacity={0.35} style="stroke" strokeWidth={9} strokeCap="round" />
        <Points points={pBullets} mode="lines" color="#FFFFFF" style="stroke" strokeWidth={3.5} strokeCap="round" />

        {missiles.map((b, i) => (
          <Group key={i}>
            <Circle cx={b.x - b.vx * 0.03} cy={b.y - b.vy * 0.03} r={5} color="#FF8A2F" opacity={0.5} />
            <Circle cx={b.x} cy={b.y} r={5.5} color="#FFE08A" />
            <Circle cx={b.x} cy={b.y} r={2.5} color="#FFFFFF" />
          </Group>
        ))}

        <Points points={eBullets} mode="points" color="#FF2D55" opacity={0.45} style="stroke" strokeWidth={18} strokeCap="round" />
        <Points points={eBullets} mode="points" color="#FFD0D8" style="stroke" strokeWidth={8} strokeCap="round" />

        {showShip && (
          <Group>
            <Circle cx={e.px - 9} cy={e.py + 26 + flick} r={4.5} color="#FFB347" />
            <Circle cx={e.px + 9} cy={e.py + 26 + flick} r={4.5} color="#FFB347" />
            <Group transform={[{ translateX: e.px }, { translateY: e.py }, { scale: 26 }]}>
              <Path path={PLAYER_PATH} color={body} />
              <Path path={PLAYER_CORE} color={accent} />
            </Group>
            {e.shield > 0 && (
              <Circle cx={e.px} cy={e.py} r={38} color="#2FE6FF" style="stroke" strokeWidth={2.5}
                opacity={e.shield < 1.5 ? 0.4 + 0.4 * Math.sin(e.time * 25) : 0.85} />
            )}
            {e.overT > 0 && (
              <Circle cx={e.px} cy={e.py} r={44 + Math.sin(e.time * 20) * 3} color="#FF4D9E" style="stroke" strokeWidth={3} opacity={0.8} />
            )}
          </Group>
        )}

        {e.parts.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={p.size * (p.life / p.max) + 0.5} color={p.color} opacity={p.life / p.max} />
        ))}
      </Group>

      {e.slowT > 0 && <Rect x={0} y={0} width={e.w} height={e.h} color="#2FE6FF" opacity={0.09} />}
    </Canvas>
  );
}