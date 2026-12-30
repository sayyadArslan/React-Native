'use no memo';
import { useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { W, H, BALL_R, MAN_R, GOAL_TOP, GOAL_BOTTOM, MATCH_SECONDS, RODS, LEVELS, Level, manY, rodLimit } from '../constants/game';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const serve = (dir: number) => ({ x: W / 2, y: H / 2, vx: dir * 170, vy: (Math.random() - 0.5) * 280 });
const fresh = () => ({
  ball: serve(Math.random() < 0.5 ? -1 : 1),
  rods: RODS.map(() => ({ off: 0, target: 0, vy: 0, kick: 0, cool: 0, angle: 0, power: 720 })),
  active: 3, pulled: false, score: [0, 0], time: MATCH_SECONDS, wait: 1, idle: 0, goal: -1, over: false,
});

export function useGameEngine(level: Level, paused: boolean) {
  const world = useRef(fresh());
  const [, setFrame] = useState(0);

  const shoot = (i: number, power = 720) => {
    const r = world.current.rods[i];
    if (r.cool <= 0) { r.kick = 0.18; r.cool = 0.3; r.power = power; }
  };
  // controls for your glowing rod
  const kick = () => shoot(world.current.active);
  const drag = (dy: number) => {
    const g = world.current, r = g.rods[g.active], lim = rodLimit(RODS[g.active].men);
    r.target = clamp(r.target + dy, -lim, lim);
  };
  const pull = () => { world.current.pulled = true; };
  const release = () => {
    if (world.current.pulled) { world.current.pulled = false; shoot(world.current.active, 920); }
  };
  const restart = () => { world.current = fresh(); };

  const step = (dt: number) => {
    const g = world.current, b = g.ball, ai = LEVELS[level];

    // glow moves to your rod nearest the ball
    if (!g.pulled && g.rods[g.active].kick <= 0) {
      RODS.forEach((r, i) => {
        if (r.team === 0 && Math.abs(r.x - b.x) + 25 < Math.abs(RODS[g.active].x - b.x)) g.active = i;
      });
    }

    g.rods.forEach((r, i) => {
      const { team, men, x } = RODS[i];
      const lim = rodLimit(men);
      r.kick = Math.max(0, r.kick - dt);
      r.cool = Math.max(0, r.cool - dt);
      if (team === 1) {
        const aimY = b.y + Math.sin(g.time * 3 + i) * ai.error;
        let best = 9999;
        for (let m = 0; m < men; m++) {
          const need = aimY - manY(men, m);
          if (Math.abs(need - r.off) < Math.abs(best - r.off)) best = need;
        }
        r.target = r.off + clamp(best - r.off, -ai.speed * dt, ai.speed * dt);
        if (x - b.x > 0 && x - b.x < 45) shoot(i, 640);
      } else if (i === 0 && g.active !== 0) {
        // goalkeeper helps while you play another rod
        r.target = r.off + clamp(b.y - H / 2 - r.off, -110 * dt, 110 * dt);
      }
      const next = clamp(r.target, -lim, lim);
      r.vy = clamp((next - r.off) / dt, -700, 700);
      r.off = next;
      const want = r.kick > 0 ? 1 : g.pulled && i === g.active ? -1 : 0;
      r.angle += (want - r.angle) * Math.min(1, dt * 25);
    });

    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) g.goal = -1; return; }

    b.x += b.vx * dt; b.y += b.vy * dt;
    const slow = Math.exp(-0.45 * dt);
    b.vx *= slow; b.vy *= slow;
    if (b.y < BALL_R) { b.y = BALL_R; b.vy = Math.abs(b.vy) * 0.85; }
    if (b.y > H - BALL_R) { b.y = H - BALL_R; b.vy = -Math.abs(b.vy) * 0.85; }
    const inGoal = b.y > GOAL_TOP && b.y < GOAL_BOTTOM;
    if (!inGoal && b.x < BALL_R) { b.x = BALL_R; b.vx = Math.abs(b.vx) * 0.85; }
    if (!inGoal && b.x > W - BALL_R) { b.x = W - BALL_R; b.vx = -Math.abs(b.vx) * 0.85; }

    if (b.x < -BALL_R || b.x > W + BALL_R) {
      const scorer = b.x > W ? 0 : 1;
      g.score[scorer]++;
      g.goal = scorer; g.wait = 1.5;
      g.ball = serve(scorer === 0 ? 1 : -1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }

    g.rods.forEach((r, i) => {
      const { team, men, x } = RODS[i];
      const dir = team === 0 ? 1 : -1;
      for (let m = 0; m < men; m++) {
        const y = manY(men, m) + r.off;
        const dx = b.x - x, dy = b.y - y, ahead = dx * dir, min = BALL_R + MAN_R;
        // a kick always sends the ball forward, even from just behind
        if (r.kick > 0 && ahead > -55 && ahead < 60 && Math.abs(dy) < min) {
          b.vx = dir * r.power; b.vy = dy * 7 + r.vy * 0.25;
          r.kick = 0.08; r.angle = 1;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          return;
        }
        // lifted or approached from behind: the ball rolls under
        if (r.angle < -0.5 || ahead < -8) continue;
        const d = Math.hypot(dx, dy);
        if (d >= min || d === 0) continue;
        const nx = dx / d, ny = dy / d;
        b.x = x + nx * min; b.y = y + ny * min;
        const vn = b.vx * nx + (b.vy - r.vy) * ny;
        if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; }
      }
    });

    const speed = Math.hypot(b.vx, b.vy);
    if (speed > 920) { b.vx *= 920 / speed; b.vy *= 920 / speed; }
    g.idle = speed < 45 ? g.idle + dt : 0;
    if (g.idle > 1.5) { b.vx = (Math.random() - 0.5) * 400; b.vy = (Math.random() - 0.5) * 300; g.idle = 0; }

    g.time = Math.max(0, g.time - dt);
    if (g.time === 0) g.over = true;
  };

  useEffect(() => {
    let id = 0, last = 0;
    const loop = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.033) : 0;
      last = t;
      if (dt && !paused && !world.current.over) {
        for (let s = 0; s < 4 && !world.current.over; s++) step(dt / 4);
        setFrame((f) => f + 1);
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [paused, level]);

  return { world, kick, drag, pull, release, restart };
}