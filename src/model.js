/**
 * Retro Siege — original mobile-first coastal-defense game.
 * The model uses world-space units and seconds, independent from rendering.
 */
import { BASE_UNLOCKS, CAMPAIGN_MAPS, CLASSIC_MAP_IDS } from './campaign.js?v=0.5.2';

export const WIDTH = 960;
export const HEIGHT = 540;
export const CELL = 30;
export const FORT = Object.freeze({ x: 174, y: 270, hp: 100 });
export const COST = Object.freeze({ wallCell: 10, wall: 20, wallSingle: 10, wallCorner: 30, cannon: 55, heavyCannon: 85, tower: 40, upgrade: 15, gate: 25, toggleGate: 0, mortar: 75, trap: 20, repair: 10, fortRepair: 20 });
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
const mapRecord = (label, description, shore, beaches) => Object.freeze({
  label, description, shore: Object.freeze(shore), beaches: Object.freeze(beaches),
});
export const MAPS = Object.freeze({
  harbor: mapRecord('Harbor Watch', 'Open coast and balanced landing approaches.',
    [14,14,15,15,16,16,16,15,15,15,16,17,17,16,16,15,14,14], [4,9,13]),
  cape: mapRecord('Cinder Cape', 'A broad headland, with beaches on its shoulders and eastern tip.',
    [12,13,14,15,16,18,19,19,18,17,17,18,18,16,15,14,13,12], [3,7,13]),
  inlet: mapRecord('Moonbreak Inlet', 'A sheltered inlet with a narrow central land approach.',
    [17,18,18,16,14,13,12,12,13,13,12,12,13,14,16,18,18,17], [2,8,15]),
  ...CAMPAIGN_MAPS,
});
export function shoreColumn(row, map = 'harbor') {
  const record = typeof map === 'string' ? MAPS[map] : map;
  return (record || MAPS.harbor).shore[clamp(row, 0, rows - 1)] ?? 14;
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
  shield: { label: 'Shield guard', hp: 48, speed: 27, fireRate: 1.8, damage: 6, reward: 15, range: 24, role: 'infantry' },
  sapper: { label: 'Sapper', hp: 25, speed: 30, fireRate: 4.1, damage: 24, reward: 14, range: 36, role: 'infantry' },
  crossbow: { label: 'Crossbowman', hp: 27, speed: 26, fireRate: 2.8, damage: 8, reward: 14, range: 160, role: 'infantry' },
  commander: { label: 'Commander', hp: 49, speed: 29, fireRate: 1.7, damage: 6, reward: 22, range: 24, role: 'infantry' },
  boss: { label: 'Dreadwake', hp: 340, speed: 22, fireRate: 4.6, damage: 15, reward: 100, range: 900, role: 'ship', goalX: 750 },
});
export const typeData = ENEMY_TYPES;
export const isInfantry = e => typeData[e.type]?.role === 'infantry';
const names = { wall: 'Wall', fortified: 'Fortified wall', gate: 'Gate', cannon: 'Cannon', heavyCannon: 'Heavy cannon', tower: 'Archer tower', mortar: 'Mortar', trap: 'Spike trap' };
const isBarrier = s => ['wall', 'fortified', 'gate'].includes(s.type);
const isBlocking = s => s.type !== 'trap' && !(s.type === 'gate' && s.open);
export const weaponStats = Object.freeze({
  cannon: { range: 600, damage: 22, reload: 1.45, kind: 'shell' },
  heavyCannon: { range: 825, damage: 37, reload: 2.15, kind: 'shell' },
  tower: { range: 170, damage: 13, reload: .85, kind: 'arrow' },
  mortar: { range: 930, damage: 36, reload: 3.1, kind: 'mortar' },
});
export function fleetForWave(wave, campaignMission = null) {
  const patterns = [
    ['scout'],
    ['scout', 'scout', 'landing', 'scout', 'scout'],
    ['scout', 'frigate', 'landing', 'scout', 'frigate'],
    ['scout', 'landing', 'frigate', 'bombard', 'scout', 'landing', 'frigate'],
  ];
  const pattern = patterns[Math.min(4, Math.max(1, wave)) - 1];
  const fleet = Array.from({ length: Math.min(4 + wave, 17) }, (_, i) => pattern[i % pattern.length]);
  const bossWave = campaignMission
    ? campaignMission.boss && wave === campaignMission.startWave + campaignMission.waveCount - 1
    : wave >= 6 && wave % 6 === 0;
  if (bossWave) fleet[Math.min(6, fleet.length - 1)] = 'boss';
  return fleet;
}
export function attackGroups(wave, campaignMission = null) {
  const fleet = fleetForWave(wave, campaignMission);
  if (wave === 1) return fleet.map(type => [type]);
  if (wave === 2) return [fleet.slice(0, 1), fleet.slice(1, 3), fleet.slice(3)];
  const groups = [];
  for (let i = 0; i < fleet.length; i += 3) groups.push(fleet.slice(i, i + 3));
  return groups;
}
export function squadForWave(wave) {
  if (wave <= 2) return ['troop', 'archer', 'troop'];
  if (wave === 3) return ['shield', 'archer', 'troop'];
  if (wave === 4) return ['shield', 'sapper', 'crossbow'];
  return ['shield', 'sapper', 'crossbow', 'commander'];
}
export const fortCell = (c, r) => c >= 4 && c <= 7 && r >= 7 && r <= 10;

const buildTypes = ['wall', 'cannon', 'heavyCannon', 'tower', 'repair', 'upgrade', 'gate', 'toggleGate', 'mortar', 'trap'];
const objectiveTypes = ['survive', 'shipsSunk', 'landings', 'fortHp', 'bossSunk'];
const reportFields = ['shipsSunk', 'infantryDefeated', 'fortDamage', 'defenseDamage', 'damageTaken', 'goldEarned', 'landings', 'bossSunk', 'bossRetreated'];
const validMission = m => m && typeof m.id === 'string' && m.id.length > 0
  && Object.hasOwn(MAPS, m.mapId)
  && Number.isInteger(m.startWave) && m.startWave >= 1
  && Number.isInteger(m.waveCount) && m.waveCount >= 1
  && objectiveTypes.includes(m.objective?.type) && Number.isFinite(m.objective.target) && m.objective.target >= 0;
const snapshotMission = m => Object.freeze({ ...m, objective: Object.freeze({ ...m.objective }) });
const isCannon = s => s.type === 'cannon' || s.type === 'heavyCannon';
const snapshotUnlocks = unlocks => Object.freeze(Object.fromEntries(
  Object.entries(BASE_UNLOCKS).map(([k, v]) => {
    const value = unlocks?.[k];
    if (typeof v === 'boolean') return [k, value === true];
    if (['cannonRange', 'towerRange'].includes(k)) return [k, Number.isFinite(value) && value >= 1 ? value : v];
    if (k === 'towerReload') return [k, Number.isFinite(value) && value > 0 && value <= 1 ? value : v];
    if (k === 'towerCrew') return [k, Number.isInteger(value) && value >= 1 && value <= 3 ? value : v];
    return [k, Number.isInteger(value) && value >= v ? value : v];
  }),
));

export class SiegeGame {
  constructor({ random = Math.random, difficulty = 'normal', map = 'harbor', campaignMission = null, unlocks = null } = {}) {
    this.random = random;
    this.difficulty = Object.keys(DIFFICULTIES).includes(difficulty) ? difficulty : 'normal';
    this.arcadeMapId = CLASSIC_MAP_IDS.includes(map) ? map : 'harbor';
    if (campaignMission !== null && !validMission(campaignMission)) throw new RangeError('Invalid campaign mission');
    this.campaignMission = campaignMission ? snapshotMission(campaignMission) : null;
    this.unlocks = this.campaignMission ? snapshotUnlocks(unlocks) : null;
    this.mapId = this.campaignMission?.mapId ?? this.arcadeMapId;
    this.reset();
  }

  // The controller may select a different mission only outside an active game.
  setMission(mission = null, unlocks = null) {
    if (!['intro', 'lost', 'won'].includes(this.phase) || (mission !== null && !validMission(mission))) return false;
    this.campaignMission = mission ? snapshotMission(mission) : null;
    this.unlocks = mission ? snapshotUnlocks(unlocks) : null;
    this.mapId = this.campaignMission?.mapId ?? this.arcadeMapId;
    this.reset();
    return true;
  }

  reset() {
    this.phase = 'intro';
    this.paused = false;
    this.wave = this.campaignMission?.startWave ?? 1;
    this.missionResult = null;
    this.missionProgress = this.campaignMission
      ? { wavesCleared: 0, ...Object.fromEntries(reportFields.map(k => [k, 0])) } : null;
    this.coins = this.startingGold;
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
    this.effects = [];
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
    const maxHp = ({ wall: 46, fortified: 80, gate: this.unlocks?.reinforcedGate ? 115 : 85, tower: 41, cannon: 58, heavyCannon: 72, mortar: 58, trap: 1 })[type];
    const item = { ...center(c, r), type, col: c, row: r, hp: maxHp, maxHp, cooldown: 0, angle: 0 };
    if (type === 'gate') item.open = false;
    if (type === 'tower') item.crewCooldowns = Array(this.effectiveWeaponStats(item).crew).fill(0);
    this.structures.set(key(c, r), item);
    return item;
  }

  setDifficulty(difficulty) {
    if (this.phase !== 'intro' || !Object.keys(DIFFICULTIES).includes(difficulty)) return false;
    this.difficulty = difficulty;
    return true;
  }

  get map() { return MAPS[this.mapId]; }

  get startingGold() {
    const m = this.campaignMission;
    return m ? 180 + 15 * (m.startWave - 1) + (m.boss ? 15 : 0) : 180;
  }

  shoreColumn(row) { return shoreColumn(row, this.map); }

  setMap(map) {
    if (this.phase !== 'intro' || this.campaignMission || !CLASSIC_MAP_IDS.includes(map)) return false;
    this.mapId = map;
    this.arcadeMapId = map;
    return true;
  }

  landingBeach(index) {
    return this.map.beaches[(this.wave + index - 2 + this.map.beaches.length) % this.map.beaches.length];
  }

  waveIntel() {
    const fleet = fleetForWave(this.wave, this.campaignMission), groups = attackGroups(this.wave, this.campaignMission);
    const counts = {}, squadCounts = {};
    for (const type of fleet) counts[type] = (counts[type] || 0) + 1;
    const landingBeaches = [];
    for (let i = 0; i < (counts.landing || 0); i++) {
      landingBeaches.push(this.landingBeach(i));
      for (const type of squadForWave(this.wave)) squadCounts[type] = (squadCounts[type] || 0) + 1;
    }
    return { wave: this.wave, map: this.mapId, total: fleet.length, counts,
      groups, landingBeaches, squadCounts, boss: counts.boss || 0,
      ...(counts.boss && this.campaignMission?.bossName ? { bossName: this.campaignMission.bossName } : {}) };
  }

  fleetSchedule() {
    const groups = attackGroups(this.wave, this.campaignMission);
    const groupGap = this.wave === 1 ? 3.18 : Math.max(4.1, 6.7 - this.wave * .28);
    let landingIndex = 0;
    const schedule = [];
    for (const [groupIndex, ships] of groups.entries()) {
      const lane = this.map.beaches[(groupIndex + this.wave - 1) % this.map.beaches.length];
      // Reserve fixed beach lanes first so an escort cannot overlap an upcoming transport.
      const beachRows = ships.map(type => type === 'landing' ? this.landingBeach(landingIndex++) : null);
      const usedY = beachRows.filter(row => row !== null).map(row => row * CELL + 15);
      for (const [slot, type] of ships.entries()) {
        const beachRow = beachRows[slot];
        let y = beachRow === null
          ? this.wave === 1 ? 74 + ((this.random() * 392) | 0)
            : clamp(lane * CELL + 15 + (slot - (ships.length - 1) / 2) * 80 + (this.random() - .5) * 35, 70, 470)
          : beachRow * CELL + 15;
        if (beachRow === null && this.wave > 1) {
          const candidates = [y, ...Array.from({ length: 10 }, (_, i) => 70 + i * 44)];
          const separated = candidates.filter(candidate => usedY.every(other => Math.abs(other - candidate) >= 58));
          if (separated.length) y = separated.sort((x, z) => Math.abs(x - y) - Math.abs(z - y))[0];
          usedY.push(y);
        }
        schedule.push({ at: .35 + groupIndex * groupGap + slot * .2, type, y, group: groupIndex + 1, beachRow });
      }
    }
    return schedule;
  }

  threatStatus() {
    const live = this.enemies.filter(e => e.hp > 0);
    const ships = live.filter(e => !isInfantry(e)).length;
    const infantry = live.length - ships;
    const sappers = live.filter(e => e.type === 'sapper' && e.windup > 0).length;
    const boss = live.find(e => e.type === 'boss');
    const transports = live.filter(e => e.type === 'landing').length;
    return { ships, infantry, sappers, boss: Boolean(boss), bossWindup: Boolean(boss?.windup > 0), transports };
  }

  startReport() {
    this.battle = {
      wave: this.wave, difficulty: this.difficulty, map: this.mapId, shipsSunk: 0, infantryDefeated: 0,
      fortDamage: 0, defenseDamage: 0, damageTaken: 0, goldEarned: 0, landings: 0, bossSunk: 0, bossRetreated: 0, outcome: null,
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
    if (this.missionProgress) {
      for (const k of reportFields) this.missionProgress[k] += this.battle[k];
      if (outcome === 'cleared') this.missionProgress.wavesCleared++;
    }
    this.battle = null;
  }

  missionObjective() {
    if (!this.campaignMission) return null;
    const { type, target } = this.campaignMission.objective;
    let progress;
    if (type === 'fortHp') progress = this.fortHp;
    else if (type === 'survive') progress = this.missionProgress.wavesCleared;
    else progress = this.missionProgress[type] + (this.battle?.[type] ?? 0);
    return { type, target, progress, met: type === 'landings' ? progress <= target : progress >= target };
  }

  finishMission(success, reason) {
    if (!this.campaignMission || this.missionResult) return false;
    const objective = this.missionObjective();
    const stars = success ? 1 + Number(objective.met) + Number(objective.met && this.fortHp >= 75) : 0;
    this.missionResult = Object.freeze({
      missionId: this.campaignMission.id, ...this.missionProgress,
      success, stars, objectiveMet: objective.met, objectiveProgress: objective.progress,
      fortHp: this.fortHp, reason,
    });
    this.phase = success ? 'won' : 'lost';
    this.paused = false;
    this.clearTarget();
    this.spawnQueue.length = 0;
    this.projectiles.length = 0;
    this.say(reason, 1000);
    return true;
  }

  enemyDamage(type, buffed = false) {
    return Math.max(1, Math.round(typeData[type].damage * DIFFICULTIES[this.difficulty].damage * (buffed ? 1.2 : 1)));
  }

  startBuild() {
    this.phase = 'build';
    this.paused = false;
    this.time = PHASE_TIME.build;
    this.projectiles.length = 0;
    this.effects.length = 0;
    this.target = null;
    this.aimed = false;
    this.tool = 'wall';
    this.history.length = 0;
    this.say(this.campaignMission ? (this.buildAvailability('cannon').ok
      ? 'Strengthen defenses within your skill limits. Choose a balanced battery.'
      : 'Starter cannons count toward capacity. Build walls and towers; earn skills for more guns.')
      : this.wave === 1 ? 'Build walls between the fortress and sea. Add cannons to strengthen your guns.' : 'Reinforce your defenses. Archer towers automatically defend against landed troops.', 5);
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
    this.spawnQueue = this.fleetSchedule();
    this.say('Tap an enemy to aim cannons; tap the same ship again for one mortar. Towers auto-fire at infantry.', 5);
    return true;
  }

  advance() {
    if (this.paused) return false;
    if (this.phase === 'intro') { this.startBuild(); return true; }
    if (this.phase === 'build') return this.startCombat();
    if (this.phase === 'lost' && !this.campaignMission) { this.reset(); this.startBuild(); return true; }
    return false;
  }

  say(message, duration = 2.4) { this.message = message; this.messageTime = duration; }
  buildAvailability(tool) {
    if (!buildTypes.includes(tool)) return { ok: false, reason: 'Unknown defense' };
    if (!this.unlocks) return { ok: true, reason: '' };
    if (['cannon', 'heavyCannon', 'tower', 'mortar'].includes(tool)) {
      const shared = isCannon({ type: tool });
      const cap = this.unlocks[shared ? 'cannon' : tool];
      const count = [...this.structures.values()].filter(s => (shared ? isCannon(s) : s.type === tool) && s.hp > 0).length;
      if (tool === 'heavyCannon' && !this.unlocks.heavyCannon) return { ok: false, count, cap, reason: 'Heavy cannon locked — learn its skill.' };
      const ok = count < cap;
      return { ok, count, cap, reason: ok ? '' : cap === 0 ? names[tool] + ' locked — learn its skill.' : (shared ? 'Shared cannon' : names[tool]) + ' capacity reached (' + count + '/' + cap + ').' };
    }
    const flag = { upgrade: 'fortifiedWall', trap: 'spikeTrap' }[tool];
    if (flag && !this.unlocks[flag]) return { ok: false, reason: (names[tool] ?? (tool === 'upgrade' ? 'Fortified wall' : 'Gate toggle')) + ' locked — learn its skill.' };
    return { ok: true, reason: '' };
  }

  setTool(tool) {
    if (this.phase !== 'build' || this.paused || !buildTypes.includes(tool)) return false;
    const availability = this.buildAvailability(tool);
    if (!availability.ok) { this.say(availability.reason, 3.5); return false; }
    this.tool = tool;
    this.say(this.toolHint(), 3.5);
    return true;
  }

  toolHint() {
    if (this.tool === 'wall') return 'Wall ' + WALL_SHAPES[this.piece].label + ': ' + this.buildCost() + ' gold. Drag to position; Piece and Rotate change shape.';
    if (this.tool === 'cannon') return 'Cannon: 55 gold. Tap enemies in range to focus fire on land or sea.';
    if (this.tool === 'heavyCannon') return 'Heavy cannon: 85 gold. Longer range, harder hits, slower reload; shares cannon capacity.';
    if (this.tool === 'tower') return 'Archer tower: 40 gold. Automatically shoots nearby enemy infantry, never ships.';
    if (this.tool === 'upgrade') return 'Fortify: 15 gold. Reinforce a wall to 80 HP and resist sapper strikes.';
    if (this.tool === 'gate') return 'Gate: 25 gold. Starts closed; use Gate toggle to open or close.' + (this.unlocks?.reinforcedGate ? ' Reinforced: 115 HP.' : '');
    if (this.tool === 'toggleGate') return 'Tap a gate to open or close it, free. Open gates let enemies and shells through.';
    if (this.tool === 'mortar') return 'Mortar: 75 gold. Tap a selected ship again to launch one shot. Never targets land.';
    if (this.tool === 'trap') return 'Spike trap: 20 gold. Single-use, triggers when infantry touch it.';
    return 'Repair: 10 gold (fortress: 20). Tap a damaged structure.' + (this.unlocks?.repairBonus ? ' Skilled repairs restore +10 HP.' : '');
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
    } else if (entry.action === 'toggleGate') {
      const gate = this.structures.get(entry.key);
      if (gate) gate.open = entry.open;
    }
    this.coins += entry.cost;
    this.say(entry.action === 'toggleGate' ? 'Gate toggle undone.' : 'Undone — ' + entry.cost + ' gold refunded.');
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
    const availability = this.buildAvailability(this.tool);
    if (!availability.ok) return invalid(availability.reason);
    if (this.tool === 'toggleGate') {
      const gate = this.structures.get(key(c, r));
      return gate?.type === 'gate' ? valid(gate.open ? 'Close gate' : 'Open gate') : invalid('Select a gate');
    }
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
      if (rr < 1 || rr >= rows - 1 || cc < 1 || cc >= this.shoreColumn(rr) - 1) return invalid('Inland ground only');
      if (fortCell(cc, rr)) return invalid('Fortress footprint');
      if (this.structures.has(key(cc, rr))) return invalid('Cell occupied');
    }
    if (this.coins < cost) return invalid('Need ' + cost + ' gold');
    return valid('Place ' + (this.tool === 'wall' ? WALL_SHAPES[this.piece].label.toLowerCase() : names[this.tool].toLowerCase()));
  }

  canPlace(c, r) {
    return !['repair', 'upgrade', 'toggleGate'].includes(this.tool) && this.placementResult(c, r).ok;
  }

  place(c, r) {
    if (this.phase !== 'build' || this.paused) return false;
    if (this.tool === 'repair') return this.repair(c, r);
    if (this.tool === 'upgrade') return this.upgrade(c, r);
    if (this.tool === 'toggleGate') return this.toggleGate(c, r);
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

  toggleGate(c, r) {
    if (this.phase !== 'build' || this.paused || this.tool !== 'toggleGate') return false;
    const result = this.placementResult(c, r);
    if (!result.ok) { this.say(result.reason + '.'); return false; }
    const k = key(c, r), gate = this.structures.get(k);
    this.history.push({ action: 'toggleGate', key: k, open: gate.open, cost: 0 });
    gate.open = !gate.open;
    this.say(gate.open ? 'Gate opened. Enemies can pass.' : 'Gate closed. Blocks enemy attacks.');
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
      this.fortHp = Math.min(FORT.hp, this.fortHp + 25 + (this.unlocks?.repairBonus ? 10 : 0));
      this.burst(FORT.x, FORT.y, palette.gold, 8);
      this.say('Fortress repaired.');
    } else {
      const k = key(c, r), s = this.structures.get(k);
      this.history.push({ action: 'repair', key: k, hp: s.hp, cost: result.cost });
      s.hp = Math.min(s.maxHp, s.hp + 32 + (this.unlocks?.repairBonus ? 10 : 0));
      this.burst(s.x, s.y, palette.gold, 6);
      this.say('Structure repaired.');
    }
    return true;
  }

  spawn(type, x, y, metadata = {}) {
    const stats = typeData[type];
    const scale = (1 + Math.min(1.5, (this.wave - 1) * .085)) * DIFFICULTIES[this.difficulty].hp;
    const e = {
      id: ++this.idSeq, type, x, y, maxHp: Math.round(stats.hp * scale), hp: Math.round(stats.hp * scale),
      cooldown: 1.5 + this.random() * 2.2, angle: Math.PI, bob: this.random() * Math.PI * 2,
      goalX: type === 'landing' || isInfantry({ type }) ? 0 : Math.max(stats.goalX + this.random() * 40, this.shoreColumn(Math.floor(y / CELL)) * CELL + 44),
      group: metadata.group ?? null, beachRow: metadata.beachRow ?? null,
      windup: 0, windupMax: 0, windupTarget: null, buffed: false, path: [], pathAt: 0,
    };
    if (type === 'boss' && this.campaignMission?.bossName) e.name = this.campaignMission.bossName;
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

  effectiveWeaponStats(structure) {
    const weapon = weaponStats[structure?.type];
    if (!weapon) return null;
    const cannon = structure.type === 'cannon', tower = structure.type === 'tower';
    return { ...weapon,
      range: weapon.range * (cannon ? this.unlocks?.cannonRange ?? 1 : tower ? this.unlocks?.towerRange ?? 1 : 1),
      reload: weapon.reload * (tower ? this.unlocks?.towerReload ?? 1 : 1),
      crew: tower ? this.unlocks?.towerCrew ?? 1 : 1,
    };
  }

  weaponCoverage(target) {
    if (!target) return { compatible: 0, inRange: 0 };
    let compatible = 0, inRange = 0;
    for (const s of this.structures.values()) {
      if (!isCannon(s) || s.hp <= 0) continue;
      compatible++;
      if (distance(s, target) <= this.effectiveWeaponStats(s).range) inRange++;
    }
    return { compatible, inRange };
  }

  mortarCandidates(target) {
    if (!target || target.hp <= 0 || isInfantry(target)) return [];
    return [...this.structures.values()].filter(s => s.type === 'mortar' && s.hp > 0 && distance(s, target) <= this.effectiveWeaponStats(s).range)
      .sort((a, b) => distance(a, target) - distance(b, target));
  }

  mortarStatus(target = this.lockedTarget()) {
    const total = [...this.structures.values()].filter(s => s.type === 'mortar' && s.hp > 0).length;
    const candidates = this.mortarCandidates(target);
    const ready = candidates.filter(s => s.cooldown <= 0).length;
    const reason = !total ? 'No mortars built' : !target || target.hp <= 0 ? 'Tap a ship to aim'
      : isInfantry(target) ? 'Mortars strike ships only' : !candidates.length ? 'Mortars out of range'
      : !ready ? 'Mortars reloading' : 'Tap ship again to fire one mortar';
    return { ready, total, inRange: candidates.length, reason };
  }

  fireSelectedMortar(target) {
    // Called only for a repeated explicit tap, never by the simulation clock.
    if (this.phase !== 'combat' || this.paused || target?.id !== this.target) return false;
    const s = this.mortarCandidates(target).find(s => s.cooldown <= 0);
    if (!s) return false;
    const weapon = this.effectiveWeaponStats(s);
    s.angle = Math.atan2(target.y - s.y, target.x - s.x);
    this.fire(s.x + Math.cos(s.angle) * 17, s.y + Math.sin(s.angle) * 17, target, weapon.damage, true, weapon.kind);
    s.cooldown = weapon.reload;
    return true;
  }

  selectTarget(x, y) {
    if (this.phase !== 'combat' || this.paused) return false;
    // Slightly forgiving touch hit areas, while blank water/land does not auto-aim.
    const nearest = this.enemies.filter(e => e.hp > 0 && distance(e, { x, y }) <= (isInfantry(e) ? 37 : e.type === 'boss' ? 83 : e.type === 'bombard' ? 56 : 49))
      .sort((a, b) => distance(a, { x, y }) - distance(b, { x, y }))[0];
    if (!nearest) {
      this.clearTarget('No target selected. Tap an enemy to aim.');
      return false;
    }
    const repeat = this.target === nearest.id;
    this.target = nearest.id;
    this.aimed = true;
    const name = nearest.name ?? typeData[nearest.type].label;
    const coverage = this.weaponCoverage(nearest);
    const mortar = this.mortarStatus(nearest);
    if (repeat && this.fireSelectedMortar(nearest)) this.say('Mortar launched at ' + name + '!', 2.1);
    else if (repeat && mortar.total) this.say(mortar.reason + '.', 2.1);
    else this.say(name + (coverage.compatible === 0
      ? ' selected — no cannons available.'
      : coverage.inRange === 0 ? ' selected — cannons out of range. Lock held.'
      : ' targeted.') + (!isInfantry(nearest) && mortar.total ? ' Tap again for a mortar.' : ''), 2.1);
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
    if (['lost', 'won'].includes(this.phase) || s.hp <= 0) return;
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
    if (['lost', 'won'].includes(this.phase)) return;
    const actual = Math.min(this.fortHp, damage);
    this.fortHp -= actual;
    this.reportDamage(actual, 'fort');
    this.burst(FORT.x, FORT.y, palette.red, 16);
    this.shake = .28;
    if (this.fortHp <= 0) {
      this.finishReport('lost');
      if (this.campaignMission) this.finishMission(false, 'The fortress has fallen.');
      else {
        this.phase = 'lost';
        this.paused = false;
        this.clearTarget();
        this.say('The fortress has fallen.', 1000);
      }
    }
  }

  kill(e) {
    if (e.defeated || e.landed || ['lost', 'won'].includes(this.phase)) return false;
    e.hp = 0;
    e.defeated = true;
    const stats = typeData[e.type];
    this.score += stats.reward * 10;
    this.coins += stats.reward;
    if (this.battle) {
      this.battle[isInfantry(e) ? 'infantryDefeated' : 'shipsSunk']++;
      this.battle.goldEarned += stats.reward;
      if (e.type === 'boss') this.battle.bossSunk++;
    }
    this.burst(e.x, e.y, isInfantry(e) ? palette.red : palette.gold, 25);
    this.burst(e.x, e.y, palette.ink, 9);
    if (this.target === e.id) this.clearTarget((e.name ?? typeData[e.type].label) + ' destroyed! Tap another enemy.');
    return true;
  }

  damageEnemy(e, damage, kind = 'direct') {
    if (['lost', 'won'].includes(this.phase) || e.hp <= 0) return false;
    // Shield guards absorb part of arrows and cannon hits; mortars and traps bypass armor.
    if (e.type === 'shield' && kind === 'arrow') damage = Math.max(1, Math.round(damage * .55));
    else if (e.type === 'shield' && kind === 'shell') damage = Math.max(1, Math.round(damage * .8));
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
    const speed = kind === 'bolt' ? 385 : kind === 'arrow' ? 330 : kind === 'bombard' ? 185 : kind === 'mortar' ? 350 : friendly ? 460 : 220;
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
      const walls = structures.filter(s => isBarrier(s) && isBlocking(s));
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
    const y = clamp(targetY, 25, HEIGHT - 25);
    const shoreAt = y => this.shoreColumn(clamp(Math.floor(y / CELL), 0, rows - 1)) * CELL;
    const shoreX = shoreAt(y);
    const baseX = clamp(landX, shoreX - 55, shoreX - 40);
    const isClear = (x, y) => {
      if (y < 25 || y > HEIGHT - 25 || x < 24 || x > shoreAt(y) - 3) return false;
      if (fortCell(Math.floor(x / CELL), Math.floor(y / CELL))) return false;
      return !this.closestStructure({ x, y }, s => isBlocking(s) && distance(s, { x, y }) < 21);
    };
    if (isClear(baseX, y)) return { x: baseX, y };
    // Prefer the seaward beach strip before flanking. Legal defenses stop 45px inland
    // from the shore centerline, so this strip is normally clear even behind a full wall line.
    for (const dy of [0, -8, 8, -16, 16, -24, 24]) {
      const cy = clamp(y + dy, 25, HEIGHT - 25);
      for (const setback of [18, 12, 6]) {
        const cx = shoreAt(cy) - setback;
        if (isClear(cx, cy)) return { x: cx, y: cy };
      }
    }
    // Defensive fallback for injected test/scenario structures: land seaward, never teleport through walls.
    return { x: shoreX - 4, y };
  }

  /** Weighted grid routes favor openings, but breaching a short weak defense can be faster. */
  infantryPath(e) {
    const sr = clamp(Math.floor(e.y / CELL), 1, rows - 2);
    const sc = clamp(Math.floor(e.x / CELL), 1, this.shoreColumn(sr) - 1);
    const gc = Math.floor(FORT.x / CELL), gr = Math.floor(FORT.y / CELL);
    const start = key(sc, sr), goal = key(gc, gr);
    const open = [{ c: sc, r: sr, g: 0, f: Math.abs(sc - gc) + Math.abs(sr - gr) }];
    const costs = new Map([[start, 0]]), parents = new Map();
    let reached = false;
    while (open.length) {
      let bestIndex = 0;
      for (let i = 1; i < open.length; i++) if (open[i].f < open[bestIndex].f) bestIndex = i;
      const cur = open.splice(bestIndex, 1)[0], current = key(cur.c, cur.r);
      if (cur.g !== costs.get(current)) continue;
      if (current === goal) { reached = true; break; }
      // Westward progress is preferred on equal-length routes; turn to use a gate or breach.
      for (const [dc, dr] of [[-1, 0], [0, cur.r > gr ? -1 : 1], [0, cur.r > gr ? 1 : -1], [1, 0]]) {
        const c = cur.c + dc, r = cur.r + dr;
        if (r < 1 || r >= rows - 1 || c < 1 || c >= this.shoreColumn(r)) continue;
        const k = key(c, r), obstacle = this.structures.get(k);
        let traversal = 1;
        if (obstacle && isBlocking(obstacle)) {
          traversal += obstacle.type === 'fortified' || obstacle.type === 'gate' ? 7 : 3;
          if (e.type === 'sapper' && obstacle.type === 'wall') traversal = 2;
        }
        const g = cur.g + traversal;
        if (g >= (costs.get(k) ?? Infinity)) continue;
        costs.set(k, g); parents.set(k, current);
        open.push({ c, r, g, f: g + Math.abs(c - gc) + Math.abs(r - gr) });
      }
    }
    if (!reached) return [FORT];
    const route = [];
    for (let k = goal; k !== start; k = parents.get(k)) {
      if (!k) return [FORT];
      const [c, r] = k.split(',').map(Number);
      route.push(center(c, r));
    }
    route.reverse();
    return route.length ? route : [FORT];
  }

  pulse(type, point, radius, life = .55) {
    if (this.effects.length >= 60) this.effects.shift();
    this.effects.push({ type, x: point.x, y: point.y, radius, life, maxLife: life });
  }

  beginWindup(e, target, duration) {
    e.windup = duration;
    e.windupMax = duration;
    e.windupTarget = { x: target.x, y: target.y };
    e.angle = Math.atan2(target.y - e.y, target.x - e.x);
  }

  sapperStrike(e) {
    if (!e.windupTarget || e.hp <= 0 || this.phase === 'lost') return;
    const target = e.windupTarget, radius = 52, damage = this.enemyDamage('sapper', e.buffed);
    this.pulse('sapper', target, radius);
    this.burst(target.x, target.y, '#e6bb8a', 23);
    for (const s of [...this.structures.values()]) {
      if (this.phase === 'lost') return;
      if (!isBlocking(s) || distance(s, target) > radius) continue;
      // Abstract siege strike; reinforced walls and closed gates have a distinct resistance.
      const factor = s.type === 'fortified' || s.type === 'gate' ? .4 : s.type === 'wall' ? 1 : .55;
      this.damageStructure(s, Math.max(1, Math.round(damage * factor)));
    }
    if (distance(FORT, target) <= 45) this.damageFort(Math.max(1, Math.round(damage * .6)));
    if (this.phase !== 'lost') this.say('Sapper strike! Fortified walls resist it.', 2.2);
  }

  updateInfantry(e, stats, dt) {
    const trapTriggered = this.triggerTrap(e);
    if (e.hp <= 0 || this.phase === 'lost') return;
    const damage = this.enemyDamage(e.type, e.buffed);
    if (e.type === 'sapper' && e.windup > 0) {
      e.windup = Math.max(0, e.windup - dt);
      if (e.windup <= .00001) {
        this.sapperStrike(e);
        e.windupTarget = null; e.windup = 0; e.cooldown = stats.fireRate;
      }
      return;
    }
    if (e.type === 'archer' || e.type === 'crossbow') {
      const structure = this.closestStructure(e, s => isBlocking(s) && distance(e, s) <= stats.range);
      const target = structure || (distance(e, FORT) < stats.range + 24 ? FORT : null);
      if (target) {
        e.angle = Math.atan2(target.y - e.y, target.x - e.x);
        if (e.cooldown <= 0) {
          this.fire(e.x, e.y, target, damage, false, e.type === 'crossbow' ? 'bolt' : 'arrow');
          e.cooldown = stats.fireRate;
        }
        return;
      }
    }
    if (e.type === 'sapper' && e.cooldown <= 0) {
      const barrier = this.closestStructure(e, s => isBarrier(s) && isBlocking(s) && distance(e, s) <= stats.range);
      const target = barrier || (distance(e, FORT) < 47 ? FORT : null);
      if (target) { this.beginWindup(e, target, 1.35); this.say('Sapper preparing a siege strike!', 2); return; }
    }
    if (distance(e, FORT) < 47 && e.type !== 'sapper') {
      if (e.cooldown <= 0) { this.damageFort(damage); e.cooldown = stats.fireRate; }
      return;
    }
    if (e.type === 'sapper' && distance(e, FORT) < 47) return;
    if (this.combatElapsed >= e.pathAt || !e.path.length) {
      e.path = this.infantryPath(e);
      e.pathAt = this.combatElapsed + .8;
    }
    while (e.path.length > 1 && distance(e, e.path[0]) <= 3) e.path.shift();
    const waypoint = e.path[0] || FORT;
    const a = Math.atan2(waypoint.y - e.y, waypoint.x - e.x);
    e.angle = a;
    const stride = Math.min(distance(e, waypoint), stats.speed * dt * (e.buffed ? 1.18 : 1));
    const nx = e.x + Math.cos(a) * stride, ny = e.y + Math.sin(a) * stride;
    const obstruction = this.closestStructure({ x: nx, y: ny }, s => isBlocking(s) && distance(s, { x: nx, y: ny }) < 21);
    if (obstruction) {
      e.angle = Math.atan2(obstruction.y - e.y, obstruction.x - e.x);
      if (e.cooldown <= 0) {
        if (e.type === 'sapper') {
          this.beginWindup(e, obstruction, 1.35);
          this.say('Sapper preparing a siege strike!', 2);
        } else { this.damageStructure(obstruction, damage); e.cooldown = stats.fireRate; }
      }
    } else {
      e.x = nx; e.y = ny;
      if (distance(e, waypoint) <= 3) e.path.shift();
    }
    if (!trapTriggered && this.phase !== 'lost') this.triggerTrap(e);
  }

  updateBoss(e, stats, dt) {
    if (e.windup > 0) {
      e.windup = Math.max(0, e.windup - dt);
      if (e.windup <= .00001) {
        const primary = e.windupTarget;
        const secondary = this.closestStructure(e, s => Boolean(weaponStats[s.type])) || FORT;
        if (primary) {
          this.pulse('boss', e, 52);
          this.fire(e.x - 30, e.y - 8, primary, this.enemyDamage('boss'), false, 'bombard');
          this.fire(e.x - 30, e.y + 8, secondary, this.enemyDamage('boss'), false, 'shell');
          this.say((e.name ?? 'Dreadwake') + ' broadside! Target the flagship.', 2.5);
        }
        e.windupTarget = null; e.windup = 0; e.cooldown = stats.fireRate;
      }
      return;
    }
    if (e.x > e.goalX) e.x = Math.max(e.goalX, e.x - stats.speed * dt);
    if (e.cooldown <= 0 && distance(e, FORT) <= stats.range) {
      this.beginWindup(e, FORT, 1.6);
      this.say((e.name ?? 'Dreadwake') + ' preparing a broadside!', 2.2);
    }
  }

  updateEnemies(dt) {
    const commanders = this.enemies.filter(e => e.hp > 0 && e.type === 'commander');
    for (const e of [...this.enemies]) {
      if (this.phase === 'lost') break;
      if (e.hp <= 0) continue;
      const stats = typeData[e.type];
      e.cooldown = Math.max(0, e.cooldown - dt);
      e.bob += dt * 3;
      if (isInfantry(e)) {
        e.buffed = e.type !== 'commander' && commanders.some(c => c.hp > 0 && distance(c, e) <= 105);
        this.updateInfantry(e, stats, dt);
        continue;
      }
      if (e.type === 'boss') { this.updateBoss(e, stats, dt); continue; }
      if (e.type === 'landing') {
        e.goalX = this.shoreColumn(clamp(Math.floor(e.y / CELL), 0, rows - 1)) * CELL + 10;
      }
      if (e.x > e.goalX) e.x = Math.max(e.goalX, e.x - stats.speed * dt);
      if (e.type === 'landing' && e.x <= e.goalX + 1) {
        e.landed = true; e.hp = 0;
        if (this.battle) this.battle.landings++;
        const landX = e.x - 60, squad = squadForWave(this.wave);
        for (const [i, role] of squad.entries()) {
          const y = clamp(e.y + (i - (squad.length - 1) / 2) * 17, 25, HEIGHT - 25);
          const pos = this.landingSpawnPoint(landX, y);
          this.spawn(role, pos.x, pos.y, { group: e.group, beachRow: e.beachRow });
        }
        if (this.target === e.id) this.clearTarget('Transport beached! Tap landed troops to aim.');
        else this.say('Landing craft beached! An enemy squad is advancing.', 3);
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
        if (e && distance(p, e) < (isInfantry(e) ? 12 : e.type === 'boss' ? 42 : 21)) {
          this.damageEnemy(e, p.damage, p.kind);
          p.life = 0;
          if (p.kind === 'mortar') {
            for (const other of this.enemies) {
              if (other !== e && other.hp > 0 && !isInfantry(other) && distance(e, other) <= 58) this.damageEnemy(other, Math.ceil(p.damage * .45), 'mortar');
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
    if (this.battle) {
      this.battle.goldEarned += bonus;
      this.battle.bossRetreated = this.enemies.filter(e => e.type === 'boss' && e.hp > 0).length;
    }
    this.finishReport('cleared');
    this.enemies.length = 0;
    this.spawnQueue.length = 0;
    if (this.campaignMission && this.missionProgress.wavesCleared >= this.campaignMission.waveCount) {
      const success = !this.campaignMission.boss || this.missionProgress.bossSunk > 0;
      this.finishMission(success, success ? 'Mission won! Your fortress held.' : 'Mission failed: the flagship escaped.');
      return;
    }
    this.wave++;
    this.startBuild();
    this.say('Wave repelled! +' + bonus + ' gold. Prepare for wave ' + this.wave + '.', 5);
  }

  update(dt) {
    if (this.paused || !['build', 'combat'].includes(this.phase)) return;
    // Consume all time in small slices, safe for direct deterministic test calls.
    let remaining = Math.min(Math.max(dt, 0), 60);
    while (remaining > .00001 && !this.paused && ['build', 'combat'].includes(this.phase)) {
      const step = Math.min(.035, remaining);
      remaining -= step;
      this.step(step);
    }
  }

  updateWeapons(dt, target = this.chooseTarget()) {
    if (this.phase !== 'combat' || this.paused) return;
    // Crew members cool independently. Count arrows already airborne to spread volleys
    // across available ground targets without modifying the player's manual lock.
    const infantry = this.enemies.filter(e => e.hp > 0 && isInfantry(e));
    const arrowCounts = new Map();
    for (const p of this.projectiles) if (p.friendly && p.kind === 'arrow' && p.life > 0) {
      arrowCounts.set(p.targetId, (arrowCounts.get(p.targetId) || 0) + 1);
    }
    for (const s of this.structures.values()) {
      const weapon = this.effectiveWeaponStats(s);
      if (!weapon || s.hp <= 0) continue;
      s.cooldown = Math.max(0, s.cooldown - dt);
      if (s.type === 'tower') {
        const candidates = infantry.filter(e => distance(s, e) <= weapon.range);
        if (!s.crewCooldowns || s.crewCooldowns.length !== weapon.crew) s.crewCooldowns = Array(weapon.crew).fill(0);
        for (let i = 0; i < weapon.crew; i++) {
          s.crewCooldowns[i] = Math.max(0, s.crewCooldowns[i] - dt);
          if (s.crewCooldowns[i] > 0 || !candidates.length) continue;
          const enemy = candidates.slice().sort((a, b) => (arrowCounts.get(a.id) || 0) - (arrowCounts.get(b.id) || 0)
            || distance(s, a) - distance(s, b) || a.id - b.id)[0];
          s.angle = Math.atan2(enemy.y - s.y, enemy.x - s.x);
          const offset = (i - (weapon.crew - 1) / 2) * 6;
          this.fire(s.x + Math.cos(s.angle) * 12 - Math.sin(s.angle) * offset,
            s.y + Math.sin(s.angle) * 12 + Math.cos(s.angle) * offset, enemy, weapon.damage, true, 'arrow');
          arrowCounts.set(enemy.id, (arrowCounts.get(enemy.id) || 0) + 1);
          s.crewCooldowns[i] = weapon.reload;
        }
        s.cooldown = Math.min(...s.crewCooldowns);
      } else if (isCannon(s) && target) {
        s.angle = Math.atan2(target.y - s.y, target.x - s.x);
        if (s.cooldown <= 0 && distance(s, target) <= weapon.range) {
          this.fire(s.x + Math.cos(s.angle) * 17, s.y + Math.sin(s.angle) * 17, target, weapon.damage, true, weapon.kind);
          s.cooldown = weapon.reload;
        }
      }
      // Mortars only cool here; they never launch without an explicit repeat tap.
    }
  }

  step(dt) {
    this.time = Math.max(0, this.time - dt);
    this.messageTime = Math.max(0, this.messageTime - dt);
    this.shake = Math.max(0, this.shake - dt);
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 32 * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0);
    for (const effect of this.effects) effect.life -= dt;
    this.effects = this.effects.filter(effect => effect.life > 0);
    if (this.phase === 'build') {
      if (this.time <= .00001) this.startCombat();
      return;
    }
    if (this.phase !== 'combat') return;
    this.combatElapsed += dt;
    while (this.spawnQueue.length && this.spawnQueue[0].at <= this.combatElapsed) {
      const spawn = this.spawnQueue.shift();
      this.spawn(spawn.type, WIDTH - 8, spawn.y, spawn);
      if (spawn.type === 'boss') this.say((this.campaignMission?.bossName ?? 'Dreadwake') + ' flagship sighted! Prepare for the broadside.', 4);
      else if (spawn.type === 'landing') this.say('Landing craft incoming! Intercept it before beaching.', 2.7);
    }
    this.updateEnemies(dt);
    if (this.phase === 'lost') return;
    const target = this.chooseTarget();
    this.updateWeapons(dt, target);
    this.updateShots(dt);
    if (this.phase === 'lost') return;
    if (this.time <= .00001 || (!this.spawnQueue.length && !this.enemies.length)) this.completeWave();
  }
}
