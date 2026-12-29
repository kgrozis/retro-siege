/**
 * Retro Siege — original mobile-first coastal-defense game.
 * The model uses world-space units and seconds, independent from rendering.
 */
export const WIDTH = 960;
export const HEIGHT = 540;
export const CELL = 30;
export const FORT = Object.freeze({ x: 174, y: 270, hp: 100 });
export const COST = Object.freeze({ wallCell: 10, wall: 20, wallSingle: 10, wallCorner: 30, cannon: 55, tower: 40, upgrade: 15, gate: 25, mortar: 75, trap: 20, repair: 10, fortRepair: 20 });
// Reusable fortification modules: every occupied cell costs the same.
const wallShape = (label, rotations, offsets) => Object.freeze({
  label, rotations, offsets: Object.freeze(offsets.map(p => Object.freeze(p))),
});
export const WALL_SHAPES = Object.freeze({
  pair: wallShape('Pair', 2, [[0, 0], [1, 0]]),
  corner: wallShape('Corner', 4, [[0, 0], [1, 0], [0, 1]]),
  single: wallShape('Single', 1, [[0, 0]]),
  straight3: wallShape('Line 3', 2, [[0, 0], [1, 0], [2, 0]]),
  square: wallShape('Square', 1, [[0, 0], [1, 0], [0, 1], [1, 1]]),
  junction: wallShape('T-junction', 4, [[0, 0], [1, 0], [2, 0], [1, 1]]),
  stagger: wallShape('Stagger', 2, [[0, 0], [1, 0], [1, 1], [2, 1]]),
  cross: wallShape('Cross', 1, [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]),
});
export const WALL_PIECES = Object.freeze(Object.keys(WALL_SHAPES));
export function wallOffsets(piece, turn = 0) {
  const shape = WALL_SHAPES[piece];
  if (!WALL_PIECES.includes(piece) || !Number.isInteger(turn)) throw new RangeError('Invalid wall footprint or rotation');
  const rotations = ((turn % shape.rotations) + shape.rotations) % shape.rotations;
  let offsets = shape.offsets.map(([x, y]) => [x, y]);
  for (let i = 0; i < rotations; i++) offsets = offsets.map(([x, y]) => [-y, x]);
  const minX = Math.min(...offsets.map(p => p[0])), minY = Math.min(...offsets.map(p => p[1]));
  // All orientations use the top-left bounding-box anchor and row-major ordering.
  return offsets.map(([x, y]) => [x - minX, y - minY]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({ hp: .82, damage: .72, label: 'Easy' }),
  normal: Object.freeze({ hp: 1, damage: 1, label: 'Normal' }),
  hard: Object.freeze({ hp: 1.2, damage: 1.22, label: 'Hard' }),
});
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
export const ENEMY_TYPES = Object.freeze({
  scout: { label: 'Scout', hp: 60, speed: 42, fireRate: 4.8, damage: 8, reward: 20, range: 650, role: 'ship', goalX: 570 },
  frigate: { label: 'Frigate', hp: 108, speed: 31, fireRate: 4.0, damage: 13, reward: 35, range: 710, role: 'ship', goalX: 635 },
  landing: { label: 'Landing craft', hp: 180, speed: 102, fireRate: 999, damage: 0, reward: 27, range: 0, role: 'ship', goalX: 0 },
  bombard: { label: 'Bombard vessel', hp: 139, speed: 24, fireRate: 5.9, damage: 19, reward: 45, range: 900, role: 'ship', goalX: 735 },
  troop: { label: 'Raider', hp: 29, speed: 36, fireRate: 1.4, damage: 5, reward: 8, range: 24, role: 'infantry' },
  archer: { label: 'Archer', hp: 21, speed: 30, fireRate: 2.1, damage: 5, reward: 11, range: 118, role: 'infantry' },
});
const typeData = ENEMY_TYPES;
const isInfantry = e => typeData[e.type]?.role === 'infantry';
const names = { wall: 'Wall', fortified: 'Fortified wall', gate: 'Gate', cannon: 'Cannon', tower: 'Archer tower', mortar: 'Mortar', trap: 'Spike trap' };
const isBarrier = s => ['wall', 'fortified', 'gate'].includes(s.type);
const isBlocking = s => s.type !== 'trap';
const weaponStats = Object.freeze({
  cannon: { range: 800, damage: 22, reload: 1.45, kind: 'shell' },
  tower: { range: 170, damage: 13, reload: .85, kind: 'arrow' },
  mortar: { range: 930, damage: 36, reload: 3.1, kind: 'mortar' },
});
export function fleetForWave(wave) {
  const patterns = [
    ['scout'],
    ['scout', 'scout', 'landing', 'scout', 'scout'],
    ['scout', 'frigate', 'landing', 'scout', 'frigate'],
    ['scout', 'landing', 'frigate', 'bombard', 'scout', 'landing', 'frigate'],
  ];
  const pattern = patterns[Math.min(4, Math.max(1, wave)) - 1];
  return Array.from({ length: Math.min(4 + wave, 17) }, (_, i) => pattern[i % pattern.length]);
}
const fortCell = (c, r) => c >= 4 && c <= 7 && r >= 7 && r <= 10;

export class SiegeGame {
  constructor({ random = Math.random, difficulty = 'normal' } = {}) {
    this.random = random;
    this.difficulty = Object.keys(DIFFICULTIES).includes(difficulty) ? difficulty : 'normal';
    this.reset();
  }

  reset() {
    this.phase = 'intro';
    this.paused = false;
    this.wave = 1;
    this.coins = 180;
    this.battle = null;
    this.lastReport = null;
    this.score = 0;
    this.fortHp = FORT.hp;
    this.time = PHASE_TIME.build;
    this.tool = 'wall';
    this.turn = 0;
    this.piece = 'pair';
    this.history = [];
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
    const maxHp = ({ wall: 46, fortified: 80, gate: 85, tower: 41, cannon: 58, mortar: 58, trap: 1 })[type];
    const item = { ...center(c, r), type, col: c, row: r, hp: maxHp, maxHp, cooldown: 0, angle: 0 };
    this.structures.set(key(c, r), item);
    return item;
  }

  setDifficulty(difficulty) {
    if (this.phase !== 'intro' || !Object.keys(DIFFICULTIES).includes(difficulty)) return false;
    this.difficulty = difficulty;
    return true;
  }

  waveIntel() {
    const fleet = fleetForWave(this.wave);
    const counts = {};
    for (const type of fleet) counts[type] = (counts[type] || 0) + 1;
    return { wave: this.wave, total: fleet.length, counts };
  }

  startReport() {
    this.battle = {
      wave: this.wave, difficulty: this.difficulty, shipsSunk: 0, infantryDefeated: 0,
      fortDamage: 0, defenseDamage: 0, damageTaken: 0, goldEarned: 0, outcome: null,
    };
  }

  reportDamage(amount, kind) {
    if (this.phase !== 'combat' || !this.battle) return;
    this.battle.damageTaken += amount;
    this.battle[kind === 'fort' ? 'fortDamage' : 'defenseDamage'] += amount;
  }

  finishReport(outcome) {
    if (!this.battle) return;
    this.lastReport = Object.freeze({ ...this.battle, outcome });
    this.battle = null;
  }

  enemyDamage(type) {
    return Math.max(1, Math.round(typeData[type].damage * DIFFICULTIES[this.difficulty].damage));
  }

  startBuild() {
    this.phase = 'build';
    this.paused = false;
    this.time = PHASE_TIME.build;
    this.projectiles.length = 0;
    this.target = null;
    this.aimed = false;
    this.tool = 'wall';
    this.history.length = 0;
    this.say(this.wave === 1 ? 'Build walls between the fortress and sea. Add cannons to strengthen your guns.' : 'Reinforce your defenses. Archer towers shoot selected landed troops.', 5);
  }

  startCombat() {
    if (this.phase !== 'build' || this.paused) return false;
    this.phase = 'combat';
    this.time = PHASE_TIME.combat;
    this.combatElapsed = 0;
    this.target = null;
    this.aimed = false;
    this.history.length = 0;
    this.startReport();
    const gap = Math.max(1.45, 3.3 - this.wave * .12);
    let arrival = .35, previousY = null;
    this.spawnQueue = fleetForWave(this.wave).map((type, i) => {
      // Raids from wave two include protected, closely timed landing groups.
      // Prioritize the transport early to prevent it reaching the shore.
      if (i > 0) arrival += type === 'landing' ? .25 : this.wave >= 4 ? gap * .81 : gap;
      let y = 74 + ((this.random() * 392) | 0);
      if (type === 'landing' && previousY !== null) y = clamp(previousY + (previousY < HEIGHT / 2 ? 78 : -78), 74, 466);
      previousY = y;
      return { at: arrival, type, y };
    });
    this.say('Tap an enemy to aim. Retarget after each kill; towers hit infantry only.', 5);
    return true;
  }

  advance() {
    if (this.paused) return false;
    if (this.phase === 'intro') { this.startBuild(); return true; }
    if (this.phase === 'build') return this.startCombat();
    if (this.phase === 'lost') { this.reset(); this.startBuild(); return true; }
    return false;
  }

  say(message, duration = 2.4) { this.message = message; this.messageTime = duration; }
  setTool(tool) {
    if (this.phase !== 'build' || this.paused || !['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'mortar', 'trap'].includes(tool)) return false;
    this.tool = tool;
    this.say(this.toolHint(), 3.5);
    return true;
  }

  toolHint() {
    if (this.tool === 'wall') return 'Wall ' + WALL_SHAPES[this.piece].label + ': ' + this.buildCost() + ' gold. Drag to position; Piece and Rotate change shape.';
    if (this.tool === 'cannon') return 'Cannon: 55 gold. Place on inland ground; tap enemies to focus fire.';
    if (this.tool === 'tower') return 'Archer tower: 40 gold. Shoots selected infantry in range, not ships.';
    if (this.tool === 'upgrade') return 'Fortify: 15 gold. Tap a regular wall to reinforce it to 80 HP.';
    if (this.tool === 'gate') return 'Gate barricade: 25 gold. Strong closed defense (85 HP).';
    if (this.tool === 'mortar') return 'Mortar: 75 gold. Long-range manual targeting, splash hits nearby enemies.';
    if (this.tool === 'trap') return 'Spike trap: 20 gold. Single-use, triggers when infantry touch it.';
    return 'Repair: 10 gold (fortress: 20). Tap a damaged structure.';
  }

  buildCost(c, r) {
    if (this.tool === 'wall') return WALL_SHAPES[this.piece].offsets.length * COST.wallCell;
    if (this.tool === 'repair') return fortCell(c, r) ? COST.fortRepair : COST.repair;
    return COST[this.tool];
  }

  get rotation() {
    return this.turn % 2 ? 'vertical' : 'horizontal';
  }

  setPiece(piece) {
    if (this.phase !== 'build' || this.tool !== 'wall' || this.paused || !WALL_PIECES.includes(piece)) return false;
    if (this.piece === piece) return true;
    this.piece = piece;
    this.turn = 0;
    this.say(this.toolHint());
    return true;
  }

  cyclePiece() {
    return this.setPiece(WALL_PIECES[(WALL_PIECES.indexOf(this.piece) + 1) % WALL_PIECES.length]);
  }

  canRotate() {
    return this.phase === 'build' && this.tool === 'wall' && !this.paused && WALL_SHAPES[this.piece].rotations > 1;
  }

  rotate() {
    if (!this.canRotate()) return false;
    this.turn = (this.turn + 1) % WALL_SHAPES[this.piece].rotations;
    this.say('Rotated wall ' + WALL_SHAPES[this.piece].label + '.');
    return true;
  }

  canUndo() { return this.phase === 'build' && !this.paused && this.history.length > 0; }

  undo() {
    if (!this.canUndo()) return false;
    const entry = this.history.pop();
    if (entry.action === 'place') {
      for (const k of entry.keys) this.structures.delete(k);
    } else if (entry.action === 'repair') {
      const structure = this.structures.get(entry.key);
      if (structure) structure.hp = entry.hp;
    } else if (entry.action === 'fortRepair') {
      this.fortHp = entry.hp;
    } else if (entry.action === 'upgrade') {
      const structure = this.structures.get(entry.key);
      if (structure) Object.assign(structure, { type: entry.type, hp: entry.hp, maxHp: entry.maxHp });
    }
    this.coins += entry.cost;
    this.say('Undone — ' + entry.cost + ' gold refunded.');
    return true;
  }

  togglePause() {
    if (!['build', 'combat'].includes(this.phase)) return false;
    this.paused = !this.paused;
    return true;
  }

  placementCells(c, r) {
    const offsets = this.tool === 'wall' ? wallOffsets(this.piece, this.turn) : [[0, 0]];
    return offsets.map(([dc, dr]) => [c + dc, r + dr]);
  }

  placementResult(c, r) {
    const cost = this.buildCost(c, r);
    const cells = this.placementCells(c, r);
    const invalid = reason => ({ ok: false, cost, cells, reason });
    const valid = reason => ({ ok: true, cost, cells, reason });
    if (this.phase !== 'build' || this.paused) return invalid('Planning only');
    if (!Number.isInteger(c) || !Number.isInteger(r)) return invalid('Choose a grid cell');
    if (this.tool === 'upgrade') {
      const s = this.structures.get(key(c, r));
      if (!s || s.type !== 'wall') return invalid('Select a regular wall');
      if (this.coins < cost) return invalid('Need ' + cost + ' gold');
      return valid('Fortify wall');
    }
    if (this.tool === 'repair') {
      const hp = fortCell(c, r) ? this.fortHp : this.structures.get(key(c, r))?.hp;
      const maxHp = fortCell(c, r) ? FORT.hp : this.structures.get(key(c, r))?.maxHp;
      if (hp == null) return invalid('No structure');
      if (hp >= maxHp) return invalid('Already repaired');
      if (this.coins < cost) return invalid('Need ' + cost + ' gold');
      return valid('Repair damage');
    }
    for (const [cc, rr] of cells) {
      if (rr < 1 || rr >= rows - 1 || cc < 1 || cc >= shoreColumn(rr) - 1) return invalid('Inland ground only');
      if (fortCell(cc, rr)) return invalid('Fortress footprint');
      if (this.structures.has(key(cc, rr))) return invalid('Cell occupied');
    }
    if (this.coins < cost) return invalid('Need ' + cost + ' gold');
    return valid('Place ' + (this.tool === 'wall' ? WALL_SHAPES[this.piece].label.toLowerCase() : names[this.tool].toLowerCase()));
  }

  canPlace(c, r) {
    return !['repair', 'upgrade'].includes(this.tool) && this.placementResult(c, r).ok;
  }

  place(c, r) {
    if (this.phase !== 'build' || this.paused) return false;
    if (this.tool === 'repair') return this.repair(c, r);
    if (this.tool === 'upgrade') return this.upgrade(c, r);
    const result = this.placementResult(c, r);
    if (!result.ok) { this.say(result.reason + '. (' + result.cost + ' gold)'); return false; }
    this.coins -= result.cost;
    const keys = [];
    for (const [cc, rr] of result.cells) {
      const s = this.addStructure(this.tool, cc, rr);
      keys.push(key(cc, rr));
      this.burst(s.x, s.y, palette.gold, 5);
    }
    this.history.push({ action: 'place', keys, cost: result.cost });
    this.say(this.tool === 'wall' ? 'Walls reinforced.' : names[this.tool] + ' ready.');
    return true;
  }

  upgrade(c, r) {
    if (this.phase !== 'build' || this.paused || this.tool !== 'upgrade') return false;
    const result = this.placementResult(c, r);
    if (!result.ok) { this.say(result.reason + '. (' + result.cost + ' gold)'); return false; }
    const k = key(c, r), wall = this.structures.get(k);
    this.history.push({ action: 'upgrade', key: k, type: wall.type, hp: wall.hp, maxHp: wall.maxHp, cost: result.cost });
    this.coins -= result.cost;
    const missingHp = wall.maxHp - wall.hp;
    wall.type = 'fortified';
    wall.maxHp = 80;
    wall.hp = Math.max(1, wall.maxHp - missingHp);
    this.burst(wall.x, wall.y, palette.gold, 9);
    this.say('Wall fortified.');
    return true;
  }

  repair(c, r) {
    if (this.phase !== 'build' || this.paused || this.tool !== 'repair') return false;
    const result = this.placementResult(c, r);
    if (!result.ok) { this.say(result.reason + '. (' + result.cost + ' gold)'); return false; }
    this.coins -= result.cost;
    if (fortCell(c, r)) {
      this.history.push({ action: 'fortRepair', hp: this.fortHp, cost: result.cost });
      this.fortHp = Math.min(FORT.hp, this.fortHp + 25);
      this.burst(FORT.x, FORT.y, palette.gold, 8);
      this.say('Fortress repaired.');
    } else {
      const k = key(c, r), s = this.structures.get(k);
      this.history.push({ action: 'repair', key: k, hp: s.hp, cost: result.cost });
      s.hp = Math.min(s.maxHp, s.hp + 32);
      this.burst(s.x, s.y, palette.gold, 6);
      this.say('Structure repaired.');
    }
    return true;
  }

  spawn(type, x, y) {
    const stats = typeData[type];
    const scale = (1 + Math.min(1.5, (this.wave - 1) * .085)) * DIFFICULTIES[this.difficulty].hp;
    const e = {
      id: ++this.idSeq, type, x, y, maxHp: Math.round(stats.hp * scale), hp: Math.round(stats.hp * scale),
      cooldown: 1.5 + this.random() * 2.2, angle: Math.PI, bob: this.random() * Math.PI * 2,
      goalX: type === 'landing' || isInfantry({ type }) ? 0 : stats.goalX + this.random() * 40,
    };
    this.enemies.push(e);
    return e;
  }

  clearTarget(message) {
    this.target = null;
    this.aimed = false;
    if (message) this.say(message, 2.5);
  }

  lockedTarget() {
    if (this.phase !== 'combat' || this.target === null) return null;
    return this.enemies.find(e => e.id === this.target && e.hp > 0) ?? null;
  }

  weaponCoverage(target) {
    if (!target) return { compatible: 0, inRange: 0 };
    let compatible = 0, inRange = 0;
    for (const s of this.structures.values()) {
      const weapon = weaponStats[s.type];
      if (!weapon || s.hp <= 0 || (s.type === 'tower' && !isInfantry(target))) continue;
      compatible++;
      if (distance(s, target) < weapon.range) inRange++;
    }
    return { compatible, inRange };
  }

  selectTarget(x, y) {
    if (this.phase !== 'combat' || this.paused) return false;
    // Slightly forgiving touch hit areas, while blank water/land does not auto-aim.
    const nearest = this.enemies.filter(e => e.hp > 0 && distance(e, { x, y }) <= (isInfantry(e) ? 37 : e.type === 'bombard' ? 56 : 49))
      .sort((a, b) => distance(a, { x, y }) - distance(b, { x, y }))[0];
    if (!nearest) {
      this.clearTarget('No target selected. Tap an enemy to aim.');
      return false;
    }
    this.target = nearest.id;
    this.aimed = true;
    const coverage = this.weaponCoverage(nearest);
    this.say(typeData[nearest.type].label + (coverage.compatible === 0
      ? ' selected — no compatible weapons.'
      : coverage.inRange === 0 ? ' selected — out of range. Lock held.'
      : ' targeted. Tap another enemy to switch.'), 2.1);
    return true;
  }

  chooseTarget() {
    // A lock is established only by selectTarget(). No automatic acquisition or switch.
    const target = this.lockedTarget();
    if (!target && this.target !== null) this.clearTarget('Target lost. Tap another enemy.');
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
    if (this.phase === 'lost' || s.hp <= 0) return;
    const actual = Math.min(s.hp, damage);
    s.hp -= actual;
    this.reportDamage(actual, 'defense');
    this.burst(s.x, s.y, palette.stone, s.hp <= 0 ? 14 : 5);
    if (s.hp <= 0) {
      this.structures.delete(key(s.col, s.row));
      this.say(isBarrier(s) ? names[s.type] + ' breached!' : names[s.type] + ' lost! Rebuild in the next planning phase.', 1.6);
    }
  }

  damageFort(damage) {
    if (this.phase === 'lost') return;
    const actual = Math.min(this.fortHp, damage);
    this.fortHp -= actual;
    this.reportDamage(actual, 'fort');
    this.burst(FORT.x, FORT.y, palette.red, 16);
    this.shake = .28;
    if (this.fortHp <= 0) {
      this.finishReport('lost');
      this.phase = 'lost';
      this.paused = false;
      this.clearTarget();
      this.say('The fortress has fallen.', 1000);
    }
  }

  kill(e) {
    if (e.defeated || e.landed || this.phase === 'lost') return false;
    e.hp = 0;
    e.defeated = true;
    const stats = typeData[e.type];
    this.score += stats.reward * 10;
    this.coins += stats.reward;
    if (this.battle) {
      this.battle[isInfantry(e) ? 'infantryDefeated' : 'shipsSunk']++;
      this.battle.goldEarned += stats.reward;
    }
    this.burst(e.x, e.y, isInfantry(e) ? palette.red : palette.gold, 25);
    this.burst(e.x, e.y, palette.ink, 9);
    if (this.target === e.id) this.clearTarget(typeData[e.type].label + ' destroyed! Tap another enemy.');
    return true;
  }

  damageEnemy(e, damage) {
    if (this.phase === 'lost' || e.hp <= 0) return false;
    e.hp = Math.max(0, e.hp - damage);
    this.burst(e.x, e.y, palette.gold, 8);
    if (e.hp <= 0) this.kill(e);
    return true;
  }

  triggerTrap(e) {
    if (this.phase !== 'combat' || !isInfantry(e) || e.hp <= 0) return false;
    const trap = this.closestStructure(e, s => s.type === 'trap' && distance(e, s) <= 20);
    if (!trap) return false;
    this.structures.delete(key(trap.col, trap.row));
    this.burst(trap.x, trap.y, '#d4b38b', 22);
    this.damageEnemy(e, 50);
    this.say('Spike trap triggered!', 2);
    return true;
  }

  fire(x, y, target, damage, friendly, kind = 'shell') {
    const a = Math.atan2(target.y - y, target.x - x);
    const speed = kind === 'arrow' ? 330 : kind === 'bombard' ? 185 : kind === 'mortar' ? 350 : friendly ? 460 : 220;
    this.projectiles.push({
      x, y, px: x, py: y,
      speed,
      vx: Math.cos(a), vy: Math.sin(a),
      life: friendly ? 3 : 5,
      targetId: friendly ? target.id : null, damage, friendly, kind,
      tx: target.x, ty: target.y,
    });
    this.burst(x, y, kind === 'arrow' ? '#a3cf95' : friendly ? palette.gold : palette.red, kind === 'arrow' ? 1 : 4);
  }

  closestStructure(entity, predicate = () => true) {
    return [...this.structures.values()].filter(predicate).sort((a, b) => distance(entity, a) - distance(entity, b))[0];
  }

  navalTarget(e) {
    if (e.type === 'frigate') {
      return this.closestStructure(e, s => Boolean(weaponStats[s.type])) || FORT;
    }
    if (e.type === 'bombard') {
      const structures = [...this.structures.values()];
      const walls = structures.filter(isBarrier);
      if (!walls.length) return FORT;
      const blocking = structures.filter(isBlocking);
      // Heavy shells seek clusters of defenses rather than chasing individual guns.
      let best = walls[0], bestScore = -Infinity;
      for (const s of walls) {
        let count = 0;
        for (const other of blocking) {
          if (distance(s, other) <= 60) count++;
        }
        const score = count - distance(e, s) / 1200;
        if (score > bestScore) { bestScore = score; best = s; }
      }
      return best;
    }
    return this.random() < .33 ? this.closestStructure(e, s => Boolean(weaponStats[s.type])) || FORT : FORT;
  }

  landingSpawnPoint(landX, targetY) {
    const row = clamp(Math.floor(targetY / CELL), 0, rows - 1);
    const maxShoreX = shoreColumn(row) * CELL - 18;
    const baseX = Math.min(landX, shoreColumn(row) * CELL - 40);
    const isClear = (x, y) => {
      if (x < 24 || x > maxShoreX || y < 25 || y > HEIGHT - 25) return false;
      if (fortCell(Math.floor(x / CELL), Math.floor(y / CELL))) return false;
      return !this.closestStructure({ x, y }, s => isBlocking(s) && distance(s, { x, y }) < 21);
    };
    if (isClear(baseX, targetY)) return { x: baseX, y: targetY };
    // Prefer seaward beach positions before flanking or inland shifts so troops don't bypass coastal walls.
    for (const [dx, dy] of [
      [24, 0], [30, 0],
      [24, -24], [24, 24], [30, -24], [30, 24],
      [0, -24], [0, 24], [0, -48], [0, 48],
      [-24, 0], [-24, -24], [-24, 24],
    ]) {
      const cx = baseX + dx, cy = targetY + dy;
      if (isClear(cx, cy)) return { x: cx, y: cy };
    }
    return { x: Math.max(24, baseX), y: targetY };
  }

  updateEnemies(dt) {
    for (const e of [...this.enemies]) {
      if (this.phase === 'lost') break;
      if (e.hp <= 0) continue;
      const stats = typeData[e.type];
      e.cooldown = Math.max(0, e.cooldown - dt);
      e.bob += dt * 3;
      if (isInfantry(e)) {
        const trapTriggered = this.triggerTrap(e);
        if (e.hp <= 0) continue;
        const a = Math.atan2(FORT.y - e.y, FORT.x - e.x);
        e.angle = a;
        const nx = e.x + Math.cos(a) * stats.speed * dt, ny = e.y + Math.sin(a) * stats.speed * dt;
        const obstruction = this.closestStructure({ x: nx, y: ny }, s => isBlocking(s) && distance(s, { x: nx, y: ny }) < 21);
        if (e.type === 'archer') {
          // Archers seek the keep but stop and fire when a defensive target is in range.
          const structure = this.closestStructure(e, s => isBlocking(s) && distance(e, s) <= stats.range);
          const target = structure || (distance(e, FORT) < stats.range + 24 ? FORT : null);
          if (target) {
            e.angle = Math.atan2(target.y - e.y, target.x - e.x);
            if (e.cooldown <= 0) {
              this.fire(e.x, e.y, target, this.enemyDamage(e.type), false, 'arrow');
              e.cooldown = stats.fireRate;
            }
          } else if (!obstruction) { e.x = nx; e.y = ny; }
        } else if (obstruction) {
          // Melee raiders stop to breach an actual obstacle instead of walking through it.
          if (e.cooldown <= 0) { this.damageStructure(obstruction, this.enemyDamage(e.type)); e.cooldown = stats.fireRate; }
        } else if (distance(e, FORT) < 47) {
          if (e.cooldown <= 0) { this.damageFort(this.enemyDamage(e.type)); e.cooldown = stats.fireRate; }
        } else {
          e.x = nx; e.y = ny;
        }
        if (!trapTriggered && this.phase !== 'lost') this.triggerTrap(e);
        continue;
      }
      if (e.type === 'landing') {
        e.goalX = shoreColumn(clamp(Math.floor(e.y / CELL), 0, rows - 1)) * CELL + 10;
      }
      if (e.x > e.goalX) e.x = Math.max(e.goalX, e.x - stats.speed * dt);
      if (e.type === 'landing' && e.x <= e.goalX + 1) {
        e.landed = true; e.hp = 0;
        const landX = e.x - 60;
        for (const [i, role] of ['troop', 'archer', 'troop'].entries()) {
          const y = clamp(e.y + (i - 1) * 17, 25, HEIGHT - 25);
          const pos = this.landingSpawnPoint(landX, y);
          this.spawn(role, pos.x, pos.y);
        }
        if (this.target === e.id) this.clearTarget('Transport beached! Tap landed troops to aim.');
        else this.say('Landing craft beached! Raiders and archers are advancing.', 3);
      } else if (e.type !== 'landing' && e.cooldown <= 0) {
        const target = this.navalTarget(e);
        if (distance(e, target) <= stats.range) {
          this.fire(e.x - 18, e.y, target, this.enemyDamage(e.type), false, e.type === 'bombard' ? 'bombard' : 'shell');
          e.cooldown = stats.fireRate + this.random() * .7;
        }
      }
    }
  }

  bombardSplash(x, y, damage, directTarget) {
    if (this.phase === 'lost') return;
    const splashDamage = Math.ceil(damage * .36);
    for (const s of [...this.structures.values()]) {
      if (this.phase === 'lost') return;
      if (s !== directTarget && isBlocking(s) && distance(s, { x, y }) <= 52) this.damageStructure(s, splashDamage);
    }
    if (directTarget !== FORT && distance(FORT, { x, y }) <= 64) this.damageFort(splashDamage);
    this.burst(x, y, '#e9a65c', 18);
  }

  updateShots(dt) {
    for (const p of this.projectiles) {
      if (this.phase === 'lost') break;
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
        if (e && distance(p, e) < (isInfantry(e) ? 12 : 21)) {
          this.damageEnemy(e, p.damage);
          p.life = 0;
          if (p.kind === 'mortar') {
            for (const other of this.enemies) {
              if (other !== e && other.hp > 0 && distance(e, other) <= 58) this.damageEnemy(other, Math.ceil(p.damage * .45));
            }
            this.burst(e.x, e.y, '#e9cb9c', 26);
          }
        }
      } else {
        p.x += p.vx * p.speed * dt; p.y += p.vy * p.speed * dt;
        // A small timestep prevents fast shells tunneling through the defenses.
        const structure = [...this.structures.values()].find(s => isBlocking(s) && distance(p, s) < 16);
        if (structure) {
          this.damageStructure(structure, p.damage); p.life = 0;
          if (p.kind === 'bombard') this.bombardSplash(p.x, p.y, p.damage, structure);
        } else if (distance(p, FORT) < 36 || (distance(p, { x: p.tx, y: p.ty }) < 8 && distance(p, FORT) < 52)) {
          this.damageFort(p.damage); p.life = 0;
          if (p.kind === 'bombard' && this.phase !== 'lost') this.bombardSplash(p.x, p.y, p.damage, FORT);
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
    if (this.battle) this.battle.goldEarned += bonus;
    this.finishReport('cleared');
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
      if (spawn.type === 'landing') this.say('Landing craft incoming! Focus it before it reaches the shore.', 2.7);
    }
    this.updateEnemies(dt);
    if (this.phase === 'lost') return;
    const target = this.chooseTarget();
    for (const s of this.structures.values()) {
      const weapon = weaponStats[s.type];
      if (!weapon) continue;
      s.cooldown = Math.max(0, s.cooldown - dt);
      // Every weapon obeys the same explicit player-selected target; towers cannot shoot ships.
      if (!target || (s.type === 'tower' && !isInfantry(target))) continue;
      s.angle = Math.atan2(target.y - s.y, target.x - s.x);
      if (s.cooldown <= 0 && distance(s, target) < weapon.range) {
        this.fire(s.x + Math.cos(s.angle) * 17, s.y + Math.sin(s.angle) * 17, target, weapon.damage, true, weapon.kind);
        s.cooldown = weapon.reload;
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
  if (s.type === 'wall' || s.type === 'fortified') {
    const fortified = s.type === 'fortified';
    rect(ctx, '#375146', x - 13, y + 10, 28, 5);
    rect(ctx, palette.stoneDark, x - 14, y - 10, 28, 22);
    rect(ctx, fortified ? '#9ab3b8' : palette.stone, x - 14, y - 13, 28, 17);
    rect(ctx, palette.stoneLight, x - 13, y - 13, 26, 4);
    for (let i = 0; i < 3; i++) rect(ctx, palette.stoneLight, x - 13 + i * 10, y - 16, 6, 5);
    rect(ctx, '#747e78', x - 5, y - 8, 2, 8);
    rect(ctx, '#747e78', x - 14, y, 28, 2);
    if (fortified) {
      rect(ctx, '#3a515d', x - 14, y - 9, 28, 4);
      rect(ctx, '#3a515d', x - 14, y + 3, 28, 4);
      for (const dx of [-9, 7]) rect(ctx, '#d7c883', x + dx, y - 8, 3, 3);
    }
  } else if (s.type === 'gate') {
    rect(ctx, '#354d42', x - 14, y + 12, 28, 4);
    rect(ctx, '#545753', x - 14, y - 13, 28, 26);
    rect(ctx, '#bfab84', x - 13, y - 17, 26, 8);
    rect(ctx, '#4b352d', x - 10, y - 9, 20, 22);
    for (const dx of [-8, -3, 2, 7]) rect(ctx, '#9e6944', x + dx, y - 8, 4, 20);
    rect(ctx, '#323940', x - 10, y - 4, 20, 4);
    rect(ctx, '#323940', x - 10, y + 6, 20, 4);
    rect(ctx, '#dec188', x - 2, y + 1, 4, 3);
  } else if (s.type === 'trap') {
    rect(ctx, '#384c43', x - 13, y - 10, 26, 20);
    rect(ctx, '#745844', x - 12, y - 8, 24, 16);
    for (const dy of [-5, 3]) for (const dx of [-9, -1, 7]) {
      ctx.fillStyle = '#d2ccc0'; ctx.beginPath();
      ctx.moveTo(x + dx, y + dy + 5); ctx.lineTo(x + dx + 3, y + dy - 4); ctx.lineTo(x + dx + 6, y + dy + 5);
      ctx.closePath(); ctx.fill();
    }
  } else if (s.type === 'mortar') {
    rect(ctx, '#354d42', x - 15, y + 10, 30, 6);
    rect(ctx, '#51535a', x - 14, y - 8, 28, 19);
    rect(ctx, '#ada998', x - 13, y - 12, 26, 6);
    ctx.save(); ctx.translate(x, y); ctx.rotate(s.angle);
    rect(ctx, '#25353d', -6, -8, 22, 16);
    rect(ctx, '#7b8a8e', -5, -9, 18, 5);
    rect(ctx, '#192833', 11, -10, 8, 20);
    rect(ctx, '#d8ab6b', -4, 6, 15, 2);
    ctx.restore();
  } else if (s.type === 'tower') {
    rect(ctx, '#354d42', x - 14, y + 11, 28, 5);
    rect(ctx, '#514637', x - 11, y - 14, 22, 27);
    rect(ctx, '#ac8b5f', x - 9, y - 17, 18, 29);
    rect(ctx, '#725b42', x - 3, y - 8, 6, 20);
    rect(ctx, '#4d594d', x - 15, y - 20, 30, 9);
    rect(ctx, '#a2c58b', x - 13, y - 23, 26, 5);
    rect(ctx, '#dfc289', x - 3, y - 30, 6, 7);
    rect(ctx, '#527d54', x - 5, y - 23, 10, 8);
    ctx.save(); ctx.translate(x, y - 19); ctx.rotate(s.angle);
    ctx.strokeStyle = '#e7bc79'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(8, 0, 7, -1.23, 1.23); ctx.stroke();
    rect(ctx, '#e4deba', 1, -1, 11, 2);
    ctx.restore();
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
  const infantry = isInfantry(e);
  const x = e.x, y = e.y + (infantry ? 0 : Math.sin(e.bob) * 1.5);
  if (infantry) {
    const stride = Math.round(Math.sin(e.bob * 2) * 2);
    rect(ctx, '#4c5546', x - 5, y + 5, 13, 4);
    rect(ctx, '#e0ab85', x - 4, y - 9, 8, 8);
    rect(ctx, e.type === 'archer' ? '#d2a347' : '#9b4b44', x - 6, y - 1, 12, 9);
    rect(ctx, palette.ink, x - 5, y + 8, 4, 5 + stride);
    rect(ctx, palette.ink, x + 2, y + 8, 4, 5 - stride);
    if (e.type === 'archer') {
      rect(ctx, '#734e2d', x - 6, y - 12, 11, 4);
      ctx.strokeStyle = '#efc17a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x - 6, y + 1, 8, 1.65, 4.65); ctx.stroke();
      rect(ctx, palette.stoneLight, x - 13, y, 11, 2);
    } else {
      rect(ctx, '#b6b5ac', x - 6, y - 12, 10, 5);
      rect(ctx, palette.stoneLight, x - 10, y - 3, 3, 13);
      rect(ctx, '#753f37', x + 3, y, 8, 9);
    }
    healthbar(ctx, x - 9, y + 17, 18, e.hp / e.maxHp);
  } else {
    const scale = e.type === 'bombard' ? 1.4 : e.type === 'frigate' ? 1.25 : e.type === 'landing' ? .94 : .92;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    rect(ctx, '#92c7c557', 15, -7, 25, 2);
    rect(ctx, '#92c7c54a', 24, 5, 14, 2);
    const landing = e.type === 'landing';
    ctx.fillStyle = '#29333d';
    ctx.beginPath(); ctx.moveTo(-33, landing ? -9 : -1); ctx.lineTo(-20, -14); ctx.lineTo(22, -14); ctx.lineTo(33, -6); ctx.lineTo(33, 7);
    ctx.lineTo(20, 15); ctx.lineTo(-20, 15); if (landing) ctx.lineTo(-33, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = e.type === 'bombard' ? '#685a50' : '#87593f';
    ctx.beginPath(); ctx.moveTo(-28, landing ? -7 : -1); ctx.lineTo(-18, -10); ctx.lineTo(19, -10); ctx.lineTo(27, -5); ctx.lineTo(27, 6);
    ctx.lineTo(18, 10); ctx.lineTo(-18, 10); if (landing) ctx.lineTo(-28, 7); ctx.closePath(); ctx.fill();
    rect(ctx, '#bd8d60', -15, -8, 32, 4);
    rect(ctx, '#4d4038', -16, 5, 34, 2);
    if (landing) {
      rect(ctx, '#826839', -21, -8, 34, 15);
      rect(ctx, '#bca467', -27, -9, 6, 18);
      rect(ctx, '#29333d', 18, -5, 7, 11);
      for (let i = 0; i < 3; i++) {
        rect(ctx, '#a7493d', -15 + i * 10, -4, 7, 7);
        rect(ctx, '#e4b386', -14 + i * 10, -7, 5, 5);
      }
    } else if (e.type === 'bombard') {
      rect(ctx, '#4c4140', -15, -7, 30, 14);
      rect(ctx, '#252f38', -27, -3, 26, 10);
      rect(ctx, '#9f9683', -8, -9, 19, 17);
      rect(ctx, '#252f38', -22, -9, 27, 10);
      rect(ctx, '#9aa3a6', -27, -10, 6, 12);
      rect(ctx, '#3f3536', 17, -27, 3, 26);
      rect(ctx, '#c98442', 20, -27, 13, 9);
      rect(ctx, '#222a33', -18, 7, 35, 3);
    } else {
      rect(ctx, '#423b36', 1, -30, 3, 40);
      ctx.fillStyle = e.type === 'frigate' ? '#c66b60' : '#eed8ab';
      ctx.beginPath(); ctx.moveTo(-14, -23); ctx.lineTo(1, -31); ctx.lineTo(1, -4); ctx.lineTo(-19, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.type === 'frigate' ? '#953f41' : '#bbab8e';
      ctx.beginPath(); ctx.moveTo(5, -26); ctx.lineTo(21, -6); ctx.lineTo(5, -6); ctx.closePath(); ctx.fill();
      rect(ctx, '#aa4e42', 4, -30, 13, 5);
      for (const dx of [-12, 13]) { rect(ctx, '#2c333a', dx, 7, 5, 8); }
      if (e.type === 'frigate') {
        rect(ctx, '#423b36', -19, -23, 2, 29);
        ctx.fillStyle = '#e0a087'; ctx.beginPath(); ctx.moveTo(-29, -16); ctx.lineTo(-19, -23); ctx.lineTo(-19, -3); ctx.lineTo(-29, -3); ctx.closePath(); ctx.fill();
        rect(ctx, '#313538', 0, 7, 5, 8);
      }
    }
    ctx.restore();
    healthbar(ctx, x - 22, y + 23, 44, e.hp / e.maxHp);
  }
  if (selected) {
    const r = infantry ? 19 : e.type === 'bombard' ? 49 : 39;
    ctx.strokeStyle = palette.gold; ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 9]); ctx.beginPath(); ctx.arc(x, y, r, e.bob * .3, e.bob * .3 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      ctx.beginPath(); ctx.moveTo(x + dx * (r - 5), y + dy * (r - 5));
      ctx.lineTo(x + dx * (r + 7), y + dy * (r + 7)); ctx.stroke();
    }
    const label = typeData[e.type].label.toUpperCase();
    const tagWidth = label.length * 10 + 16;
    const labelX = clamp(x, tagWidth / 2 + 2, WIDTH - tagWidth / 2 - 2);
    rect(ctx, '#112c38d9', labelX - tagWidth / 2, y - r - 17, tagWidth, 19);
    drawText(ctx, label, labelX, y - r - 7, 12, palette.gold, 'center');
  }
}

function paintGhost(ctx, game, cursor) {
  if (!cursor || game.phase !== 'build' || game.paused) return;
  const c = Math.floor(cursor.x / CELL), r = Math.floor(cursor.y / CELL);
  const result = game.placementResult(c, r);
  if (result.ok && weaponStats[game.tool]) {
    ctx.strokeStyle = game.tool === 'tower' ? '#c4e6a688' : game.tool === 'mortar' ? '#ffe09966' : '#f4d27d66';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.arc(c * CELL + CELL / 2, r * CELL + CELL / 2, weaponStats[game.tool].range, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = result.ok ? '#f4d27d55' : '#e37c5c6f';
  ctx.strokeStyle = result.ok ? palette.gold : palette.red;
  ctx.lineWidth = 2;
  for (const [cc, rr] of result.cells) {
    ctx.fillRect(cc * CELL + 1, rr * CELL + 1, CELL - 2, CELL - 2);
    ctx.strokeRect(cc * CELL + 2, rr * CELL + 2, CELL - 4, CELL - 4);
  }
  const label = result.cost + 'g · ' + result.reason;
  const width = Math.min(WIDTH - 16, label.length * 10 + 18);
  const x = clamp(cursor.x, width / 2 + 5, WIDTH - width / 2 - 5);
  const y = clamp(r * CELL - 28, 22, HEIGHT - 25);
  rect(ctx, '#112c38ef', x - width / 2, y - 13, width, 26);
  drawText(ctx, label, x, y, 15, result.ok ? palette.gold : '#ffb69d', 'center');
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
    drawText(ctx, 'Build walls. Position guns. Repel the fleet.', WIDTH / 2, 276, 16, palette.white, 'center', '400');
    drawText(ctx, 'Choose difficulty, then tap Begin.', WIDTH / 2, 338, 19, '#a0d9ca', 'center');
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
    const arrow = p.kind === 'arrow', heavy = p.kind === 'bombard' || p.kind === 'mortar';
    ctx.strokeStyle = arrow ? (p.friendly ? '#d8f4aacc' : '#ffc48fcc') : p.kind === 'mortar' ? '#ffe5a0dd' : heavy ? '#ffab60cc' : p.friendly ? '#f4d27dbb' : '#e97158bb';
    ctx.lineWidth = arrow ? 2 : heavy ? 6 : 3;
    ctx.beginPath(); ctx.moveTo(p.x - p.vx * (arrow ? 12 : heavy ? 23 : 17), p.y - p.vy * (arrow ? 12 : heavy ? 23 : 17)); ctx.lineTo(p.x, p.y); ctx.stroke();
    const size = arrow ? 3 : heavy ? 10 : 6;
    rect(ctx, p.friendly ? '#fff4bc' : '#ffb495', p.x - size / 2, p.y - size / 2, size, size);
  }
  for (const p of game.particles) {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    rect(ctx, p.color, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  paintGhost(ctx, game, cursor);
  ctx.restore();
  // Keep the manual-aim instruction visible whenever enemies are present without a lock.
  if (game.phase === 'combat' && game.target === null && game.enemies.length && !game.paused) {
    const e = game.enemies[0];
    const x = clamp(e.x - 68, 615, 820);
    rect(ctx, '#122e3ddd', x - 78, 20, 156, 32);
    drawText(ctx, 'TAP ENEMY TO AIM', x, 36, 14, palette.gold, 'center');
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
  const controls = Object.fromEntries(['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'mortar', 'trap', 'piece', 'rotate', 'undo', 'ready', 'pause', 'restart', 'difficulty'].map(id => [id, $(id)]));
  const labels = Object.fromEntries(['phase', 'wallet', 'score', 'fort', 'hint', 'wave', 'timer', 'highscore', 'target', 'intel', 'intelTitle', 'intelPanel', 'report', 'reportTitle', 'reportPanel', 'difficultyPanel'].map(id => [id, $(id)]));
  let cursor = null, pointer = null, pointerStart = null, pointerPhase = null, pointerWave = null, lastTick = performance.now(), visualTime = 0, previousHud = 0;
  const recordKey = difficulty => 'retro-siege.highscore.v1' + (difficulty === 'normal' ? '' : '.' + difficulty);
  let recordDifficulty = game.difficulty, highscore = 0;
  function loadRecord() {
    highscore = 0;
    recordDifficulty = game.difficulty;
    try { highscore = Number(localStorage.getItem(recordKey(recordDifficulty))) || 0; } catch { /* private mode */ }
  }
  loadRecord();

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
    if (recordDifficulty !== game.difficulty) loadRecord();
    if (game.score > highscore) {
      highscore = game.score;
      try { localStorage.setItem(recordKey(recordDifficulty), String(highscore)); } catch { /* no storage */ }
    }
    setText(labels.highscore, highscore);
    const selected = game.lockedTarget();
    const coverage = game.weaponCoverage(selected);
    if (labels.target) {
      labels.target.hidden = game.phase !== 'combat';
      setText(labels.target, !selected ? 'Tap enemy to aim' : typeData[selected.type].label + ' · ' +
        Math.max(0, Math.ceil(selected.hp / selected.maxHp * 100)) + '%' +
        (coverage.compatible === 0 ? ' · No weapon' : coverage.inRange === 0 ? ' · Out of range' : ' · Locked'));
    }
    if (controls.difficulty) {
      controls.difficulty.disabled = game.phase !== 'intro';
      controls.difficulty.value = game.difficulty;
    }
    if (labels.difficultyPanel) labels.difficultyPanel.hidden = game.phase !== 'intro';
    if (labels.intelPanel) labels.intelPanel.hidden = !['intro', 'build'].includes(game.phase);
    if (labels.intel) {
      const intel = game.waveIntel();
      setText(labels.intelTitle, 'Fleet intel · ' + intel.total + ' ships');
      setText(labels.intel, 'Wave ' + intel.wave + ' · ' + intel.total + ' ships\n' +
        Object.entries(intel.counts).map(([type, count]) => typeData[type].label + ': ' + count).join(' · '));
    }
    if (labels.reportPanel) labels.reportPanel.hidden = !game.lastReport || !['build', 'lost'].includes(game.phase);
    if (labels.report) {
      const report = game.lastReport;
      setText(labels.reportTitle, report ? 'Battle report · Wave ' + report.wave : 'Battle report');
      if (report) setText(labels.report, 'Wave ' + report.wave + ' ' + (report.outcome === 'cleared' ? 'repelled' : 'lost') +
        '\nShips sunk: ' + report.shipsSunk + ' · Infantry defeated: ' + report.infantryDefeated +
        '\nDamage taken: ' + report.damageTaken + ' HP (fort ' + report.fortDamage + ', defenses ' + report.defenseDamage + ')' +
        '\nGold earned: ' + report.goldEarned);
      else setText(labels.report, '');
    }
    const idleHint = game.phase === 'combat'
      ? 'Tap an enemy. Weapons repeat on that target only; towers hit infantry.'
      : game.toolHint();
    const preview = build && cursor ? game.placementResult(Math.floor(cursor.x / CELL), Math.floor(cursor.y / CELL)) : null;
    setText(labels.hint, game.paused ? 'Game paused.' : preview ? preview.cost + ' gold — ' + preview.reason + '.' :
      game.messageTime > 0 || ['intro', 'lost'].includes(game.phase) ? game.message : idleHint);
    for (const tool of ['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'mortar', 'trap']) {
      const el = controls[tool];
      if (el) {
        el.disabled = !build;
        el.classList.toggle('selected', game.tool === tool && build);
        el.setAttribute('aria-pressed', game.tool === tool && build ? 'true' : 'false');
      }
    }
    setDisabled(controls.piece, !build || game.tool !== 'wall');
    if (controls.piece) {
      const shape = WALL_SHAPES[game.piece];
      const cost = shape.offsets.length * COST.wallCell;
      setText(controls.piece.querySelector?.('[data-label]') || controls.piece, shape.label);
      setText(controls.piece.querySelector?.('[data-cost]'), cost + 'g');
      controls.piece.setAttribute('data-shape', game.piece);
      controls.piece.setAttribute('data-rotation', String(game.turn));
      controls.piece.setAttribute('aria-label', 'Wall piece: ' + shape.label + ', ' + shape.offsets.length + ' cells, ' + cost + ' gold. Tap to change.');
    }
    setDisabled(controls.rotate, !game.canRotate());
    if (controls.rotate) {
      const turns = WALL_SHAPES[game.piece].rotations;
      controls.rotate.setAttribute('aria-label', turns === 1 ? 'Wall shape is symmetric' : 'Rotate wall — ' + (turns === 4 ? game.turn * 90 + ' degrees' : game.rotation));
    }
    setDisabled(controls.undo, !game.canUndo());
    setDisabled(controls.ready, game.paused || !['intro', 'build', 'lost'].includes(game.phase));
    if (controls.ready) setText(controls.ready, game.phase === 'intro' ? 'Begin' : game.phase === 'lost' ? 'Try again' : game.phase === 'build' ? 'Defend' : 'Defending');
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

  for (const tool of ['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'mortar', 'trap']) controls[tool]?.addEventListener('click', () => { game.setTool(tool); syncHud(); });
  controls.difficulty?.addEventListener('change', () => { game.setDifficulty(controls.difficulty.value); syncHud(); });
  controls.piece?.addEventListener('click', () => { game.cyclePiece(); syncHud(); });
  controls.undo?.addEventListener('click', () => { game.undo(); cursor = null; syncHud(); });
  controls.rotate?.addEventListener('click', () => { game.rotate(); syncHud(); });
  controls.ready?.addEventListener('click', () => { game.advance(); cursor = null; syncHud(); });
  controls.pause?.addEventListener('click', () => { game.togglePause(); syncHud(); });
  controls.restart?.addEventListener('click', () => { game.reset(); cursor = null; syncHud(); });

  canvas.addEventListener('pointerdown', event => {
    if (pointer !== null) return;
    pointer = event.pointerId; pointerPhase = game.phase; pointerWave = game.wave;
    canvas.setPointerCapture?.(pointer);
    cursor = point(event); pointerStart = cursor;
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
      else if (game.phase === 'combat' && pointerStart && distance(pointerStart, pos) <= 32) game.selectTarget(pos.x, pos.y);
    }
    pointer = null; pointerStart = null;
    if (event.pointerType !== 'mouse') cursor = null;
    event.preventDefault();
    syncHud();
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; pointerStart = null; cursor = null; });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; pointerStart = null; });
  canvas.addEventListener('pointerleave', () => { if (pointer === null) cursor = null; });

  document.addEventListener('keydown', event => {
    if (event.repeat || /^(BUTTON|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(event.target?.tagName || '')) return;
    if (event.key === '1') game.setTool('wall');
    else if (event.key === '2') game.setTool('cannon');
    else if (event.key === '3') game.setTool('repair');
    else if (event.key === '4') game.setTool('tower');
    else if (event.key === '5') game.setTool('gate');
    else if (event.key === '6') game.setTool('upgrade');
    else if (event.key === '7') game.setTool('mortar');
    else if (event.key === '8') game.setTool('trap');
    else if (event.key.toLowerCase() === 'c') game.cyclePiece();
    else if (event.key.toLowerCase() === 'u') game.undo();
    else if (event.key.toLowerCase() === 'r') game.rotate();
    else if (event.key === 'Escape' || event.key.toLowerCase() === 'p') game.togglePause();
    else if (event.key === 'Enter' || event.key === ' ') game.advance();
    else return;
    event.preventDefault();
    syncHud();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ['build', 'combat'].includes(game.phase)) {
      game.paused = true; pointer = null; pointerStart = null; cursor = null; syncHud();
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
