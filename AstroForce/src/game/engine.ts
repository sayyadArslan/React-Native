import type { SpecialType, WeaponType } from '@/constants/theme';

export type PickupType = 'coin' | 'shield' | 'power' | 'bomb' | 'heal' | 'weapon';

export interface Bullet {
  x: number; y: number; vx: number; vy: number; dmg: number; r: number;
  homing?: boolean; missile?: boolean;
}
export interface Enemy {
  x: number; y: number; baseX: number; vy: number;
  hp: number; maxHp: number; r: number; kind: number;
  t: number; cd: number; flash: number; boss: boolean; phase: number; rage?: boolean;
}
export interface Rock {
  x: number; y: number; vx: number; vy: number; r: number;
  hp: number; maxHp: number; rot: number; vr: number; flash: number; shape: number;
}
export interface Pickup { x: number; y: number; type: PickupType }
export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }
export interface Star { x: number; y: number; v: number; l: number }
export interface Stats { damage: number; fireRate: number; health: number }

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const dist2 = (ax: number, ay: number, bx: number, by: number) => {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy;
};

const PATTERNS: number[][] = [[0], [-9, 9], [-14, 0, 14], [-20, -7, 7, 20]];
const WEAPONS: WeaponType[] = ['blaster', 'spread', 'missile', 'laser'];
const FIRE_MULT: Record<WeaponType, number> = { blaster: 1, spread: 1.15, missile: 2.4, laser: 1 };

export class Engine {
  readonly w: number;
  readonly h: number;
  readonly level: number;
  readonly baseWeapon: WeaponType;
  readonly specialType: SpecialType;

  px: number; py: number; tx: number; ty: number;
  hp: number; maxHp: number;
  shield = 0; power = 1; invul = 0; fireCd = 0;

  weapon: WeaponType;
  weaponT = 0;
  special = 0; // 0..100
  slowT = 0; megaT = 0; overT = 0;
  laserOn = false; laserW = 0;

  bullets: Bullet[] = [];
  ebullets: Bullet[] = [];
  enemies: Enemy[] = [];
  rocks: Rock[] = [];
  pickups: Pickup[] = [];
  parts: Particle[] = [];
  stars: Star[] = [];

  coins = 0; score = 0; bombs = 1; kills = 0;
  rocksKilled = 0; bossKills = 0; specialsUsed = 0;
  combo = 0; comboT = 0;
  toSpawn: number; spawnCd = 0.3; rockCd = 4;
  hasBoss: boolean; bossSpawned = false;
  status: 'playing' | 'won' | 'lost' = 'playing';
  outcome: null | 'won' | 'lost' = null;
  endTimer = 0; shake = 0; time = 0;

  private dmg: number;
  private fireInt: number;

  constructor(w: number, h: number, level: number, stats: Stats, weapon: WeaponType, special: SpecialType) {
    this.w = w; this.h = h; this.level = level;
    this.baseWeapon = weapon; this.weapon = weapon; this.specialType = special;
    this.px = this.tx = w / 2;
    this.py = this.ty = h * 0.8;
    this.maxHp = 100 + stats.health * 25;
    this.hp = this.maxHp;
    this.dmg = 2 + stats.damage * 0.8;
    this.fireInt = 0.26 * Math.pow(0.93, stats.fireRate);
    this.toSpawn = Math.min(60, 12 + level * 2);
    this.hasBoss = level % 5 === 0;
    for (let i = 0; i < 48; i++) {
      const l = i % 3;
      this.stars.push({ x: Math.random() * w, y: Math.random() * h, v: [25, 60, 110][l], l });
    }
  }

  setTarget(x: number, y: number) {
    this.tx = clamp(x, 24, this.w - 24);
    this.ty = clamp(y, this.h * 0.3, this.h - 70);
  }

  update(raw: number) {
    if (this.status !== 'playing') return;
    const dt = Math.min(raw, 0.033);
    this.time += dt;
    this.updateFx(dt);
    if (this.outcome) {
      this.laserOn = false;
      this.endTimer -= dt;
      if (this.endTimer <= 0) this.status = this.outcome;
      return;
    }
    this.slowT = Math.max(0, this.slowT - dt);
    this.megaT = Math.max(0, this.megaT - dt);
    this.overT = Math.max(0, this.overT - dt);
    this.special = Math.min(100, this.special + 2.5 * dt);
    const edt = this.slowT > 0 ? dt * 0.35 : dt; // enemy time

    this.movePlayer(dt);
    this.autoFire(dt);
    this.spawn(edt);
    this.updateBullets(dt, edt);
    this.updateEnemies(edt);
    this.updateRocks(edt);
    this.updatePickups(dt);
    this.checkWin();
  }

  useBomb() {
    if (this.bombs <= 0 || this.outcome) return;
    this.bombs--;
    this.ebullets.length = 0;
    for (const e of this.enemies) {
      e.hp -= e.boss ? 40 : 9999;
      e.flash = 0.2;
    }
    for (const r of this.rocks) r.hp = 0;
    this.shake = 16;
    this.explode(this.px, this.py - 120, 40, '#FFFFFF');
  }

  useSpecial() {
    if (this.special < 100 || this.outcome) return;
    this.special = 0;
    this.specialsUsed++;
    if (this.specialType === 'slow') this.slowT = 5;
    else if (this.specialType === 'mega') { this.megaT = 3; this.shake = 8; }
    else if (this.specialType === 'overdrive') this.overT = 5;
    else {
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (i - 5.5) * 0.22;
        this.bullets.push({
          x: this.px, y: this.py - 20, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300,
          dmg: this.dmg * 3, r: 7, homing: true, missile: true,
        });
      }
    }
    this.explode(this.px, this.py, 16, '#FFFFFF');
  }

  // ---------- internals ----------
  private updateFx(dt: number) {
    for (const s of this.stars) {
      s.y += s.v * dt;
      if (s.y > this.h) { s.y = -2; s.x = Math.random() * this.w; }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) this.parts.splice(i, 1);
    }
    this.shake = Math.max(0, this.shake - 40 * dt);
    this.comboT = Math.max(0, this.comboT - dt);
  }

  private movePlayer(dt: number) {
    const k = Math.min(1, dt * 16);
    this.px = clamp(this.px + (this.tx - this.px) * k, 24, this.w - 24);
    this.py = clamp(this.py + (this.ty - this.py) * k, this.h * 0.3, this.h - 70);
    this.shield = Math.max(0, this.shield - dt);
    this.invul = Math.max(0, this.invul - dt);
  }

  private autoFire(dt: number) {
    this.weaponT = Math.max(0, this.weaponT - dt);
    if (this.weaponT <= 0) this.weapon = this.baseWeapon;

    this.laserOn = this.megaT > 0 || this.weapon === 'laser';
    if (this.laserOn) this.fireLaser(dt);
    if (this.weapon === 'laser') return;

    this.fireCd -= dt;
    if (this.fireCd > 0) return;
    this.fireCd = this.fireInt * FIRE_MULT[this.weapon] * (this.overT > 0 ? 0.5 : 1);

    const y = this.py - 24;
    if (this.weapon === 'blaster') {
      for (const o of PATTERNS[this.power - 1]) {
        this.bullets.push({ x: this.px + o, y, vx: o * 5, vy: -760, dmg: this.dmg, r: 5 });
      }
    } else if (this.weapon === 'spread') {
      const n = 2 + this.power;
      for (let k = 0; k < n; k++) {
        const a = (k - (n - 1) / 2) * 0.17;
        this.bullets.push({ x: this.px, y, vx: Math.sin(a) * 760, vy: -Math.cos(a) * 760, dmg: this.dmg * 0.65, r: 5 });
      }
    } else {
      const n = 1 + Math.ceil(this.power / 2);
      for (let k = 0; k < n; k++) {
        const o = k - (n - 1) / 2;
        this.bullets.push({
          x: this.px + o * 16, y, vx: o * 120, vy: -300,
          dmg: this.dmg * 2.4, r: 7, homing: true, missile: true,
        });
      }
    }
  }

  private fireLaser(dt: number) {
    const mega = this.megaT > 0;
    const w = mega ? 46 : 8 + this.power * 3;
    this.laserW = w;
    const dps = mega ? 70 : (this.dmg / this.fireInt) * 0.8 * (1 + (this.power - 1) * 0.3);
    const dmg = dps * dt;
    const yTop = this.py - 24;
    let hitY = -1;
    for (const e of this.enemies) {
      if (e.hp > 0 && e.y + e.r > 0 && e.y < yTop && Math.abs(e.x - this.px) < e.r + w / 2) {
        e.hp -= dmg; e.flash = 0.06;
        hitY = Math.max(hitY, e.y + e.r);
      }
    }
    for (const r of this.rocks) {
      if (r.hp > 0 && r.y + r.r > 0 && r.y < yTop && Math.abs(r.x - this.px) < r.r + w / 2) {
        r.hp -= dmg; r.flash = 0.06;
        hitY = Math.max(hitY, r.y + r.r);
      }
    }
    if (hitY > 0 && Math.random() < 0.6) this.spark(this.px + rnd(-8, 8), hitY);
  }

  private nearestEnemy(x: number, y: number): Enemy | null {
    let best: Enemy | null = null;
    let bd = Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.y < 0) continue;
      const d = dist2(x, y, e.x, e.y);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  private spawn(edt: number) {
    if (this.toSpawn > 0) {
      this.spawnCd -= edt;
      if (this.spawnCd <= 0) {
        if (this.level >= 4 && this.toSpawn >= 3 && Math.random() < 0.25) {
          const cx = rnd(110, this.w - 110);
          for (let i = -1; i <= 1; i++) this.spawnEnemy(cx + i * 55, undefined, Math.abs(i) * 30);
          this.toSpawn -= 3;
          this.spawnCd = 2;
        } else {
          this.spawnEnemy();
          this.toSpawn--;
          this.spawnCd = Math.max(0.4, 1.1 - this.level * 0.015);
        }
      }
    } else if (this.hasBoss && !this.bossSpawned && this.enemies.length === 0) {
      this.spawnBoss();
    }

    // asteroids
    if (this.level >= 3 && (this.toSpawn > 0 || this.enemies.length > 0)) {
      this.rockCd -= edt;
      if (this.rockCd <= 0) {
        this.spawnRock();
        this.rockCd = Math.max(1.6, 5 - this.level * 0.08) + rnd(0, 1.5);
      }
    }
  }

  private spawnEnemy(x?: number, forceKind?: number, yOff = 0) {
    const L = this.level;
    const pool = [0, 0, 0];
    if (L >= 2) pool.push(3);
    if (L >= 3) pool.push(1);
    if (L >= 5) pool.push(4);
    if (L >= 7) pool.push(2);
    const kind = forceKind ?? pool[Math.floor(Math.random() * pool.length)];
    const r = [18, 22, 30, 16, 22][kind];
    const hp = [1, 1.8, 5, 0.8, 2.5][kind] * (3 + L * 0.8);
    const baseX = x ?? rnd(r + 40, this.w - r - 40);
    this.enemies.push({
      x: baseX, baseX, y: -r - yOff, vy: [110, 70, 45, 60, 80][kind] + L,
      hp, maxHp: hp, r, kind, t: Math.random() * 6, cd: rnd(0.8, 2), flash: 0, boss: false, phase: 0,
    });
  }

  private spawnBoss() {
    this.bossSpawned = true;
    const r = Math.min(64, this.w * 0.17);
    const hp = 100 + this.level * 20;
    this.enemies.push({
      x: this.w / 2, baseX: this.w / 2, y: -r, vy: 0,
      hp, maxHp: hp, r, kind: 9, t: 0, cd: 1.5, flash: 0, boss: true, phase: 0,
    });
  }

  private spawnRock(x?: number, y?: number, small = false) {
    const big = !small && Math.random() < 0.3;
    const r = small ? rnd(12, 16) : big ? rnd(30, 42) : rnd(16, 26);
    const hp = (big ? 14 : small ? 3 : 5) + this.level * 0.9;
    this.rocks.push({
      x: x ?? rnd(r, this.w - r), y: y ?? -r,
      vx: rnd(-50, 50), vy: rnd(90, 150) + this.level * 2,
      r, hp, maxHp: hp, rot: rnd(0, 6.28), vr: rnd(-1.5, 1.5), flash: 0,
      shape: Math.floor(Math.random() * 2),
    });
  }

  private updateBullets(dt: number, edt: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.homing) {
        const t = this.nearestEnemy(b.x, b.y);
        let ang = Math.atan2(b.vy, b.vx);
        if (t) {
          let d = Math.atan2(t.y - b.y, t.x - b.x) - ang;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          const turn = 5 * dt;
          ang += clamp(d, -turn, turn);
        }
        b.vx = Math.cos(ang) * 560; b.vy = Math.sin(ang) * 560;
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      let dead = b.y < -20 || b.y > this.h + 20 || b.x < -20 || b.x > this.w + 20;
      let hit = false;
      if (!dead) {
        for (const e of this.enemies) {
          if (e.hp > 0 && dist2(b.x, b.y, e.x, e.y) < (e.r + b.r) ** 2) {
            e.hp -= b.dmg; e.flash = 0.08;
            hit = true;
            break;
          }
        }
        if (!hit) {
          for (const r of this.rocks) {
            if (r.hp > 0 && dist2(b.x, b.y, r.x, r.y) < (r.r + b.r) ** 2) {
              r.hp -= b.dmg; r.flash = 0.08;
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          dead = true;
          if (b.missile) this.explode(b.x, b.y, 6, '#FFB347'); else this.spark(b.x, b.y);
        }
      }
      if (dead) this.bullets.splice(i, 1);
    }
    for (let i = this.ebullets.length - 1; i >= 0; i--) {
      const b = this.ebullets[i];
      b.x += b.vx * edt; b.y += b.vy * edt;
      if (b.y > this.h + 20 || b.y < -40 || b.x < -30 || b.x > this.w + 30) {
        this.ebullets.splice(i, 1);
        continue;
      }
      if (dist2(b.x, b.y, this.px, this.py) < (b.r + 13) ** 2) {
        this.ebullets.splice(i, 1);
        this.hurt(b.dmg);
      }
    }
  }

  private updateEnemies(dt: number) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) { this.kill(e); this.enemies.splice(i, 1); continue; }
      e.t += dt; e.flash = Math.max(0, e.flash - dt);
      if (e.boss) this.bossAI(e, dt); else this.enemyAI(e, dt);
      if (e.y > this.h + e.r + 10) { this.enemies.splice(i, 1); continue; }
      if (!this.outcome && dist2(e.x, e.y, this.px, this.py) < (e.r + 14) ** 2) {
        this.hurt(25);
        if (e.boss) e.hp -= 3; else e.hp = 0;
      }
    }
  }

  private updateRocks(dt: number) {
    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const r = this.rocks[i];
      if (r.hp <= 0) { this.breakRock(r); this.rocks.splice(i, 1); continue; }
      r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt;
      r.flash = Math.max(0, r.flash - dt);
      if (r.y > this.h + r.r + 10 || r.x < -r.r - 60 || r.x > this.w + r.r + 60) {
        this.rocks.splice(i, 1);
        continue;
      }
      if (!this.outcome && dist2(r.x, r.y, this.px, this.py) < (r.r + 14) ** 2) {
        this.hurt(15);
        this.explode(r.x, r.y, 10, '#B8A890');
        this.rocks.splice(i, 1);
      }
    }
  }

  private breakRock(r: Rock) {
    this.rocksKilled++;
    this.score += 5;
    this.special = Math.min(100, this.special + 2);
    this.explode(r.x, r.y, 10, '#B8A890');
    if (r.r > 28) {
      this.spawnRock(r.x - 14, r.y, true);
      this.spawnRock(r.x + 14, r.y, true);
    }
    if (Math.random() < 0.5) this.drop(r.x, r.y, 'coin');
  }

  private enemyAI(e: Enemy, dt: number) {
    if (e.kind === 3) {
      // Diver
      if (e.phase === 0) {
        e.y += e.vy * dt;
        e.x = e.baseX + Math.sin(e.t * 3) * 25;
        if (e.y > this.h * 0.2) e.phase = 1;
      } else {
        e.y += 380 * dt;
        e.x += (this.px - e.x) * Math.min(1, dt * 1.6);
      }
      return;
    }
    e.y += e.vy * dt;
    if (e.kind === 0) {
      e.x = e.baseX + Math.sin(e.t * 2.4) * 40;
    } else if (e.kind === 1) {
      if (e.y > this.h * 0.22) e.y = this.h * 0.22;
      e.x = e.baseX + Math.sin(e.t * 1.2) * 70;
      e.cd -= dt;
      if (e.cd <= 0) { this.aimShot(e, 1); e.cd = Math.max(0.9, 2.2 - this.level * 0.03); }
    } else if (e.kind === 4) {
      // Bomber
      if (e.y > this.h * 0.14) e.y = this.h * 0.14;
      e.x = clamp(e.baseX + Math.sin(e.t * 1.6) * 110, e.r, this.w - e.r);
      e.cd -= dt;
      if (e.cd <= 0) {
        for (const o of [-14, 0, 14]) {
          this.ebullets.push({ x: e.x + o, y: e.y + e.r, vx: 0, vy: 260, dmg: 10, r: 6 });
        }
        e.cd = Math.max(1.1, 2.0 - this.level * 0.02);
      }
    } else {
      e.x = e.baseX + Math.sin(e.t * 0.9) * 30;
      e.cd -= dt;
      if (e.cd <= 0) { this.aimShot(e, 3); e.cd = Math.max(1.2, 2.6 - this.level * 0.03); }
    }
  }

  private bossAI(e: Enemy, dt: number) {
    if (e.y < this.h * 0.16) { e.y += 70 * dt; return; }
    const rage = e.hp < e.maxHp * 0.5;
    if (rage && !e.rage) {
      e.rage = true;
      this.shake = 14;
      this.spawnEnemy(this.w * 0.25, 3);
      this.spawnEnemy(this.w * 0.75, 3);
    }
    e.x = this.w / 2 + Math.sin(e.t * (rage ? 1.1 : 0.7)) * (this.w / 2 - e.r - 8);
    e.cd -= dt;
    if (e.cd <= 0) {
      e.phase++;
      if (e.phase % 3 === 0) this.radial(e, rage ? 22 : 14);
      else if (e.phase % 3 === 1) this.aimShot(e, rage ? 7 : 5);
      else this.aimShot(e, 3);
      e.cd = Math.max(rage ? 0.45 : 0.7, (rage ? 1.0 : 1.3) - this.level * 0.01);
    }
  }

  private aimShot(e: Enemy, n: number) {
    const a = Math.atan2(this.py - e.y, this.px - e.x);
    const sp = 230 + this.level * 2;
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * 0.28;
      this.ebullets.push({
        x: e.x, y: e.y + e.r * 0.5,
        vx: Math.cos(a + off) * sp, vy: Math.sin(a + off) * sp, dmg: 10, r: 6,
      });
    }
  }

  private radial(e: Enemy, n: number) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + e.t;
      this.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, dmg: 10, r: 6 });
    }
  }

  private updatePickups(dt: number) {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      const dx = this.px - p.x, dy = this.py - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140) {
        const d = Math.sqrt(d2) || 1;
        p.x += (dx / d) * 260 * dt; p.y += (dy / d) * 260 * dt;
      } else {
        p.y += 90 * dt;
      }
      if (d2 < 34 * 34) { this.collect(p.type); this.pickups.splice(i, 1); continue; }
      if (p.y > this.h + 20) this.pickups.splice(i, 1);
    }
  }

  private collect(t: PickupType) {
    if (t === 'coin') this.coins += 1 + Math.floor(this.level / 10);
    else if (t === 'shield') this.shield = 6;
    else if (t === 'power') this.power = Math.min(4, this.power + 1);
    else if (t === 'bomb') this.bombs = Math.min(5, this.bombs + 1);
    else if (t === 'weapon') {
      const opts = WEAPONS.filter((w) => w !== this.weapon);
      this.weapon = opts[Math.floor(Math.random() * opts.length)];
      this.weaponT = 14;
    } else this.hp = Math.min(this.maxHp, this.hp + 30);
  }

  private hurt(d: number) {
    if (this.invul > 0 || this.shield > 0 || this.overT > 0 || this.outcome) return;
    this.hp -= d; this.invul = 0.7; this.shake = 10;
    this.power = Math.max(1, this.power - 1);
    if (this.hp <= 0) {
      this.hp = 0;
      this.explode(this.px, this.py, 30, '#FF8A2F');
      this.outcome = 'lost';
      this.endTimer = 1.1;
    }
  }

  private kill(e: Enemy) {
    this.kills++;
    if (e.boss) this.bossKills++;
    this.special = Math.min(100, this.special + (e.boss ? 30 : 5));
    this.combo = this.comboT > 0 ? this.combo + 1 : 1;
    this.comboT = 2;
    const base = e.boss ? 1000 : [10, 20, 40, 15, 30][e.kind];
    this.score += Math.round(base * (1 + Math.min(this.combo, 20) * 0.05));
    this.explode(e.x, e.y, e.boss ? 50 : 14, e.boss ? '#D13BFF' : '#FF8A2F');
    if (e.boss) {
      this.shake = 18;
      for (let i = 0; i < 14; i++) this.drop(e.x + rnd(-50, 50), e.y + rnd(-40, 40), 'coin');
      this.drop(e.x - 20, e.y, 'heal');
      this.drop(e.x + 20, e.y, 'power');
      this.drop(e.x, e.y + 24, 'weapon');
    } else {
      const r = Math.random();
      if (r < 0.45) this.drop(e.x, e.y, 'coin');
      else if (r < 0.51) this.drop(e.x, e.y, 'power');
      else if (r < 0.57) this.drop(e.x, e.y, 'shield');
      else if (r < 0.61) this.drop(e.x, e.y, 'bomb');
      else if (r < 0.66) this.drop(e.x, e.y, 'heal');
      else if (r < 0.71) this.drop(e.x, e.y, 'weapon');
    }
  }

  private drop(x: number, y: number, type: PickupType) {
    this.pickups.push({ x, y, type });
  }

  private checkWin() {
    if (this.outcome) return;
    if (this.toSpawn === 0 && (!this.hasBoss || this.bossSpawned) && this.enemies.length === 0) {
      this.outcome = 'won';
      this.endTimer = 1.0;
    }
  }

  private spark(x: number, y: number) {
    for (let i = 0; i < 2 && this.parts.length < 160; i++) {
      this.parts.push({ x, y, vx: rnd(-60, 60), vy: rnd(-90, 20), life: 0.25, max: 0.25, color: '#9FF3FF', size: 2 });
    }
  }

  private explode(x: number, y: number, n: number, color: string) {
    const pal = [color, '#FFD27A', '#FFFFFF'];
    for (let i = 0; i < n && this.parts.length < 160; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rnd(40, 220);
      const life = rnd(0.4, 0.9);
      this.parts.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life,
        color: pal[i % 3], size: rnd(2, 5),
      });
    }
  }
}