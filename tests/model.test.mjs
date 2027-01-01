import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSIC_MAP_IDS, MISSIONS, BASE_UNLOCKS } from '../src/campaign.js';
import { SiegeGame, COST, PHASE_TIME, FORT, fleetForWave, ENEMY_TYPES, WALL_PIECES, WALL_SHAPES, wallOffsets, DIFFICULTIES, MAPS, shoreColumn, attackGroups, squadForWave, CELL } from '../src/model.js';

const create = () => new SiegeGame({ random: () => .35 });

test('intro is not timed; intentional start, pause, resume and countdown advance', () => {
  const game = create();
  game.update(60);
  assert.equal(game.phase, 'intro');
  assert.equal(game.time, PHASE_TIME.build);
  assert.equal(game.advance(), true);
  assert.equal(game.phase, 'build');
  game.togglePause();
  assert.equal(game.advance(), false);
  assert.equal(game.startCombat(), false);
  game.update(15);
  assert.equal(game.time, PHASE_TIME.build);
  game.togglePause();
  game.update(PHASE_TIME.build + .04);
  assert.equal(game.phase, 'combat');
});

test('wall pairs rotate, cost gold and cannot overlap or be placed in water', () => {
  const game = create();
  game.advance();
  const count = game.structures.size;
  assert.equal(game.place(10, 6), true);
  assert.equal(game.coins, 180 - COST.wall);
  assert.equal(game.structures.size, count + 2);
  assert.ok(game.structures.has('10,6'));
  assert.ok(game.structures.has('11,6'));
  assert.equal(game.place(10, 6), false);
  assert.equal(game.place(20, 6), false);
  assert.equal(game.place(5, 8), false);
  assert.equal(game.coins, 180 - COST.wall);
  assert.equal(game.rotate(), true);
  assert.equal(game.place(11, 8), true);
  assert.ok(game.structures.has('11,8'));
  assert.ok(game.structures.has('11,9'));
});

test('cannons and repairs validate gold and damage; destroyed defenses disappear', () => {
  const game = create();
  game.advance();
  game.setTool('cannon');
  assert.equal(game.place(12, 4), true);
  assert.equal(game.coins, 180 - COST.cannon);
  const cannon = game.structures.get('12,4');
  game.damageStructure(cannon, 30);
  game.setTool('repair');
  assert.equal(game.repair(12, 4), true);
  assert.equal(cannon.hp, cannon.maxHp);
  assert.equal(game.coins, 180 - COST.cannon - COST.repair);
  assert.equal(game.repair(12, 4), false);
  game.damageFort(40);
  assert.equal(game.repair(5, 8), true);
  assert.equal(game.fortHp, FORT.hp - 40 + 25);
  game.damageStructure(cannon, cannon.hp);
  assert.equal(game.structures.has('12,4'), false);
  game.coins = 0;
  game.setTool('cannon');
  assert.equal(game.place(12, 4), false);
});

test('targeted cannons sink ships and grant gold, combat progresses into another build phase', () => {
  const game = create();
  game.advance();
  game.advance();
  game.update(.5);
  const enemy = game.enemies[0];
  assert.ok(enemy);
  assert.equal(game.selectTarget(enemy.x, enemy.y), true);
  assert.equal(game.target, enemy.id);
  assert.equal(game.place(10, 6), false);
  let nextTap = 1;
  for (let t = 0; t < 49 && game.phase === 'combat'; t += .1) {
    if (t >= nextTap) {
      nextTap = t + 1;
      if (!game.lockedTarget() && game.enemies.length) {
        const next = game.enemies[0];
        game.selectTarget(next.x, next.y);
      }
    }
    game.update(.1);
  }
  assert.equal(game.phase, 'build');
  assert.equal(game.wave, 2);
  assert.ok(game.score > 100);
  assert.ok(game.coins > 180);
  assert.ok(game.fortHp > 0);
});

test('landing craft land and spawn troops; troops damage nearby obstacles', () => {
  const game = create();
  game.advance();
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const boat = game.spawn('landing', 480, 270);
  game.update(.5);
  assert.ok(boat.landed);
  assert.equal(game.enemies.filter(e => e.type === 'troop').length, 2);
  assert.equal(game.enemies.filter(e => e.type === 'archer').length, 1);
  const soldier = game.spawn('troop', 285, 225);
  const wall = game.structures.get('9,7');
  soldier.cooldown = 0;
  game.update(.035);
  assert.ok(wall.hp < wall.maxHp);
});

test('fortress destruction ends run and intentional retry resets it', () => {
  const game = create();
  game.advance();
  game.advance();
  game.damageFort(100);
  assert.equal(game.phase, 'lost');
  assert.equal(game.fortHp, 0);
  game.update(60);
  assert.equal(game.phase, 'lost');
  assert.equal(game.advance(), true);
  assert.equal(game.phase, 'build');
  assert.equal(game.fortHp, 100);
  assert.equal(game.coins, 180);
});

test('wall piece choices rotate, reject atomically, and undo refunds exact costs', () => {
  const game = create();
  game.advance();
  assert.equal(game.piece, 'pair');
  assert.equal(game.canUndo(), false);
  assert.equal(game.cyclePiece(), true);
  assert.equal(game.piece, 'corner');
  assert.equal(game.buildCost(), COST.wallCorner);
  assert.equal(game.rotate(), true);
  assert.deepEqual(game.placementCells(10, 6), [[10, 6], [11, 6], [11, 7]]);
  assert.equal(game.place(10, 6), true);
  assert.equal(game.coins, 180 - COST.wallCorner);
  assert.equal(game.canUndo(), true);
  // Rotate so only one corner overlaps an existing wall; nothing may be built.
  assert.equal(game.rotate(), true);
  const count = game.structures.size, coins = game.coins;
  assert.equal(game.placementResult(11, 6).reason, 'Cell occupied');
  assert.equal(game.place(11, 6), false);
  assert.equal(game.structures.size, count);
  assert.equal(game.coins, coins);
  assert.equal(game.undo(), true);
  assert.equal(game.structures.has('10,6'), false);
  assert.equal(game.structures.has('11,6'), false);
  assert.equal(game.structures.has('11,7'), false);
  assert.equal(game.coins, 180);
  assert.equal(game.undo(), false);
  assert.equal(game.cyclePiece(), true);
  assert.equal(game.piece, 'single');
  assert.equal(game.rotate(), false);
  assert.equal(game.place(10, 6), true);
  assert.equal(game.coins, 180 - COST.wallSingle);
  game.togglePause();
  assert.equal(game.undo(), false);
  game.togglePause();
  game.advance();
  assert.equal(game.undo(), false);
  assert.equal(game.cyclePiece(), false);
});

test('undo reverts structure and fortress repairs in LIFO order without refunding rejected moves', () => {
  const game = create();
  game.advance();
  const s = game.structures.get('9,6');
  game.damageStructure(s, 21);
  game.damageFort(30);
  const hp = s.hp;
  game.setTool('repair');
  assert.equal(game.repair(9, 6), true);
  assert.equal(game.repair(5, 8), true);
  assert.equal(game.repair(9, 6), false); // already full
  assert.equal(s.hp, s.maxHp);
  assert.equal(game.fortHp, 95);
  assert.equal(game.coins, 180 - COST.repair - COST.fortRepair);
  assert.equal(game.undo(), true);
  assert.equal(game.fortHp, 70);
  assert.equal(game.coins, 180 - COST.repair);
  assert.equal(game.undo(), true);
  assert.equal(s.hp, hp);
  assert.equal(game.coins, 180);
  assert.equal(game.undo(), false);
  game.advance();
  assert.equal(game.repair(9, 6), false);
});

test('fleet variety unlocks progressively while wave 1 remains scout-only', () => {
  assert.deepEqual(new Set(fleetForWave(1)), new Set(['scout']));
  assert.deepEqual(new Set(fleetForWave(2)), new Set(['scout', 'landing']));
  assert.deepEqual(new Set(fleetForWave(3)), new Set(['scout', 'landing', 'frigate']));
  assert.deepEqual(new Set(fleetForWave(4)), new Set(['scout', 'landing', 'frigate', 'bombard']));
  assert.ok(fleetForWave(4).length > fleetForWave(3).length);
  assert.equal(fleetForWave(80).length, 17);
  assert.ok(ENEMY_TYPES.scout.speed > ENEMY_TYPES.frigate.speed);
  assert.ok(ENEMY_TYPES.frigate.damage > ENEMY_TYPES.scout.damage);
  assert.ok(ENEMY_TYPES.bombard.range > ENEMY_TYPES.frigate.range);
  const game = create();
  game.wave = 2;
  game.advance();
  game.advance();
  const index = game.spawnQueue.findIndex(s => s.type === 'landing');
  assert.ok(index > 0);
  assert.ok(game.spawnQueue[index].at - game.spawnQueue[index - 1].at <= .25);
});

test('enemy archers fire from range, while frigates and bombard vessels choose different targets', () => {
  const game = create();
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const archer = game.spawn('archer', 385, 225);
  archer.cooldown = 0;
  game.update(.035);
  assert.equal(archer.x, 385);
  const arrow = game.projectiles.find(p => p.kind === 'arrow' && !p.friendly);
  assert.ok(arrow, 'enemy ranged attack emitted an arrow');
  const wall = game.structures.get('9,7');
  const hp = wall.hp;
  game.update(.7);
  assert.ok(wall.hp < hp);

  const frigate = game.spawn('frigate', 660, 170);
  const bombard = game.spawn('bombard', 750, 225);
  assert.equal(game.navalTarget(frigate).type, 'cannon');
  assert.equal(game.navalTarget(bombard).type, 'wall');
  bombard.cooldown = 0;
  game.update(.035);
  assert.ok(game.projectiles.some(p => p.kind === 'bombard'));
  const undamaged = [...game.structures.values()].filter(s => s.hp === s.maxHp).length;
  game.update(4);
  assert.ok([...game.structures.values()].filter(s => s.hp === s.maxHp).length <= undamaged - 2, 'bombard splash damages multiple defenses');
});

test('archer towers automatically attack nearby infantry only, independently of cannon lock', () => {
  const game = create();
  game.advance(); game.setTool('tower');
  assert.equal(game.place(10, 8), true);
  assert.equal(game.coins, 180 - COST.tower);
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const scout = game.spawn('scout', 430, 255);
  game.update(.1);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  game.selectTarget(scout.x, scout.y);
  game.update(.1);
  assert.equal(game.projectiles.filter(p => p.friendly && p.kind === 'arrow').length, 0);
  const archer = game.spawn('archer', 420, 300);
  const hp = archer.hp;
  game.update(.1);
  assert.ok(game.projectiles.some(p => p.friendly && p.kind === 'arrow' && p.targetId === archer.id));
  assert.equal(game.target, scout.id);
  game.update(.5);
  assert.ok(archer.hp < hp, 'tower arrow hits without selecting infantry');
  assert.ok(game.projectiles.every(p => p.kind !== 'arrow' || !p.friendly || p.targetId !== scout.id));
});

test('escorted transports create credible landed invasions; focused fire can prevent them', () => {
  function simulate(focusLanding) {
    let n = 3;
    const random = () => { n = (Math.imul(1664525, n) + 1013904223) >>> 0; return n / 4294967296; };
    const game = new SiegeGame({ random });
    let landed = 0;
    const spawn = game.spawn.bind(game);
    game.spawn = (type, ...args) => { if (type === 'troop') landed++; return spawn(type, ...args); };
    game.advance();
    for (let wave = 1; wave <= 5 && game.phase === 'build'; wave++) {
      game.setTool('cannon');
      add: for (let c = 10; c >= 3; c--) for (let r = 2; r < 16; r++) {
        if (game.canPlace(c, r)) { game.place(c, r); break add; }
      }
      if (wave >= 2) {
        game.setTool('tower');
        add: for (let c = 11; c >= 4; c--) for (let r = 4; r < 14; r++) {
          if (game.canPlace(c, r)) { game.place(c, r); break add; }
        }
      }
      game.advance();
      let nextTap = 0;
      for (let t = 0; t < 50 && game.phase === 'combat'; t += .1) {
        if (t >= nextTap) {
          nextTap = t + .8;
          const transport = focusLanding && game.enemies.find(e => e.type === 'landing');
          const target = transport || (!game.lockedTarget() ? game.enemies.filter(e => e.hp > 0).sort((a, b) => a.x - b.x)[0] : null);
          if (target && game.target !== target.id) game.selectTarget(target.x, target.y);
        }
        game.update(.1);
      }
    }
    return { landed, wave: game.wave, fortHp: game.fortHp };
  }
  const passive = simulate(false);
  const focused = simulate(true);
  assert.equal(passive.wave, 6);
  assert.equal(focused.wave, 6);
  assert.ok(passive.landed > 0);
  assert.equal(focused.landed, 0);
  assert.ok(focused.fortHp > 0);
});

test('manual targeting never acquires or switches automatically; empty taps clear', () => {
  const game = create();
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const a = game.spawn('scout', 530, 140);
  const b = game.spawn('scout', 620, 340);
  a.hp = 10;
  game.update(.2);
  assert.equal(game.chooseTarget(), null);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  assert.equal(game.selectTarget(30, 30), false);
  game.update(.1);
  assert.equal(game.target, null);
  assert.equal(game.selectTarget(a.x, a.y), true);
  game.update(.1);
  assert.ok(game.projectiles.some(p => p.friendly && p.targetId === a.id));
  game.update(1.8);
  assert.equal(a.hp, 0);
  assert.equal(game.target, null);
  assert.equal(game.aimed, false);
  game.update(2);
  assert.equal(b.hp, b.maxHp);
  assert.ok(game.projectiles.every(p => !p.friendly || p.targetId === a.id));
  assert.equal(game.selectTarget(b.x, b.y), true);
  game.update(.1);
  assert.ok(game.projectiles.some(p => p.friendly && p.targetId === b.id));
  assert.equal(game.selectTarget(20, 20), false);
  assert.equal(game.target, null);
});

test('out-of-range lock persists into range, and switching does not retarget in-flight shots', () => {
  const game = create();
  game.structures.clear();
  game.addStructure('cannon', 1, 1);
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const a = game.spawn('scout', 950, 465);
  assert.equal(game.selectTarget(a.x, a.y), true);
  assert.equal(game.weaponCoverage(a).inRange, 0);
  game.update(.2);
  assert.equal(game.target, a.id);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  a.x = 450;
  game.update(.1);
  const shell = game.projectiles.find(p => p.friendly);
  assert.ok(shell);
  assert.equal(shell.targetId, a.id);
  const b = game.spawn('scout', 680, 100);
  game.selectTarget(b.x, b.y);
  assert.equal(game.target, b.id);
  game.update(.1);
  assert.equal(shell.targetId, a.id);
  assert.equal(game.target, b.id);
});

test('selected landing craft clears target when it beaches, without acquiring landed troops', () => {
  const game = create();
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const boat = game.spawn('landing', 461, 270);
  game.selectTarget(boat.x, boat.y);
  game.update(.2);
  assert.equal(boat.landed, true);
  assert.equal(game.target, null);
  assert.equal(game.enemies.filter(e => ENEMY_TYPES[e.type].role === 'infantry').length, 3);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  game.completeWave();
  assert.equal(game.target, null);
  assert.equal(game.phase, 'build');
});

test('all eight wall footprints have integer normalized orientations and exact atomic cost/undo', () => {
  const game = create();
  game.advance();
  const expected = [
    ['pair', 2, 2], ['corner', 3, 4], ['single', 1, 1],
    ['straight3', 3, 2], ['square', 4, 1], ['junction', 4, 4],
    ['stagger', 4, 2], ['cross', 5, 1],
  ];
  assert.deepEqual(WALL_PIECES, expected.map(x => x[0]));
  const initialCount = game.structures.size;
  for (const [piece, count, rotations] of expected) {
    assert.equal(game.piece, piece);
    assert.equal(WALL_SHAPES[piece].rotations, rotations);
    assert.equal(game.buildCost(), count * 10);
    const uniqueOrientations = new Set();
    for (let i = 0; i < rotations; i++) {
      const offsets = wallOffsets(piece, i);
      uniqueOrientations.add(JSON.stringify(offsets));
      assert.equal(offsets.length, count);
      assert.equal(Math.min(...offsets.map(([x]) => x)), 0);
      assert.equal(Math.min(...offsets.map(([, y]) => y)), 0);
      assert.ok(offsets.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0));
      const expectedCells = offsets.map(([x, y]) => [x + 1, y + 1]);
      assert.deepEqual(game.placementResult(1, 1).cells, expectedCells);
      assert.equal(game.place(1, 1), true);
      assert.equal(game.coins, 180 - count * 10);
      assert.equal(game.structures.size, initialCount + count);
      assert.ok(expectedCells.every(([x, y]) => game.structures.has(x + ',' + y)));
      assert.equal(game.place(1, 1), false);
      assert.equal(game.place(0, 0), false);
      assert.equal(game.structures.size, initialCount + count);
      assert.equal(game.undo(), true);
      assert.equal(game.structures.size, initialCount);
      assert.equal(game.coins, 180);
      assert.equal(game.rotate(), rotations > 1);
    }
    assert.equal(uniqueOrientations.size, rotations);
    assert.equal(game.turn, 0);
    assert.equal(game.cyclePiece(), true);
  }
  assert.equal(game.piece, 'pair');
  assert.equal(game.setPiece('unknown'), false);
});

test('fortified walls preserve damage and undo exact original wall state', () => {
  const game = create();
  game.advance();
  const wall = game.structures.get('9,6');
  game.damageStructure(wall, 13);
  game.setTool('upgrade');
  assert.equal(game.canPlace(9, 6), false);
  assert.equal(game.placementResult(9, 6).ok, true);
  assert.equal(game.place(9, 6), true);
  assert.equal(game.coins, 180 - COST.upgrade);
  assert.equal(wall.type, 'fortified');
  assert.equal(wall.maxHp, 80);
  assert.equal(wall.hp, 67);
  assert.equal(game.place(9, 6), false);
  assert.equal(game.place(7, 5), false);
  assert.equal(game.undo(), true);
  assert.equal(wall.type, 'wall');
  assert.equal(wall.maxHp, 46);
  assert.equal(wall.hp, 33);
  assert.equal(game.coins, 180);
});

test('closed gate is a sturdy single-cell enemy obstacle and supports exact construction undo', () => {
  const game = create();
  game.advance();
  game.setTool('gate');
  assert.equal(game.place(10, 8), true);
  assert.equal(game.structures.get('10,8').maxHp, 85);
  assert.equal(game.coins, 180 - COST.gate);
  assert.equal(game.undo(), true);
  assert.equal(game.structures.has('10,8'), false);
  assert.equal(game.coins, 180);
  assert.equal(game.place(10, 8), true);
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const raider = game.spawn('troop', 334, 255);
  raider.cooldown = 0;
  game.update(.035);
  assert.equal(raider.x, 334, 'closed gate blocks enemy movement');
  assert.equal(game.structures.get('10,8').hp, 80);
});

test('manual repeat-tap mortar strikes nearby ships only, never auto-fires or retargets', () => {
  const game = create();
  game.structures.clear();
  game.advance();
  game.setTool('mortar');
  assert.equal(game.place(10, 8), true);
  assert.equal(game.coins, 180 - COST.mortar);
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const target = game.spawn('scout', 520, 240);
  const nearby = game.spawn('scout', 545, 265);
  const distant = game.spawn('scout', 550, 400);
  const infantry = game.spawn('troop', 530, 255);
  game.update(.1);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  game.selectTarget(target.x, target.y);
  game.update(.1);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  assert.equal(game.mortarStatus().ready, 1);
  game.selectTarget(target.x, target.y);
  assert.equal(game.projectiles.filter(p => p.friendly && p.kind === 'mortar').length, 1);
  assert.equal(game.mortarStatus().ready, 0);
  game.update(.7);
  assert.equal(target.hp, target.maxHp - 36);
  assert.equal(nearby.hp, nearby.maxHp - Math.ceil(36 * .45));
  assert.equal(distant.hp, distant.maxHp);
  assert.equal(infantry.hp, infantry.maxHp);
  game.update(3);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  assert.equal(game.mortarStatus().ready, 1);
  game.selectTarget(target.x, target.y);
  const shell = game.projectiles.find(p => p.friendly && p.kind === 'mortar');
  assert.ok(shell);
  game.damageEnemy(target, 1000);
  const nearbyHp = nearby.hp;
  game.update(1);
  assert.equal(nearby.hp, nearbyHp);
  assert.equal(game.target, null);
});

test('spike traps are single-use nonblocking infantry hazards, not automatic ranged targeting', () => {
  const game = create();
  game.advance(); game.setTool('trap');
  assert.equal(game.place(10, 8), true);
  assert.equal(game.coins, 180 - COST.trap);
  assert.equal(game.place(20, 8), false);
  game.undo(); assert.equal(game.coins, 180);
  game.place(10, 8);
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  game.spawn('scout', 315, 255);
  game.update(.035);
  assert.equal(game.structures.has('10,8'), true);
  const trap = game.structures.get('10,8');
  const enemyArcher = game.spawn('archer', 365, 255);
  game.fire(trap.x + 17, trap.y, FORT, 5, false, 'arrow');
  game.update(.047);
  assert.equal(game.structures.has('10,8'), true);
  const raider = game.spawn('troop', 315, 255);
  const gold = game.coins;
  game.update(.035);
  assert.equal(game.structures.has('10,8'), false);
  assert.equal(raider.hp, 0);
  assert.equal(game.coins, gold + ENEMY_TYPES.troop.reward);
  assert.equal(game.battle.infantryDefeated, 1);
  assert.equal(game.target, null);
  assert.ok(enemyArcher.hp > 0);
});

test('difficulty scales enemy stats and is an intro-only choice retained on restart', () => {
  for (const difficulty of ['easy', 'normal', 'hard']) {
    const game = create();
    assert.equal(game.setDifficulty(difficulty), true);
    assert.equal(game.difficulty, difficulty);
    game.advance();
    assert.equal(game.setDifficulty('normal'), false);
    game.advance();
    const scout = game.spawn('scout', 700, 270);
    assert.equal(scout.hp, Math.round(60 * DIFFICULTIES[difficulty].hp));
    assert.equal(game.enemyDamage('scout'), Math.max(1, Math.round(8 * DIFFICULTIES[difficulty].damage)));
    assert.equal(game.time, PHASE_TIME.combat);
    game.reset();
    assert.equal(game.difficulty, difficulty);
    assert.equal(game.phase, 'intro');
  }
});

test('wave scouting matches actual scheduled ships and battle reports account for actual damage and earnings', () => {
  const game = create();
  game.wave = 4;
  game.advance();
  const intel = game.waveIntel();
  game.advance();
  assert.equal(intel.total, game.spawnQueue.length);
  assert.deepEqual(intel.counts, game.spawnQueue.reduce((counts, s) => {
    counts[s.type] = (counts[s.type] || 0) + 1; return counts;
  }, {}));
  game.damageFort(11);
  const wall = game.structures.get('9,6');
  const wallHp = wall.hp;
  game.damageStructure(wall, 1000);
  const scout = game.spawn('scout', 600, 270);
  game.damageEnemy(scout, 1000);
  assert.equal(game.damageEnemy(scout, 1000), false);
  const raider = game.spawn('troop', 400, 270);
  game.damageEnemy(raider, 1000);
  game.completeWave();
  const report = game.lastReport;
  assert.equal(report.outcome, 'cleared');
  assert.equal(report.wave, 4);
  assert.equal(report.shipsSunk, 1);
  assert.equal(report.infantryDefeated, 1);
  assert.equal(report.fortDamage, 11);
  assert.equal(report.defenseDamage, wallHp);
  assert.equal(report.damageTaken, 11 + wallHp);
  assert.equal(report.goldEarned, 20 + 8 + 80);
  assert.equal(game.wave, 5);
  assert.equal(game.target, null);
});

test('game-over stops all same-tick updates before rewards can diverge from final report', () => {
  const game = create();
  game.advance(); game.startCombat();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  game.fortHp = 1;
  const scout = game.spawn('scout', 710, 270);
  scout.hp = 1;
  game.fire(FORT.x + 1, FORT.y, FORT, 8, false, 'shell');
  game.fire(scout.x - 2, scout.y, scout, 22, true, 'shell');
  game.update(.035);
  assert.equal(game.phase, 'lost');
  assert.equal(game.coins, 180);
  assert.equal(game.score, 0);
  assert.equal(scout.hp, 1);
  assert.equal(game.lastReport.outcome, 'lost');
  assert.equal(game.lastReport.goldEarned, 0);
  assert.equal(game.lastReport.shipsSunk, 0);
  assert.equal(game.lastReport.fortDamage, 1);
});

test('three original maps have distinct playable shorelines, retain map choice and validate terrain', () => {
  assert.deepEqual(CLASSIC_MAP_IDS, ['harbor', 'cape', 'inlet']);
  assert.equal(new Set(CLASSIC_MAP_IDS.map(id => JSON.stringify(MAPS[id].shore))).size, 3);
  for (const mapId of CLASSIC_MAP_IDS) {
    const map = MAPS[mapId];
    const game = create();
    assert.equal(game.setMap(mapId), true);
    assert.equal(game.map, map);
    assert.equal(game.map.shore.length, 18);
    assert.equal(game.map.beaches.length, 3);
    for (const s of game.structures.values()) assert.ok(s.col < game.shoreColumn(s.row) - 1);
    assert.equal(shoreColumn(7, mapId), game.shoreColumn(7));
    assert.equal(shoreColumn(7, map), game.shoreColumn(7));
    game.advance();
    assert.equal(game.setMap('harbor'), false);
    game.setPiece('single');
    assert.equal(game.canPlace(16, 7), mapId === 'cape');
    game.reset();
    assert.equal(game.mapId, mapId);
    assert.equal(game.coins, 180);
  }
});

test('attack groups match exact fleet and occupy coordinated distinct lanes and multiple beaches', () => {
  for (const mapId of CLASSIC_MAP_IDS) {
    for (let seed = 1; seed <= 10; seed++) {
      let n = seed;
      const random = () => { n = (Math.imul(1664525, n) + 1013904223) >>> 0; return n / 4294967296; };
      const game = new SiegeGame({ map: mapId, random });
      for (let wave = 2; wave <= 12; wave++) {
        game.wave = wave;
        const intel = game.waveIntel(), schedule = game.fleetSchedule();
        assert.deepEqual(intel.groups.flat(), fleetForWave(wave));
        assert.deepEqual(schedule.map(s => s.type), fleetForWave(wave));
        const landers = schedule.filter(s => s.type === 'landing');
        assert.deepEqual(landers.map(s => s.beachRow), intel.landingBeaches);
        assert.ok(landers.every(s => MAPS[mapId].beaches.includes(s.beachRow)));
        if (landers.length >= 2) assert.ok(new Set(landers.map(s => s.beachRow)).size >= 2);
        for (const [i, group] of attackGroups(wave).entries()) {
          const actual = schedule.filter(s => s.group === i + 1);
          assert.equal(actual.length, group.length);
          assert.ok(actual.length <= 3);
          assert.ok(actual.at(-1).at - actual[0].at <= .401);
          for (let j = 0; j < actual.length; j++) for (let k = j + 1; k < actual.length; k++) {
            assert.ok(Math.abs(actual[j].y - actual[k].y) >= 55);
          }
        }
      }
    }
  }
});

test('multi-beach landings spawn exact advanced squads on inland tiles and clear selected boat lock', () => {
  for (const mapId of CLASSIC_MAP_IDS) {
    const game = new SiegeGame({ random: () => .35, map: mapId });
    game.wave = 5; game.advance(); game.advance();
    const plan = game.spawnQueue.filter(s => s.type === 'landing');
    assert.ok(plan.length >= 2);
    game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
    for (const entry of plan) {
      const boat = game.spawn('landing', game.shoreColumn(entry.beachRow) * CELL + 10, entry.y, entry);
      game.selectTarget(boat.x, boat.y);
      game.update(.035);
      assert.equal(game.target, null);
      assert.equal(boat.landed, true);
      const squad = game.enemies.filter(e => ENEMY_TYPES[e.type].role === 'infantry' && e.beachRow === entry.beachRow);
      for (const role of squadForWave(5)) assert.ok(squad.some(e => e.type === role));
      assert.ok(squad.every(e => e.x < game.shoreColumn(Math.floor(e.y / CELL)) * CELL));
    }
    assert.equal(game.battle.landings, plan.length);
    assert.ok(game.enemies.some(e => e.type === 'commander'));
    assert.ok(game.enemies.some(e => e.beachRow === plan[0].beachRow));
    assert.ok(game.enemies.some(e => e.beachRow === plan[1].beachRow));
  }
});

test('sapper strike telegraphs area damage, fortified walls and gates resist, defeat cancels wind-up', () => {
  const setup = () => {
    const game = create(); game.advance(); game.structures.clear();
    const wall = game.addStructure('wall', 10, 8);
    const fortified = game.addStructure('fortified', 10, 9);
    const gate = game.addStructure('gate', 10, 7);
    const distant = game.addStructure('wall', 12, 8);
    game.advance();
    game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
    const sapper = game.spawn('sapper', 343, 255);
    sapper.cooldown = 0;
    return { game, wall, fortified, gate, distant, sapper };
  };
  const { game, wall, fortified, gate, distant, sapper } = setup();
  // Explicitly make the regular wall the nearest target (distant wall is 32px away).
  game.update(.035);
  assert.ok(sapper.windup > 0 && sapper.windupMax >= 1);
  assert.equal(game.threatStatus().sappers, 1);
  assert.equal(wall.hp, wall.maxHp);
  game.update(.5);
  assert.equal(wall.hp, wall.maxHp);
  game.update(1);
  assert.equal(wall.hp, wall.maxHp - 24);
  assert.equal(fortified.hp, fortified.maxHp - Math.round(24 * .4));
  assert.equal(gate.hp, gate.maxHp - Math.round(24 * .4));
  assert.equal(distant.hp, distant.maxHp);
  assert.equal(sapper.windupTarget, null);
  assert.ok(game.effects.some(e => e.type === 'sapper' && e.radius > 0));
  const cancelled = setup();
  cancelled.game.update(.035);
  assert.ok(cancelled.sapper.windup > 0);
  cancelled.game.damageEnemy(cancelled.sapper, 1000);
  cancelled.game.update(1.6);
  assert.equal(cancelled.wall.hp, cancelled.wall.maxHp);
  assert.equal(cancelled.game.effects.filter(e => e.type === 'sapper').length, 0);
});

test('shield armor mitigates arrows and cannon impacts but not mortar or trap damage', () => {
  const game = create(); game.advance(); game.advance();
  const guard = game.spawn('shield', 360, 240);
  game.damageEnemy(guard, 20, 'arrow');
  assert.equal(guard.hp, guard.maxHp - 11);
  game.damageEnemy(guard, 20, 'shell');
  assert.equal(guard.hp, guard.maxHp - 11 - 16);
  game.damageEnemy(guard, 20, 'mortar');
  assert.equal(guard.hp, guard.maxHp - 11 - 16 - 20);
  game.damageEnemy(guard, 2, 'direct');
  assert.equal(guard.hp, 0);
});

test('commander buffs nearby infantry and crossbow attacks from farther range than archers', () => {
  const game = create(); game.advance(); game.structures.clear();
  game.addStructure('wall', 9, 7);
  game.advance(); game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const crossbow = game.spawn('crossbow', 435, 225);
  const archer = game.spawn('archer', 440, 225);
  const commander = game.spawn('commander', 435, 245);
  crossbow.cooldown = 0; archer.cooldown = 0;
  game.update(.035);
  assert.equal(crossbow.buffed, true);
  assert.equal(archer.buffed, true);
  assert.equal(commander.buffed, false);
  assert.equal(crossbow.x, 435);
  assert.ok(archer.x < 440);
  const bolt = game.projectiles.find(p => !p.friendly && p.kind === 'bolt');
  assert.ok(bolt);
  assert.equal(bolt.damage, Math.round(ENEMY_TYPES.crossbow.damage * 1.2));
  assert.equal(game.projectiles.filter(p => !p.friendly && p.kind === 'arrow').length, 0);
  game.damageEnemy(commander, 1000);
  game.update(.035);
  assert.equal(crossbow.buffed, false);
  assert.equal(archer.buffed, false);
});

test('gate opens and closes freely in planning, undo restores state, routes and shots respect openings', () => {
  const game = create(); game.advance(); game.structures.clear();
  for (let r = 1; r <= 16; r++) if (r !== 8) game.addStructure('wall', 10, r);
  game.setTool('gate');
  assert.equal(game.place(10, 8), true);
  const gate = game.structures.get('10,8');
  const gold = game.coins;
  assert.equal(gate.open, false);
  game.setTool('toggleGate');
  assert.equal(game.place(9, 8), false);
  assert.equal(game.place(10, 8), true);
  assert.equal(gate.open, true);
  assert.equal(game.coins, gold);
  assert.equal(game.place(10, 8), true);
  assert.equal(gate.open, false);
  assert.equal(game.undo(), true);
  assert.equal(gate.open, true);
  assert.equal(game.undo(), true);
  assert.equal(gate.open, false);
  const raider = game.spawn('troop', 375, 255);
  const closedRoute = game.infantryPath(raider);
  assert.equal(game.place(10, 8), true);
  const openRoute = game.infantryPath(raider);
  assert.notDeepEqual(closedRoute, openRoute);
  assert.ok(openRoute.some(p => p.x === gate.x && p.y === gate.y));
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  assert.equal(game.toggleGate(10, 8), false);
  assert.equal(game.canUndo(), false);
  const gateHp = gate.hp;
  game.fire(348, 255, { x: 280, y: 255 }, 8, false, 'shell');
  game.update(.25);
  assert.equal(gate.hp, gateHp);
  game.update(3);
  assert.ok(raider.x < gate.x, 'raider traverses open gate');
});

test('Dreadwake boss arrives on sixth wave, telegraphs salvo, and report distinguishes sunk from repelled', () => {
  assert.ok(!fleetForWave(5).includes('boss'));
  assert.equal(fleetForWave(6).filter(t => t === 'boss').length, 1);
  const game = create(); game.wave = 6; game.advance();
  assert.equal(game.waveIntel().boss, 1);
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const boss = game.spawn('boss', 750, 270); boss.cooldown = 0;
  game.update(.035);
  assert.ok(boss.windup > 0);
  assert.equal(game.threatStatus().bossWindup, true);
  assert.equal(game.projectiles.filter(p => !p.friendly).length, 0);
  game.update(1.7);
  assert.equal(boss.windup, 0);
  assert.ok(game.projectiles.filter(p => !p.friendly).length >= 2);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  assert.ok(game.effects.some(effect => effect.type === 'boss'));
  game.selectTarget(boss.x, boss.y);
  game.damageEnemy(boss, 10000);
  assert.equal(game.target, null);
  game.completeWave();
  assert.equal(game.lastReport.bossSunk, 1);
  assert.equal(game.lastReport.bossRetreated, 0);
  assert.ok(game.lastReport.goldEarned >= ENEMY_TYPES.boss.reward);
  const repelled = create(); repelled.wave = 6; repelled.advance(); repelled.advance();
  repelled.spawn('boss', 750, 270);
  repelled.completeWave();
  assert.equal(repelled.lastReport.bossSunk, 0);
  assert.equal(repelled.lastReport.bossRetreated, 1);
});

test('landing craft deploys troops clear of shoreline walls without bypassing the defensive line', () => {
  const game = create();
  game.advance();
  game.setTool('wall');
  game.setPiece('single');
  // shoreColumn(9) === 15 -> max buildable col is 13 (center x = 405).
  assert.equal(game.place(13, 8), true);
  assert.equal(game.place(13, 9), true);
  assert.equal(game.place(13, 10), true);
  const wallX = game.structures.get('13,9').x;
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const boat = game.spawn('landing', 461, 285);
  game.update(.035);
  assert.equal(boat.landed, true);
  const landed = game.enemies.filter(e => ENEMY_TYPES[e.type].role === 'infantry');
  assert.equal(landed.length, 3);
  for (const unit of landed) {
    assert.ok(unit.x > wallX, `troop spawned behind or inside wall at x=${unit.x} (wallX=${wallX})`);
    for (const s of game.structures.values()) {
      if (s.type === 'trap') continue;
      assert.ok(Math.hypot(unit.x - s.x, unit.y - s.y) >= 21, `troop overlaps structure at ${s.col},${s.row}`);
    }
  }
});

test('rotation getter stays synchronized with normalized turn across pieces', () => {
  const game = create();
  game.advance();
  assert.equal(game.turn, 0);
  assert.equal(game.rotation, 'horizontal');
  assert.equal(game.rotate(), true);
  assert.equal(game.turn, 1);
  assert.equal(game.rotation, 'vertical');
  game.setPiece('corner');
  assert.equal(game.turn, 0);
  assert.equal(game.rotation, 'horizontal');
  game.rotate();
  assert.equal(game.turn, 1);
  assert.equal(game.rotation, 'vertical');
  game.rotate();
  assert.equal(game.turn, 2);
  assert.equal(game.rotation, 'horizontal');
});

const mission = (id = 'beacon', unlocks = BASE_UNLOCKS) => new SiegeGame({
  random: () => .35, campaignMission: MISSIONS.find(m => m.id === id), unlocks,
});

test('campaign maps, finite waves and boss intel match mission selection; Classic keeps three map choices', () => {
  assert.equal(MISSIONS.length, 12);
  assert.equal(new Set(MISSIONS.map(m => m.mapId)).size, 12);
  assert.equal(new Set(MISSIONS.map(m => JSON.stringify(MAPS[m.mapId].shore))).size, 12);
  for (const m of MISSIONS) {
    const game = mission(m.id);
    assert.equal(game.phase, 'intro');
    assert.equal(game.mapId, m.mapId);
    assert.equal(game.setMap('harbor'), false);
    assert.equal(game.wave, m.startWave);
    assert.equal(game.coins, 180 + 15 * (m.startWave - 1) + (m.boss ? 15 : 0));
    assert.equal(game.time, PHASE_TIME.build);
    assert.equal(game.map.beaches.length, 3);
    for (const s of game.structures.values()) assert.ok(s.col < game.shoreColumn(s.row) - 1);
    for (let w = m.startWave; w < m.startWave + m.waveCount; w++) {
      game.wave = w;
      const isBossWave = Boolean(m.boss && w === m.startWave + m.waveCount - 1);
      const intel = game.waveIntel();
      const fleet = game.fleetSchedule();
      assert.equal(Boolean(intel.boss), isBossWave);
      assert.deepEqual(fleet.map(s => s.type), intel.groups.flat());
      assert.equal(fleet.some(s => s.type === 'boss'), isBossWave);
      if (isBossWave) {
        assert.equal(intel.bossName, m.bossName);
        assert.equal(game.spawn('boss', 900, 270).name, m.bossName);
      }
    }
    game.reset();
    assert.equal(game.wave, m.startWave);
    assert.equal(game.mapId, m.mapId);
  }
  const classic = new SiegeGame({ map: 'cape' });
  assert.equal(classic.setMap('saltreach'), false);
  assert.equal(classic.setMission(MISSIONS[3]), true);
  assert.equal(classic.mapId, 'saltreach');
  assert.equal(classic.advance(), true);
  assert.equal(classic.setMission(null), false);
  classic.damageFort(100);
  assert.equal(classic.setMission(null), true);
  assert.equal(classic.mapId, 'cape');
  assert.equal(classic.missionResult, null);
  assert.equal(classic.buildAvailability('mortar').ok, true);
  assert.ok(fleetForWave(6).includes('boss'));
});

test('campaign weapon caps include starter cannons; destruction and undo free a slot', () => {
  const game = mission('beacon', { ...BASE_UNLOCKS, cannon: 3, tower: 1, mortar: 1 });
  game.advance();
  assert.deepEqual(game.buildAvailability('cannon'), { ok: true, reason: '', count: 2, cap: 3 });
  assert.equal(game.setTool('cannon'), true);
  assert.equal(game.place(10, 4), true);
  assert.equal(game.buildAvailability('cannon').ok, false);
  assert.equal(game.placementResult(10, 3).ok, false);
  assert.equal(game.place(10, 3), false);
  assert.equal(game.coins, 180 - COST.cannon);
  assert.equal(game.undo(), true);
  assert.equal(game.buildAvailability('cannon').ok, true);
  assert.equal(game.coins, 180);
  assert.equal(game.place(10, 4), true);
  game.damageStructure(game.structures.get('10,4'), 100);
  assert.equal(game.buildAvailability('cannon').ok, true);
  assert.equal(game.setTool('tower'), true);
  assert.equal(game.place(10, 3), true);
  assert.equal(game.buildAvailability('tower').ok, false);
  assert.equal(game.place(10, 2), false);
  assert.equal(game.undo(), true);
  assert.equal(game.buildAvailability('tower').ok, true);
  assert.equal(game.setTool('mortar'), true);
  assert.equal(game.place(10, 2), true);
  assert.equal(game.buildAvailability('mortar').ok, false);
  assert.equal(game.undo(), true);
  assert.equal(game.buildAvailability('mortar').ok, true);

  const base = mission();
  base.advance();
  assert.equal(base.buildAvailability('cannon').count, 2);
  assert.equal(base.setTool('cannon'), false);
  base.damageStructure(base.structures.get('7,5'), 100);
  assert.equal(base.setTool('cannon'), true);
  assert.equal(base.place(7, 5), true);
  assert.equal(base.buildAvailability('cannon').ok, false);
  assert.equal(base.undo(), true);
  assert.equal(base.buildAvailability('cannon').ok, true);
  assert.equal(base.structures.has('7,5'), false);
});

test('campaign flags gate skills without disabling ordinary gates; repairs and undo respect bonuses', () => {
  const base = mission();
  base.advance();
  for (const tool of ['upgrade', 'trap', 'mortar']) {
    assert.equal(base.setTool(tool), false);
    base.tool = tool;
    assert.equal(base.place(9, 5), false);
    assert.equal(base.coins, 180);
  }
  assert.equal(base.setTool('gate'), true);
  assert.equal(base.place(10, 3), true);
  assert.equal(base.structures.get('10,3').maxHp, 85);
  assert.equal(base.setTool('toggleGate'), true);
  assert.equal(base.place(10, 3), true);
  assert.equal(base.structures.get('10,3').open, true);
  assert.equal(base.undo(), true);
  assert.equal(base.structures.get('10,3').open, false);

  const unlocks = { ...BASE_UNLOCKS, fortifiedWall: true, spikeTrap: true, reinforcedGate: true, repairBonus: true };
  const skilled = mission('beacon', unlocks);
  unlocks.reinforcedGate = false; // Run snapshot doesn't change when the skill profile changes.
  skilled.advance();
  for (const [tool, cell, hp] of [['gate', [10, 3], 115], ['trap', [11, 3], 1], ['upgrade', [9, 5], 80]]) {
    assert.equal(skilled.setTool(tool), true);
    assert.equal(skilled.place(...cell), true);
    assert.equal(skilled.structures.get(cell.join(',')).maxHp, hp);
  }
  skilled.damageFort(60);
  const gate = skilled.structures.get('10,3');
  skilled.damageStructure(gate, 60);
  skilled.setTool('repair');
  assert.equal(skilled.repair(5, 8), true);
  assert.equal(skilled.fortHp, 75);
  assert.equal(skilled.undo(), true);
  assert.equal(skilled.fortHp, 40);
  assert.equal(skilled.repair(10, 3), true);
  assert.equal(gate.hp, 97);
  assert.equal(skilled.undo(), true);
  assert.equal(gate.hp, 55);
  skilled.reset();
  assert.equal(skilled.unlocks.reinforcedGate, true);
  assert.equal(skilled.buildAvailability('upgrade').ok, true);
});

test('campaign success awards one, two or three stars strictly by objective and final fortress HP', () => {
  for (const [ships, hp, stars] of [[2, 100, 1], [3, 74, 2], [3, 75, 3], [5, 100, 3]]) {
    const game = mission();
    assert.equal(game.advance(), true);
    assert.equal(game.advance(), true);
    assert.equal(game.time, PHASE_TIME.combat);
    for (let i = 0; i < ships; i++) game.kill(game.spawn('scout', 700, 70));
    game.damageFort(100 - hp);
    assert.deepEqual(game.missionObjective(), { type: 'shipsSunk', target: 3, progress: ships, met: ships >= 3 });
    game.completeWave();
    assert.equal(game.phase, 'won');
    assert.equal(game.wave, 1);
    assert.equal(game.missionResult.success, true);
    assert.equal(game.missionResult.stars, stars);
    assert.equal(game.missionResult.fortHp, hp);
    assert.equal(game.missionResult.shipsSunk, ships);
    assert.equal(game.missionResult.wavesCleared, 1);
    assert.equal(game.lastReport.shipsSunk, ships);
    const result = game.missionResult;
    const coins = game.coins, score = game.score;
    assert.equal(game.advance(), false);
    game.update(60);
    game.completeWave();
    game.damageFort(100);
    assert.equal(game.missionResult, result);
    assert.equal(game.fortHp, hp);
    assert.equal(game.coins, coins);
    assert.equal(game.score, score);
  }
});

test('mission objectives aggregate waves, use maximum landings and include live progress', () => {
  for (const [landings, expectedStars] of [[1, 3], [2, 1]]) {
    const game = mission('cinder');
    game.advance(); game.advance();
    game.battle.landings = 1;
    game.kill(game.spawn('scout', 700, 70));
    game.completeWave();
    assert.equal(game.phase, 'build');
    assert.equal(game.wave, 2);
    assert.equal(game.missionProgress.wavesCleared, 1);
    assert.equal(game.missionResult, null);
    assert.equal(game.missionObjective().progress, 1);
    game.advance();
    game.battle.landings = landings - 1;
    assert.deepEqual(game.missionObjective(), { type: 'landings', target: 1, progress: landings, met: landings <= 1 });
    game.kill(game.spawn('scout', 700, 70));
    game.completeWave();
    assert.equal(game.phase, 'won');
    assert.equal(game.missionResult.landings, landings);
    assert.equal(game.missionResult.shipsSunk, 2);
    assert.equal(game.missionResult.stars, expectedStars);
    assert.equal(game.missionResult.wavesCleared, 2);
  }
});

test('boss mission must sink its final flagship; lost fort or surviving boss earns zero stars', () => {
  for (const sinkBoss of [false, true]) {
    const game = mission('moonbreak');
    game.advance(); game.advance();
    assert.equal(game.waveIntel().boss, 0);
    game.completeWave();
    assert.equal(game.phase, 'build');
    assert.equal(game.waveIntel().boss, 1);
    game.advance();
    const boss = game.spawn('boss', 750, 270);
    if (sinkBoss) game.kill(boss);
    game.completeWave();
    assert.equal(game.phase, sinkBoss ? 'won' : 'lost');
    assert.equal(game.missionResult.success, sinkBoss);
    assert.equal(game.missionResult.stars, sinkBoss ? 3 : 0);
    assert.equal(game.missionResult.bossSunk, Number(sinkBoss));
    assert.equal(game.missionResult.bossRetreated, Number(!sinkBoss));
    assert.equal(game.advance(), false);
  }
  const game = mission();
  game.advance(); game.advance();
  for (let i = 0; i < 3; i++) game.kill(game.spawn('scout', 700, 70));
  game.damageFort(100);
  assert.equal(game.phase, 'lost');
  assert.equal(game.missionResult.stars, 0);
  assert.equal(game.missionResult.objectiveMet, true);
  assert.equal(game.missionResult.wavesCleared, 0);
  assert.equal(game.missionResult.fortDamage, 100);
  assert.equal(game.lastReport.outcome, 'lost');
});

test('campaign objectives support survival and fortress HP; first mission can be played with deliberate taps', () => {
  const survival = { ...MISSIONS[0], objective: { type: 'survive', target: 1 } };
  const game = new SiegeGame({ random: () => .35, campaignMission: survival });
  game.advance(); game.advance();
  assert.equal(game.missionObjective().met, false);
  // No auto-aim even when the two starter cannons have targets available.
  game.update(2);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  for (let t = 0; t < 49 && game.phase === 'combat'; t += .5) {
    if (!game.lockedTarget()) {
      const enemy = game.enemies.find(e => e.hp > 0 && game.weaponCoverage(e).inRange > 0);
      if (enemy) game.selectTarget(enemy.x, enemy.y);
    }
    game.update(.5);
  }
  assert.equal(game.phase, 'won');
  assert.ok(game.missionResult.stars >= 2);
  assert.equal(game.missionObjective().progress, 1);

  const hpMission = mission('kelpwatch');
  hpMission.advance(); hpMission.advance();
  hpMission.damageFort(40);
  assert.deepEqual(hpMission.missionObjective(), { type: 'fortHp', target: 65, progress: 60, met: false });
  hpMission.completeWave();
  hpMission.setTool('repair');
  hpMission.repair(5, 8);
  hpMission.advance();
  hpMission.completeWave();
  assert.equal(hpMission.missionResult.fortHp, 85);
  assert.equal(hpMission.missionResult.stars, 3);
});

test('heavy cannon is stronger and longer-range but slower, shares campaign cannon capacity and requires skill', () => {
  const arcade = create();
  arcade.advance();
  assert.equal(arcade.setTool('heavyCannon'), true);
  assert.equal(arcade.place(10, 5), true);
  assert.equal(arcade.coins, 180 - COST.heavyCannon);
  assert.equal(arcade.structures.get('10,5').maxHp, 72);
  assert.equal(arcade.undo(), true);
  assert.equal(arcade.coins, 180);

  const base = mission();
  base.advance();
  assert.equal(base.buildAvailability('heavyCannon').ok, false);
  assert.equal(base.setTool('heavyCannon'), false);
  base.tool = 'heavyCannon';
  assert.equal(base.place(10, 5), false);
  assert.equal(base.coins, 180);

  const skilled = mission('beacon', { ...BASE_UNLOCKS, heavyCannon: true, cannon: 3, cannonRange: 1.18 });
  skilled.advance();
  assert.equal(skilled.buildAvailability('heavyCannon').ok, true);
  assert.equal(skilled.setTool('heavyCannon'), true);
  assert.equal(skilled.place(10, 5), true);
  for (const tool of ['heavyCannon', 'cannon']) {
    const availability = skilled.buildAvailability(tool);
    assert.equal(availability.ok, false);
    assert.equal(availability.count, 3);
    assert.equal(availability.cap, 3);
  }
  assert.equal(skilled.undo(), true);
  assert.equal(skilled.buildAvailability('cannon').ok, true);
  assert.equal(skilled.place(10, 5), true);
  skilled.damageStructure(skilled.structures.get('10,5'), 999);
  assert.equal(skilled.buildAvailability('cannon').ok, true);
  assert.equal(skilled.setTool('cannon'), true);
  assert.equal(skilled.place(10, 5), true);
  assert.equal(skilled.buildAvailability('heavyCannon').ok, false);
  assert.equal(skilled.effectiveWeaponStats({type:'cannon'}).range, 600 * 1.18);
  const heavy = skilled.effectiveWeaponStats({type:'heavyCannon'});
  assert.equal(heavy.range, 825);
  assert.ok(heavy.reload > skilled.effectiveWeaponStats({type:'cannon'}).reload);
  assert.ok(heavy.damage > skilled.effectiveWeaponStats({type:'cannon'}).damage);
});

test('manual cannons obey their individual range for land and sea, and never acquire targets automatically', () => {
  const game = create();
  game.structures.clear();
  const regular = game.addStructure('cannon', 1, 1);
  const heavy = game.addStructure('heavyCannon', 1, 2);
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const target = game.spawn('scout', 700, 160);
  game.updateWeapons(.1);
  assert.equal(game.projectiles.length, 0);
  assert.deepEqual(game.weaponCoverage(target), { compatible: 2, inRange: 1 });
  game.selectTarget(target.x, target.y);
  game.updateWeapons(.01);
  assert.equal(game.projectiles.length, 1);
  assert.equal(game.projectiles[0].damage, game.effectiveWeaponStats(heavy).damage);
  assert.equal(regular.cooldown, 0);
  assert.ok(heavy.cooldown > 0);
  target.x = 500;
  game.updateWeapons(.01);
  assert.equal(game.projectiles.length, 2);
  assert.equal(game.projectiles[1].damage, game.effectiveWeaponStats(regular).damage);
  assert.ok(game.projectiles.every(p => p.targetId === target.id));
  const troop = game.spawn('troop', 320, 160);
  regular.cooldown = 0; heavy.cooldown = 0;
  game.selectTarget(troop.x, troop.y);
  game.updateWeapons(.01);
  assert.equal(game.projectiles.length, 4);
  assert.ok(game.projectiles.slice(-2).every(p => p.targetId === troop.id));
  assert.equal(game.target, troop.id);
});

test('one mortar per repeat tap, no queued strikes when cooling or out of range, switch and blank taps reset repeat; paused taps do nothing', () => {
  const game = create();
  game.structures.clear();
  const far = game.addStructure('mortar', 1, 1);
  const near = game.addStructure('mortar', 10, 8);
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  const boss = game.spawn('boss', 950, 465);
  const scout = game.spawn('scout', 650, 100);
  const troop = game.spawn('troop', 340, 270);
  const count = () => game.projectiles.filter(p => p.friendly && p.kind === 'mortar').length;
  assert.equal(game.mortarStatus().ready, 0);
  game.selectTarget(boss.x, boss.y);
  assert.equal(count(), 0);
  assert.deepEqual(game.mortarStatus(), { ready: 1, total: 2, inRange: 1, reason: 'Tap ship again to fire one mortar' });
  game.selectTarget(boss.x, boss.y);
  assert.equal(count(), 1);
  assert.ok(near.cooldown > 0);
  assert.equal(far.cooldown, 0);
  game.selectTarget(boss.x, boss.y);
  assert.equal(count(), 1);
  boss.x = 850;
  game.updateWeapons(.1);
  assert.equal(count(), 1); // previously out-of-range mortar does not queue a shot.
  game.selectTarget(boss.x, boss.y);
  assert.equal(count(), 2);
  assert.ok(far.cooldown > 0);
  game.updateWeapons(4);
  assert.equal(count(), 2); // previously cooling mortars do not auto-fire.
  game.selectTarget(scout.x, scout.y);
  assert.equal(count(), 2); // switch is a lock, not a shot.
  game.selectTarget(scout.x, scout.y);
  assert.equal(count(), 3);
  game.selectTarget(scout.x, scout.y);
  assert.equal(count(), 4);
  game.selectTarget(scout.x, scout.y);
  assert.equal(count(), 4); // both spent.
  game.updateWeapons(4);
  game.togglePause();
  assert.equal(game.selectTarget(scout.x, scout.y), false);
  assert.equal(count(), 4);
  game.togglePause();
  game.selectTarget(20, 20);
  game.selectTarget(scout.x, scout.y);
  assert.equal(count(), 4);
  game.selectTarget(troop.x, troop.y);
  game.selectTarget(troop.x, troop.y);
  assert.equal(count(), 4);
  assert.equal(game.mortarStatus().ready, 0);
  assert.equal(game.mortarStatus().inRange, 0);
});

test('skilled tower archers use modified range/reload, separate cooldowns, and spread arrows across infantry', () => {
  const game = mission('beacon', { ...BASE_UNLOCKS, towerRange: 1.25, towerReload: .8, towerCrew: 3 });
  game.structures.clear();
  const tower = game.addStructure('tower', 5, 5);
  const cannon = game.addStructure('cannon', 3, 5);
  game.advance(); game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  assert.deepEqual(game.effectiveWeaponStats(tower), { range: 212.5, damage: 13, reload: .85 * .8, kind: 'arrow', crew: 3 });
  assert.deepEqual(tower.crewCooldowns, [0, 0, 0]);
  const enemies = [game.spawn('troop', 360, 165), game.spawn('shield', 340, 250), game.spawn('archer', 340, 80)];
  const ship = game.spawn('scout', 500, 165);
  const far = game.spawn('crossbow', 400, 165);
  game.updateWeapons(.01);
  assert.equal(game.target, null);
  assert.equal(game.projectiles.length, 3);
  assert.deepEqual(new Set(game.projectiles.map(p => p.targetId)), new Set(enemies.map(e => e.id)));
  assert.ok(game.projectiles.every(p => p.kind === 'arrow'));
  assert.equal(cannon.cooldown, 0);
  assert.ok(tower.crewCooldowns.every(c => c === .85 * .8));
  tower.crewCooldowns[1] = .1;
  game.selectTarget(ship.x, ship.y);
  game.updateWeapons(.2);
  assert.equal(game.projectiles.filter(p => p.kind === 'arrow').length, 4);
  assert.equal(game.projectiles.filter(p => p.kind === 'shell' && p.targetId === ship.id).length, 1);
  assert.ok(tower.crewCooldowns[1] > tower.crewCooldowns[0]);
  assert.equal(game.target, ship.id);
  assert.ok(game.projectiles.every(p => p.kind !== 'arrow' || (p.targetId !== ship.id && p.targetId !== far.id)));
});
