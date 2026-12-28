/**
 * Retro Siege — original mobile-first coastal-defense game.
 * The model uses world-space units and seconds, independent from rendering.
 */
export const WIDTH = 960;
export const HEIGHT = 540;
export const CELL = 30;
export const FORT = Object.freeze({ x: 174, y: 270, hp: 100 });
export const COST = Object.freeze({ wall: 20, cannon: 55, repair: 10, fortRepair: 20 });
export const PHASE_TIME = Object.freeze({ build: 36, combat: 48 });
const rows = 18, cols = 32;
const palette = {
  sea: '#226780', seaDeep: '#16485e', seaLight: '#32829a', foam: '#86c9c5',
  grass: '#66875b', grassDark: '#47664a', grassLight: '#809963', sand: '#c6b27b',
  stone: '#b7b8a7', stoneLight: '#dad9bc', stoneDark: '#555f60', ink: '#112c38',
  gold: '#f4d27d', red: '#e37c5c', white: '#f8e9c9',
};
export function shoreColumn(row) {
  return [14, 14, 15, 15, 16, 16, 16, 15, 15, 15, 16, 17, 17, 16, 16, 15, 14, 14][row] ?? 14;
}
const key = (c, r) => c + ',' + r;
const center = (c, r) => ({ x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const typeData = Object.freeze({
  scout: { hp: 60, speed: 42, fireRate: 4.8, damage: 8, reward: 20, range: 630 },
  frigate: { hp: 108, speed: 31, fireRate: 4.0, damage: 11, reward: 35, range: 710 },
  landing: { hp: 70, speed: 57, fireRate: 999, damage: 0, reward: 27, range: 0 },
  troop: { hp: 29, speed: 36, fireRate: 1.4, damage: 5, reward: 8, range: 24 },
});
const fortCell = (c, r) => c >= 4 && c <= 7 && r >= 7 && r <= 10;

export class SiegeGame {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.phase = 'intro';
    this.paused = false;
    this.wave = 1;
    this.coins = 180;
    this.score = 0;
    this.fortHp = FORT.hp;
    this.time = PHASE_TIME.build;
    this.tool = 'wall';
    this.rotation = 'horizontal';
    this.structures = new Map();
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.spawnQueue = [];
    this.target = null;
    this.aimed = false;
    this.message = 'Prepare your coastal stronghold before the fleet arrives.';
    this.messageTime = 5;
    this.idSeq = 0;
    this.combatElapsed = 0;
    this.shake = 0;
    for (const r of [5, 6, 7, 11, 12, 13]) this.addStructure('wall', 9, r);
    for (const r of [5, 12]) this.addStructure('cannon', 7, r);
  }

  addStructure(type, c, r) {
    const maxHp = type === 'wall' ? 46 : 58;
    const item = { ...center(c, r), type, col: c, row: r, hp: maxHp, maxHp, cooldown: 0, angle: 0 };
    this.structures.set(key(c, r), item);
    return item;
  }

  startBuild() {
    this.phase = 'build';
    this.paused = false;
    this.time = PHASE_TIME.build;
    this.projectiles.length = 0;
    this.target = null;
    this.aimed = false;
    this.tool = 'wall';
    this.say(this.wave === 1 ? 'Build walls between the fortress and sea. Add cannons to strengthen your guns.' : 'Reinforce your damaged defenses before the next fleet.', 5);
  }

  startCombat() {
    if (this.phase !== 'build') return false;
    this.phase = 'combat';
    this.time = PHASE_TIME.combat;
    this.combatElapsed = 0;
    this.target = null;
    this.aimed = false;
    const total = Math.min(4 + this.wave, 17);
    const gap = Math.max(1.45, 3.3 - this.wave * .12);
    this.spawnQueue = Array.from({ length: total }, (_, i) => ({
      at: .35 + i * gap,
      type: this.wave >= 2 && i % 4 === 3 ? 'landing' : this.wave >= 3 && i % 3 === 2 ? 'frigate' : 'scout',
      y: 74 + ((this.random() * 392) | 0),
    }));
    this.say('Tap an enemy to focus cannon fire. Your guns keep firing at new targets.', 5);
    return true;
  }

  advance() {
    if (this.phase === 'intro') { this.startBuild(); return true; }
    if (this.phase === 'build') return this.startCombat();
    if (this.phase === 'lost') { this.reset(); this.startBuild(); return true; }
    return false;
  }

  say(message, duration = 2.4) { this.message = message; this.messageTime = duration; }
  setTool(tool) {
    if (this.phase !== 'build' || this.paused || !['wall', 'cannon', 'repair'].includes(tool)) return false;
    this.tool = tool;
    this.say(tool === 'wall' ? 'Place a pair of walls; Rotate changes its direction.' : tool === 'cannon' ? 'Place a cannon on open ground.' : 'Tap damaged walls, guns, or the fortress to repair.', 3.5);
    return true;
  }

  rotate() {
    if (this.phase !== 'build' || this.tool !== 'wall' || this.paused) return false;
    this.rotation = this.rotation === 'horizontal' ? 'vertical' : 'horizontal';
    return true;
  }

  togglePause() {
    if (!['build', 'combat'].includes(this.phase)) return false;
    this.paused = !this.paused;
    return true;
  }

  placementCells(c, r) {
    return this.tool === 'wall'
      ? [[c, r], [c + (this.rotation === 'horizontal' ? 1 : 0), r + (this.rotation === 'vertical' ? 1 : 0)]]
      : [[c, r]];
  }

  canPlace(c, r) {
    return this.phase === 'build' && !this.paused && this.tool !== 'repair' &&
      this.coins >= COST[this.tool] && this.placementCells(c, r).every(([cc, rr]) =>
        Number.isInteger(cc) && Number.isInteger(rr) && rr >= 1 && rr < rows - 1 &&
        cc >= 1 && cc < shoreColumn(rr) - 1 &&
        !fortCell(cc, rr) && !this.structures.has(key(cc, rr)));
  }

  place(c, r) {
    if (this.phase !== 'build' || this.paused) return false;
    if (this.tool === 'repair') return this.repair(c, r);
    if (!this.canPlace(c, r)) {
      this.say(this.coins < COST[this.tool] ? 'Not enough gold.' : 'Choose empty inland ground.');
      return false;
    }
    this.coins -= COST[this.tool];
    for (const [cc, rr] of this.placementCells(c, r)) {
      const s = this.addStructure(this.tool, cc, rr);
      this.burst(s.x, s.y, palette.gold, 5);
    }
    this.say(this.tool === 'wall' ? 'Walls reinforced.' : 'Cannon ready.');
    return true;
  }

  repair(c, r) {
    if (fortCell(c, r)) {
      if (this.fortHp >= FORT.hp) { this.say('Fortress is undamaged.'); return false; }
      if (this.coins < COST.fortRepair) { this.say('Fortress repairs cost 20 gold.'); return false; }
      this.coins -= COST.fortRepair;
      this.fortHp = Math.min(FORT.hp, this.fortHp + 25);
      this.burst(FORT.x, FORT.y, palette.gold, 8);
      this.say('Fortress repaired.');
      return true;
    }
    const s = this.structures.get(key(c, r));
    if (!s || s.hp >= s.maxHp) { this.say('Select a damaged wall or cannon.'); return false; }
    if (this.coins < COST.repair) { this.say('Not enough gold.'); return false; }
    this.coins -= COST.repair;
    s.hp = Math.min(s.maxHp, s.hp + 32);
    this.burst(s.x, s.y, palette.gold, 6);
    this.say('Structure repaired.');
    return true;
  }

  spawn(type, x, y) {
    const stats = typeData[type];
    const scale = 1 + Math.min(1.5, (this.wave - 1) * .085);
    const e = {
      id: ++this.idSeq, type, x, y, maxHp: Math.round(stats.hp * scale), hp: Math.round(stats.hp * scale),
      cooldown: 1.5 + this.random() * 2.2, angle: Math.PI, bob: this.random() * Math.PI * 2,
      goalX: type === 'landing' ? 0 : 615 + this.random() * 60,
    };
    this.enemies.push(e);
    return e;
  }

  selectTarget(x, y) {
    if (this.phase !== 'combat' || this.paused) return false;
    this.aimed = true;
    const nearest = this.enemies.filter(e => e.hp > 0).sort((a, b) => distance(a, { x, y }) - distance(b, { x, y }))[0];
    this.target = nearest && distance(nearest, { x, y }) < 105 ? nearest.id : null;
    if (nearest && this.target) this.say(nearest.type === 'troop' ? 'Infantry targeted.' : 'Enemy ship targeted.', 1.1);
    return !!this.target;
  }

  chooseTarget() {
    let target = this.enemies.find(e => e.id === this.target && e.hp > 0);
    if (!target) {
      target = this.enemies.filter(e => e.hp > 0).sort((a, b) => distance(a, FORT) - distance(b, FORT))[0];
      this.target = target?.id ?? null;
    }
    return target;
  }

  burst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 360) break;
      const a = this.random() * Math.PI * 2, v = 20 + this.random() * 88;
      const life = .3 + this.random() * .55;
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, life, maxLife: life, size: 2 + this.random() * 4 });
    }
  }

  damageStructure(s, damage) {
    s.hp -= damage;
    this.burst(s.x, s.y, palette.stone, s.hp <= 0 ? 14 : 5);
    if (s.hp <= 0) {
      this.structures.delete(key(s.col, s.row));
      this.say(s.type === 'cannon' ? 'Cannon lost! Rebuild in the next planning phase.' : 'Wall breached!', 1.6);
    }
  }

  damageFort(damage) {
    this.fortHp = Math.max(0, this.fortHp - damage);
    this.burst(FORT.x, FORT.y, palette.red, 16);
    this.shake = .28;
    if (this.fortHp <= 0) {
      this.phase = 'lost';
      this.paused = false;
      this.say('The fortress has fallen.', 1000);
    }
  }

  kill(e) {
    const stats = typeData[e.type];
    this.score += stats.reward * 10;
    this.coins += stats.reward;
    this.burst(e.x, e.y, e.type === 'troop' ? palette.red : palette.gold, 25);
    this.burst(e.x, e.y, palette.ink, 9);
    if (this.target === e.id) this.target = null;
  }

  fire(x, y, target, damage, friendly) {
    const a = Math.atan2(target.y - y, target.x - x);
    this.projectiles.push({
      x, y, px: x, py: y,
      speed: friendly ? 460 : 220,
      vx: Math.cos(a), vy: Math.sin(a),
      life: friendly ? 3 : 5,
      targetId: friendly ? target.id : null, damage, friendly,
      tx: target.x, ty: target.y,
    });
    this.burst(x, y, friendly ? palette.gold : palette.red, 4);
  }

  updateEnemies(dt) {
    for (const e of [...this.enemies]) {
      if (e.hp <= 0) continue;
      const stats = typeData[e.type];
      e.cooldown = Math.max(0, e.cooldown - dt);
      e.bob += dt * 3;
      if (e.type === 'troop') {
        const a = Math.atan2(FORT.y - e.y, FORT.x - e.x);
        e.angle = a;
        const nx = e.x + Math.cos(a) * stats.speed * dt, ny = e.y + Math.sin(a) * stats.speed * dt;
        const obstruction = [...this.structures.values()].find(s => distance(s, { x: nx, y: ny }) < 21);
        if (obstruction) {
          if (e.cooldown <= 0) { this.damageStructure(obstruction, stats.damage); e.cooldown = stats.fireRate; }
        } else if (distance(e, FORT) < 47) {
          if (e.cooldown <= 0) { this.damageFort(stats.damage); e.cooldown = stats.fireRate; }
        } else {
          e.x = nx; e.y = ny;
        }
        continue;
      }
      if (e.type === 'landing') {
        e.goalX = shoreColumn(clamp(Math.floor(e.y / CELL), 0, rows - 1)) * CELL + 10;
      }
      if (e.x > e.goalX) e.x = Math.max(e.goalX, e.x - stats.speed * dt);
      if (e.type === 'landing' && e.x <= e.goalX + 1) {
        e.landed = true; e.hp = 0;
        const landX = e.x - 60;
        for (let i = 0; i < 3; i++) this.spawn('troop', landX, clamp(e.y + (i - 1) * 14, 25, HEIGHT - 25));
        this.say('Landing craft beached! Defend the fortress from infantry.', 3);
      } else if (e.type !== 'landing' && distance(e, FORT) < stats.range && e.cooldown <= 0) {
        const gun = [...this.structures.values()].filter(s => s.type === 'cannon' && s.hp > 0).sort((a, b) => distance(e, a) - distance(e, b))[0];
        const target = gun && this.random() < .42 ? gun : FORT;
        this.fire(e.x - 18, e.y, target, stats.damage, false);
        e.cooldown = stats.fireRate + this.random() * .7;
      }
    }
  }

  updateShots(dt) {
    for (const p of this.projectiles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.px = p.x; p.py = p.y;
      if (p.friendly) {
        const e = this.enemies.find(enemy => enemy.id === p.targetId && enemy.hp > 0);
        if (e) {
          const a = Math.atan2(e.y - p.y, e.x - p.x);
          p.vx = Math.cos(a); p.vy = Math.sin(a);
        }
        p.x += p.vx * p.speed * dt; p.y += p.vy * p.speed * dt;
        if (e && distance(p, e) < (e.type === 'troop' ? 12 : 21)) {
          e.hp -= p.damage;
          this.burst(e.x, e.y, palette.gold, 8);
          p.life = 0;
          if (e.hp <= 0) this.kill(e);
        }
      } else {
        p.x += p.vx * p.speed * dt; p.y += p.vy * p.speed * dt;
        // A small timestep prevents fast shells tunneling through the defenses.
        const structure = [...this.structures.values()].find(s => distance(p, s) < 16);
        if (structure) {
          this.damageStructure(structure, p.damage); p.life = 0;
        } else if (distance(p, FORT) < 36 || (distance(p, { x: p.tx, y: p.ty }) < 8 && distance(p, FORT) < 52)) {
          this.damageFort(p.damage); p.life = 0;
        }
      }
      if (p.x < -20 || p.y < -20 || p.x > WIDTH + 20 || p.y > HEIGHT + 20) p.life = 0;
    }
    this.projectiles = this.projectiles.filter(p => p.life > 0);
    this.enemies = this.enemies.filter(e => e.hp > 0);
  }

  completeWave() {
    if (this.phase !== 'combat') return;
    this.score += 100 * this.wave;
    const bonus = 40 + 10 * this.wave;
    this.coins += bonus;
    this.wave++;
    this.enemies.length = 0;
    this.spawnQueue.length = 0;
    this.startBuild();
    this.say('Wave repelled! +' + bonus + ' gold. Prepare for wave ' + this.wave + '.', 5);
  }

  update(dt) {
    if (this.paused || this.phase === 'intro' || this.phase === 'lost') return;
    // Consume all time in small slices, safe for direct deterministic test calls.
    let remaining = Math.min(Math.max(dt, 0), 60);
    while (remaining > .00001 && !this.paused && this.phase !== 'lost') {
      const step = Math.min(.035, remaining);
      remaining -= step;
      this.step(step);
    }
  }

  step(dt) {
    this.time = Math.max(0, this.time - dt);
    this.messageTime = Math.max(0, this.messageTime - dt);
    this.shake = Math.max(0, this.shake - dt);
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 32 * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0);
    if (this.phase === 'build') {
      if (this.time <= .00001) this.startCombat();
      return;
    }
    if (this.phase !== 'combat') return;
    this.combatElapsed += dt;
    while (this.spawnQueue.length && this.spawnQueue[0].at <= this.combatElapsed) {
      const spawn = this.spawnQueue.shift();
      this.spawn(spawn.type, WIDTH - 8, spawn.y);
    }
    this.updateEnemies(dt);
    if (this.phase === 'lost') return;
    let target = null;
    if (this.aimed) target = this.chooseTarget();
    for (const s of this.structures.values()) {
      if (s.type !== 'cannon') continue;
      s.cooldown = Math.max(0, s.cooldown - dt);
      if (!target) continue;
      s.angle = Math.atan2(target.y - s.y, target.x - s.x);
      if (s.cooldown <= 0 && distance(s, target) < 800) {
        this.fire(s.x + Math.cos(s.angle) * 17, s.y + Math.sin(s.angle) * 17, target, 22, true);
        s.cooldown = 1.45;
      }
    }
    this.updateShots(dt);
    if (this.phase === 'lost') return;
    if (this.time <= .00001 || (!this.spawnQueue.length && !this.enemies.length)) this.completeWave();
  }
}

function drawText(ctx, text, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function healthbar(ctx, x, y, w, ratio) {
  if (ratio >= .999 || ratio <= 0) return;
  rect(ctx, palette.ink, x - 1, y - 1, w + 2, 5);
  rect(ctx, ratio > .5 ? '#acd27a' : palette.red, x, y, Math.max(1, Math.round(w * ratio)), 3);
}

function paintTerrain(ctx) {
  rect(ctx, palette.sea, 0, 0, WIDTH, HEIGHT);
  // Banded water adds depth without imagery or texture downloads.
  for (let x = 480; x < WIDTH; x += 96) {
    ctx.fillStyle = 'rgba(13,48,72,' + ((x - 460) / 1500).toFixed(2) + ')';
    ctx.fillRect(x, 0, 96, HEIGHT);
  }
  for (let r = 0; r < rows; r++) {
    const coast = shoreColumn(r) * CELL, y = r * CELL;
    rect(ctx, palette.foam, coast + 6, y, 7, CELL);
    rect(ctx, palette.sand, coast - 13, y, 20, CELL);
    rect(ctx, palette.grassDark, 0, y, coast - 13, CELL);
    rect(ctx, palette.grass, 0, y, coast - 20, CELL - 3);
    for (let c = 0; c < shoreColumn(r) - 1; c++) {
      const n = (c * 193 + r * 79 + c * r * 17) % 29;
      if (n % 5 === 0) rect(ctx, palette.grassLight, c * CELL + n % 11 + 3, y + 8 + n % 13, 4, 2);
    }
  }
  // Winding road towards the keep.
  ctx.strokeStyle = '#a49b71'; ctx.lineWidth = 17; ctx.lineCap = 'square'; ctx.lineJoin = 'bevel';
  ctx.beginPath(); ctx.moveTo(0, 333); ctx.lineTo(86, 333); ctx.lineTo(121, 282); ctx.lineTo(170, 282); ctx.stroke();
  ctx.strokeStyle = '#c3b18a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(0, 332); ctx.lineTo(86, 332); ctx.lineTo(121, 281); ctx.lineTo(170, 281); ctx.stroke();
}

function paintWater(ctx, t) {
  for (let i = 0; i < 70; i++) {
    const x = 460 + ((i * 233 + Math.floor(t * 9)) % 510);
    const y = 13 + (i * 61 % 520);
    const row = clamp(Math.floor(y / CELL), 0, 17);
    if (x < shoreColumn(row) * CELL + 22) continue;
    const alpha = .12 + .10 * (1 + Math.sin(t * 2 + i));
    ctx.fillStyle = 'rgba(157,220,221,' + alpha.toFixed(2) + ')';
    ctx.fillRect(x, y, 8 + i % 16, 2);
    if (i % 5 === 0) ctx.fillRect(x + 11, y + 4, 9, 1);
  }
}

function paintBuildGrid(ctx) {
  ctx.strokeStyle = '#ffffff22';
  ctx.lineWidth = 1;
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < shoreColumn(r) - 1; c++) {
      if (!fortCell(c, r)) ctx.strokeRect(c * CELL + .5, r * CELL + .5, CELL, CELL);
    }
  }
}

function paintFort(ctx, hp, t) {
  const x = FORT.x, y = FORT.y;
  rect(ctx, '#3b5844', x - 49, y + 31, 112, 14);
  rect(ctx, '#8a8c7e', x - 45, y - 30, 90, 66);
  rect(ctx, palette.stoneDark, x - 45, y + 14, 90, 22);
  rect(ctx, palette.stoneLight, x - 37, y - 26, 74, 39);
  rect(ctx, '#5a666a', x - 25, y - 38, 50, 61);
  rect(ctx, '#c4c5ae', x - 19, y - 35, 38, 40);
  for (const sx of [-49, 29]) {
    rect(ctx, palette.stoneDark, x + sx, y - 44, 25, 71);
    rect(ctx, palette.stone, x + sx + 3, y - 39, 19, 56);
    rect(ctx, palette.stoneLight, x + sx - 2, y - 49, 29, 11);
    for (let i = 0; i < 3; i++) rect(ctx, palette.stoneLight, x + sx + i * 10, y - 54, 7, 7);
    rect(ctx, palette.ink, x + sx + 10, y - 27, 5, 15);
  }
  rect(ctx, palette.stoneDark, x - 13, y + 8, 26, 28);
  rect(ctx, '#624731', x - 9, y + 13, 18, 23);
  for (const dx of [-30, 25]) rect(ctx, palette.ink, x + dx, y + 2, 5, 9);
  rect(ctx, palette.ink, x + 3, y - 73, 3, 39);
  const flutter = Math.round(Math.sin(t * 4) * 3);
  rect(ctx, '#d9a652', x + 6, y - 70, 24 + flutter, 17);
  rect(ctx, '#8d3d39', x + 6, y - 63, 24 + flutter, 5);
  if (hp < 50) {
    ctx.strokeStyle = '#4a4e47'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 20, y - 3); ctx.lineTo(x - 27, y + 4); ctx.lineTo(x - 18, y + 10); ctx.stroke();
  }
  healthbar(ctx, x - 31, y + 45, 62, hp / FORT.hp);
}

function paintStructure(ctx, s) {
  const x = s.x, y = s.y;
  if (s.type === 'wall') {
    rect(ctx, '#375146', x - 13, y + 10, 28, 5);
    rect(ctx, palette.stoneDark, x - 14, y - 10, 28, 22);
    rect(ctx, palette.stone, x - 14, y - 13, 28, 17);
    rect(ctx, palette.stoneLight, x - 13, y - 13, 26, 4);
    for (let i = 0; i < 3; i++) rect(ctx, palette.stoneLight, x - 13 + i * 10, y - 16, 6, 5);
    rect(ctx, '#747e78', x - 5, y - 8, 2, 8);
    rect(ctx, '#747e78', x - 14, y, 28, 2);
  } else {
    rect(ctx, '#354d42', x - 14, y + 10, 28, 5);
    rect(ctx, '#4b5052', x - 12, y - 10, 24, 22);
    rect(ctx, '#989b87', x - 12, y - 12, 24, 7);
    rect(ctx, '#3f4249', x - 6, y - 6, 12, 12);
    ctx.save(); ctx.translate(x, y); ctx.rotate(s.angle);
    rect(ctx, palette.ink, -3, -5, 25, 10);
    rect(ctx, '#77838a', -3, -4, 20, 4);
    rect(ctx, '#222e35', 17, -6, 6, 12);
    ctx.restore();
  }
  healthbar(ctx, x - 13, y + 17, 26, s.hp / s.maxHp);
}

function paintEnemy(ctx, e, selected) {
  const x = e.x, y = e.y + (e.type === 'troop' ? 0 : Math.sin(e.bob) * 1.5);
  if (e.type === 'troop') {
    const stride = Math.round(Math.sin(e.bob * 2) * 2);
    rect(ctx, '#4c5546', x - 5, y + 5, 13, 4);
    rect(ctx, '#e0ab85', x - 4, y - 9, 8, 8);
    rect(ctx, '#9b4b44', x - 6, y - 1, 12, 9);
    rect(ctx, palette.ink, x - 5, y + 8, 4, 5 + stride);
    rect(ctx, palette.ink, x + 2, y + 8, 4, 5 - stride);
    rect(ctx, palette.stoneLight, x - 10, y - 3, 3, 13);
    healthbar(ctx, x - 9, y + 17, 18, e.hp / e.maxHp);
  } else {
    const scale = e.type === 'frigate' ? 1.32 : e.type === 'landing' ? .88 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    rect(ctx, '#92c7c557', 15, -7, 25, 2);
    rect(ctx, '#92c7c54a', 24, 5, 14, 2);
    ctx.fillStyle = '#29333d';
    ctx.beginPath(); ctx.moveTo(-33, -1); ctx.lineTo(-20, -14); ctx.lineTo(22, -14); ctx.lineTo(33, -6); ctx.lineTo(33, 7);
    ctx.lineTo(20, 15); ctx.lineTo(-20, 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#87593f';
    ctx.beginPath(); ctx.moveTo(-28, -1); ctx.lineTo(-18, -10); ctx.lineTo(19, -10); ctx.lineTo(27, -5); ctx.lineTo(27, 6);
    ctx.lineTo(18, 10); ctx.lineTo(-18, 10); ctx.closePath(); ctx.fill();
    rect(ctx, '#bd8d60', -15, -8, 32, 4);
    rect(ctx, '#4d4038', -16, 5, 34, 2);
    if (e.type === 'landing') {
      rect(ctx, '#d0775b', -8, -8, 18, 15);
      rect(ctx, palette.ink, -16, -8, 6, 15);
      for (let i = 0; i < 3; i++) rect(ctx, '#e4b386', -4 + i * 5, -6, 4, 4);
    } else {
      rect(ctx, '#423b36', 1, -30, 3, 40);
      ctx.fillStyle = e.type === 'frigate' ? '#c66b60' : '#eed8ab';
      ctx.beginPath(); ctx.moveTo(-14, -23); ctx.lineTo(1, -31); ctx.lineTo(1, -4); ctx.lineTo(-19, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.type === 'frigate' ? '#953f41' : '#bbab8e';
      ctx.beginPath(); ctx.moveTo(5, -26); ctx.lineTo(21, -6); ctx.lineTo(5, -6); ctx.closePath(); ctx.fill();
      rect(ctx, '#aa4e42', 4, -30, 13, 5);
      for (const dx of [-12, 13]) { rect(ctx, '#2c333a', dx, 7, 5, 8); }
    }
    ctx.restore();
    healthbar(ctx, x - 22, y + 23, 44, e.hp / e.maxHp);
  }
  if (selected) {
    const r = e.type === 'troop' ? 18 : 39;
    ctx.strokeStyle = palette.gold; ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 9]); ctx.beginPath(); ctx.arc(x, y, r, e.bob * .3, e.bob * .3 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
}

function paintGhost(ctx, game, cursor) {
  if (!cursor || game.phase !== 'build' || game.paused) return;
  const c = Math.floor(cursor.x / CELL), r = Math.floor(cursor.y / CELL);
  const valid = game.tool === 'repair' ? (game.structures.has(key(c, r)) || fortCell(c, r)) : game.canPlace(c, r);
  ctx.fillStyle = valid ? '#f4d27d55' : '#e37c5c6f';
  ctx.strokeStyle = valid ? palette.gold : palette.red;
  ctx.lineWidth = 2;
  for (const [cc, rr] of game.placementCells(c, r)) {
    ctx.fillRect(cc * CELL + 1, rr * CELL + 1, CELL - 2, CELL - 2);
    ctx.strokeRect(cc * CELL + 2, rr * CELL + 2, CELL - 4, CELL - 4);
  }
}

function paintOverlay(ctx, game) {
  const type = game.phase === 'intro' ? 'intro' : game.phase === 'lost' ? 'lost' : game.paused ? 'paused' : null;
  if (!type) return;
  rect(ctx, '#102e41c9', 0, 0, WIDTH, HEIGHT);
  rect(ctx, '#152f3e', 130, 136, 700, 264);
  ctx.strokeStyle = palette.gold; ctx.lineWidth = 2; ctx.strokeRect(138, 144, 684, 248);
  if (type === 'intro') {
    drawText(ctx, 'RETRO SIEGE', WIDTH / 2, 194, 42, palette.gold, 'center');
    drawText(ctx, 'HARBOR DEFENSE', WIDTH / 2, 235, 18, palette.white, 'center');
    drawText(ctx, 'Build walls. Position cannons. Repel the fleet.', WIDTH / 2, 276, 16, palette.white, 'center', '400');
    drawText(ctx, 'Tap the battlefield or Begin to start.', WIDTH / 2, 338, 19, '#a0d9ca', 'center');
  } else if (type === 'lost') {
    drawText(ctx, 'FORTRESS LOST', WIDTH / 2, 200, 38, palette.red, 'center');
    drawText(ctx, 'Wave ' + game.wave + '  •  Score ' + game.score.toLocaleString(), WIDTH / 2, 266, 22, palette.white, 'center');
    drawText(ctx, 'Tap to try again.', WIDTH / 2, 338, 19, palette.gold, 'center');
  } else {
    drawText(ctx, 'PAUSED', WIDTH / 2, 220, 42, palette.gold, 'center');
    drawText(ctx, 'Press Resume to continue.', WIDTH / 2, 298, 20, palette.white, 'center');
  }
}

export function renderGame(ctx, game, cursor, t) {
  ctx.save();
  paintTerrain(ctx); paintWater(ctx, t);
  if (game.shake > 0) ctx.translate(Math.round(Math.sin(t * 111) * game.shake * 10), 0);
  if (game.phase === 'build') paintBuildGrid(ctx);
  paintFort(ctx, game.fortHp, t);
  for (const s of game.structures.values()) paintStructure(ctx, s);
  for (const e of game.enemies) paintEnemy(ctx, e, game.target === e.id);
  for (const p of game.projectiles) {
    ctx.strokeStyle = p.friendly ? '#f4d27dbb' : '#e97158bb';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x - p.vx * 17, p.y - p.vy * 17); ctx.lineTo(p.x, p.y); ctx.stroke();
    rect(ctx, p.friendly ? '#fff4bc' : '#ffb495', p.x - 3, p.y - 3, 6, 6);
  }
  for (const p of game.particles) {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    rect(ctx, p.color, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  paintGhost(ctx, game, cursor);
  ctx.restore();
  // A short, pulsing call to action when the fleet first appears.
  if (game.phase === 'combat' && !game.aimed && game.enemies.length && game.combatElapsed < 15) {
    const e = game.enemies[0];
    const x = clamp(e.x - 68, 615, 820);
    rect(ctx, '#122e3ddd', x - 78, 20, 156, 32);
    drawText(ctx, 'TAP SHIP TO FIRE', x, 36, 14, palette.gold, 'center');
  }
  paintOverlay(ctx, game);
}

function mount() {
  const canvas = document.querySelector('#battlefield');
  if (!canvas) return null;
  canvas.width = WIDTH; canvas.height = HEIGHT; canvas.style.touchAction = 'none';
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  const game = new SiegeGame();
  const $ = id => document.getElementById(id);
  const controls = Object.fromEntries(['wall', 'cannon', 'repair', 'rotate', 'ready', 'pause', 'restart'].map(id => [id, $(id)]));
  const labels = Object.fromEntries(['phase', 'wallet', 'score', 'fort', 'hint', 'wave', 'timer', 'highscore'].map(id => [id, $(id)]));
  let cursor = null, pointer = null, pointerPhase = null, pointerWave = null, lastTick = performance.now(), visualTime = 0, previousHud = 0;
  let highscore = 0;
  try { highscore = Number(localStorage.getItem('retro-siege.highscore.v1')) || 0; } catch { /* private mode */ }

  function setText(el, value) { if (el && el.textContent !== String(value)) el.textContent = String(value); }
  function setDisabled(el, value) { if (el) el.disabled = value; }
  function syncHud() {
    const build = game.phase === 'build' && !game.paused;
    setText(labels.phase, game.paused ? 'PAUSED' : ({ intro: 'READY', build: 'BUILD', combat: 'DEFEND', lost: 'GAME OVER' })[game.phase]);
    setText(labels.wallet, game.coins);
    setText(labels.score, game.score);
    setText(labels.fort, Math.ceil(game.fortHp) + '%');
    setText(labels.wave, game.wave);
    const seconds = Math.ceil(game.time);
    setText(labels.timer, Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
    if (game.score > highscore) {
      highscore = game.score;
      try { localStorage.setItem('retro-siege.highscore.v1', String(highscore)); } catch { /* no storage */ }
    }
    setText(labels.highscore, highscore);
    const idleHint = game.phase === 'combat'
      ? 'Tap an enemy to aim. Cannons continue firing until the target changes.'
      : game.tool === 'wall' ? 'Wall pair: 20 gold. Drag to position; tap Rotate for direction.'
      : game.tool === 'cannon' ? 'Cannon: 55 gold. Tap empty land to place.'
      : 'Repair: 10 gold (fortress: 20). Select a damaged structure.';
    setText(labels.hint, game.paused ? 'Game paused.' : game.messageTime > 0 || ['intro', 'lost'].includes(game.phase) ? game.message : idleHint);
    for (const tool of ['wall', 'cannon', 'repair']) {
      const el = controls[tool];
      if (el) {
        el.disabled = !build;
        el.classList.toggle('selected', game.tool === tool && build);
        el.setAttribute('aria-pressed', game.tool === tool && build ? 'true' : 'false');
      }
    }
    setDisabled(controls.rotate, !build || game.tool !== 'wall');
    if (controls.rotate) controls.rotate.setAttribute('aria-label', 'Rotate wall — currently ' + game.rotation);
    setDisabled(controls.ready, game.paused || !['intro', 'build', 'lost'].includes(game.phase));
    if (controls.ready) setText(controls.ready, game.phase === 'intro' ? 'Begin' : game.phase === 'lost' ? 'Try again' : game.phase === 'build' ? 'To battle' : 'Battle');
    setDisabled(controls.pause, !['build', 'combat'].includes(game.phase));
    if (controls.pause) {
      controls.pause.setAttribute('aria-label', game.paused ? 'Resume game' : 'Pause game');
      controls.pause.title = game.paused ? 'Resume' : 'Pause';
      const icon = controls.pause.querySelector?.('span[aria-hidden="true"]');
      setText(icon || controls.pause, game.paused ? '▶' : 'Ⅱ');
    }
  }

  function point(event) {
    const r = canvas.getBoundingClientRect();
    return { x: clamp((event.clientX - r.left) * WIDTH / r.width, 0, WIDTH - .001),
      y: clamp((event.clientY - r.top) * HEIGHT / r.height, 0, HEIGHT - .001) };
  }

  for (const tool of ['wall', 'cannon', 'repair']) controls[tool]?.addEventListener('click', () => { game.setTool(tool); syncHud(); });
  controls.rotate?.addEventListener('click', () => { game.rotate(); syncHud(); });
  controls.ready?.addEventListener('click', () => { game.advance(); cursor = null; syncHud(); });
  controls.pause?.addEventListener('click', () => { game.togglePause(); syncHud(); });
  controls.restart?.addEventListener('click', () => { game.reset(); cursor = null; syncHud(); });

  canvas.addEventListener('pointerdown', event => {
    if (pointer !== null) return;
    pointer = event.pointerId; pointerPhase = game.phase; pointerWave = game.wave;
    canvas.setPointerCapture?.(pointer);
    cursor = point(event);
    if (game.phase === 'combat' && !game.paused) game.selectTarget(cursor.x, cursor.y);
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer === null && event.pointerType !== 'mouse') return;
    if (pointer !== null && pointer !== event.pointerId) return;
    cursor = point(event);
  });
  canvas.addEventListener('pointerup', event => {
    if (event.pointerId !== pointer) return;
    const pos = point(event);
    if (!game.paused && pointerPhase === game.phase && pointerWave === game.wave) {
      if (game.phase === 'intro' || game.phase === 'lost') game.advance();
      else if (game.phase === 'build') game.place(Math.floor(pos.x / CELL), Math.floor(pos.y / CELL));
    }
    pointer = null;
    if (event.pointerType !== 'mouse') cursor = null;
    event.preventDefault();
    syncHud();
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; cursor = null; });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; });
  canvas.addEventListener('pointerleave', () => { if (pointer === null) cursor = null; });

  document.addEventListener('keydown', event => {
    if (event.repeat || /BUTTON|INPUT|TEXTAREA/.test(event.target?.tagName || '')) return;
    if (event.key === '1') game.setTool('wall');
    else if (event.key === '2') game.setTool('cannon');
    else if (event.key === '3') game.setTool('repair');
    else if (event.key.toLowerCase() === 'r') game.rotate();
    else if (event.key === 'Escape' || event.key.toLowerCase() === 'p') game.togglePause();
    else if (event.key === 'Enter' || event.key === ' ') game.advance();
    else return;
    event.preventDefault();
    syncHud();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ['build', 'combat'].includes(game.phase)) {
      game.paused = true; pointer = null; cursor = null; syncHud();
    }
    lastTick = performance.now();
  });

  function frame(now) {
    const dt = Math.min(.1, Math.max(0, (now - lastTick) / 1000));
    lastTick = now; visualTime += dt;
    game.update(dt);
    renderGame(ctx, game, cursor, visualTime);
    if (now - previousHud >= 100) { previousHud = now; syncHud(); }
    requestAnimationFrame(frame);
  }
  syncHud(); requestAnimationFrame(frame);
  return game;
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
}
