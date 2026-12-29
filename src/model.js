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
export const rows = 18, cols = 32;
export const palette = {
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
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const ENEMY_TYPES = Object.freeze({
  scout: { label: 'Scout', hp: 60, speed: 42, fireRate: 4.8, damage: 8, reward: 20, range: 650, role: 'ship', goalX: 570 },
  frigate: { label: 'Frigate', hp: 108, speed: 31, fireRate: 4.0, damage: 13, reward: 35, range: 710, role: 'ship', goalX: 635 },
  landing: { label: 'Landing craft', hp: 180, speed: 102, fireRate: 999, damage: 0, reward: 27, range: 0, role: 'ship', goalX: 0 },
  bombard: { label: 'Bombard vessel', hp: 139, speed: 24, fireRate: 5.9, damage: 19, reward: 45, range: 900, role: 'ship', goalX: 735 },
  troop: { label: 'Raider', hp: 29, speed: 36, fireRate: 1.4, damage: 5, reward: 8, range: 24, role: 'infantry' },
  archer: { label: 'Archer', hp: 21, speed: 30, fireRate: 2.1, damage: 5, reward: 11, range: 118, role: 'infantry' },
});
export const typeData = ENEMY_TYPES;
export const isInfantry = e => typeData[e.type]?.role === 'infantry';
const names = { wall: 'Wall', fortified: 'Fortified wall', gate: 'Gate', cannon: 'Cannon', tower: 'Archer tower', mortar: 'Mortar', trap: 'Spike trap' };
const isBarrier = s => ['wall', 'fortified', 'gate'].includes(s.type);
const isBlocking = s => s.type !== 'trap';
export const weaponStats = Object.freeze({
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
export const fortCell = (c, r) => c >= 4 && c <= 7 && r >= 7 && r <= 10;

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
