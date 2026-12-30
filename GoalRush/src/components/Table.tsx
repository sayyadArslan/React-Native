'use no memo';
import { useRef } from 'react';
import { View, GestureResponderEvent } from 'react-native';
import { W, H, BALL_R, GOAL_TOP, GOAL_BOTTOM, RODS, C, manY } from '../constants/game';
import type { useGameEngine } from '../hooks/useGameEngine';

type Props = { engine: ReturnType<typeof useGameEngine>; scale: number };

export default function Table({ engine, scale: s }: Props) {
  const g = engine.world.current;
  const finger = useRef<{ id: string; x: number; y: number; lastY: number; moved: boolean } | null>(null);
  const line = 'rgba(255,255,255,0.5)';

  const start = (e: GestureResponderEvent) => {
    const t = e.nativeEvent.changedTouches[0];
    if (!finger.current) finger.current = { id: t.identifier, x: t.pageX, y: t.pageY, lastY: t.pageY, moved: false };
  };
  const move = (e: GestureResponderEvent) => {
    const f = finger.current;
    const t = e.nativeEvent.changedTouches.find((c) => c.identifier === f?.id);
    if (!f || !t) return;
    engine.drag(((t.pageY - f.lastY) / s) * 1.6);
    f.lastY = t.pageY;
    if (Math.abs(t.pageY - f.y) > 10 || Math.abs(t.pageX - f.x) > 10) f.moved = true;
    if (t.pageX - f.x < -35) engine.pull(); // swipe back to lift, let go to power shot
  };
  const end = (e: GestureResponderEvent) => {
    if (!e.nativeEvent.changedTouches.some((c) => c.identifier === finger.current?.id)) return;
    if (finger.current && !finger.current.moved) engine.kick();
    engine.release();
    finger.current = null;
  };

  const box = (x: number, y: number, w: number, h: number, color: string, r = 0) => ({
    position: 'absolute' as const, left: x * s, top: y * s, width: w * s, height: h * s,
    backgroundColor: color, borderRadius: r * s,
  });
  const ring = { borderWidth: 2, borderColor: line };

  return (
    <View style={{ padding: 22 * s, backgroundColor: '#3E6E7C', borderRadius: 26 * s, borderWidth: 4 * s, borderColor: '#C9D6DE', elevation: 10 }}
      onTouchStart={start} onTouchMove={move} onTouchEnd={end} onTouchCancel={end}>
      <View pointerEvents="none" style={{ width: W * s, height: H * s, backgroundColor: '#55525A' }}>
        <View style={box(498, 0, 4, H, line)} />
        <View style={[box(390, 170, 220, 220, 'transparent', 110), ring]} />
        <View style={[box(-4, 120, 154, 320, 'transparent'), ring]} />
        <View style={[box(W - 150, 120, 154, 320, 'transparent'), ring]} />
        {[-18, W].map((x) => <View key={x} style={box(x, GOAL_TOP, 18, GOAL_BOTTOM - GOAL_TOP, '#0A0A0A', 4)} />)}

        {RODS.map((r, i) => {
          const st = g.rods[i];
          const dir = r.team === 0 ? 1 : -1;
          const lean = st.angle * dir;
          const on = i === g.active;
          return (
            <View key={i}>
              {on && <View style={box(r.x - 17, 0, 34, H, 'rgba(120,255,160,0.35)', 17)} />}
              <View style={box(r.x - 7, -22, 14, H + 44, '#B8C4CE', 7)} />
              <View style={box(r.x - 3, -22, 4, H + 44, '#F4F8FB')} />
              <View style={box(r.x - 14, r.team === 0 ? H + 2 : -22, 28, 20, on ? '#4ADE80' : '#1B1B1F', 8)} />
              {Array.from({ length: r.men }, (_, m) => {
                const y = manY(r.men, m) + st.off;
                const color = r.team === 0 ? C.red : C.yellow;
                return (
                  <View key={m}>
                    <View style={box(r.x - 18 + lean * 6, y - 26, 44, 60, 'rgba(0,0,0,0.3)', 16)} />
                    <View style={box(r.x - 13 + lean * 38, y - 17, 26, 34, '#F5F5F5', 6)} />
                    <View style={[box(r.x - 22 + lean * 8, y - 31, 44, 62, color, 15), { borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.4)' }]} />
                    <View style={box(r.x - 15 + lean * 13, y - 15, 30, 30, '#F1BE91', 15)} />
                    <View style={box(r.x - 15 + lean * 10, y - 15, 27, 30, '#17110F', 14)} />
                  </View>
                );
              })}
            </View>
          );
        })}

        <View style={box(g.ball.x - BALL_R + 4, g.ball.y - BALL_R + 6, BALL_R * 2, BALL_R * 2, 'rgba(0,0,0,0.35)', BALL_R)} />
        <View style={[box(g.ball.x - BALL_R, g.ball.y - BALL_R, BALL_R * 2, BALL_R * 2, C.white, BALL_R),
          { borderWidth: 1.5, borderColor: '#000', alignItems: 'center', justifyContent: 'center' }]}>
          <View style={{ width: 11 * s, height: 11 * s, borderRadius: 3 * s, backgroundColor: '#000' }} />
        </View>
      </View>
    </View>
  );
}