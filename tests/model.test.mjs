import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SiegeGame, COST, PHASE_TIME, FORT, fleetForWave, ENEMY_TYPES } from '../src/game.js';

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
  for (let t = 0; t < 49 && game.phase === 'combat'; t += .1) game.update(.1);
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

test('archer towers automatically shoot infantry but never use arrows on ships', () => {
  const game = create();
  game.advance(); game.setTool('tower');
  assert.equal(game.place(10, 8), true);
  assert.equal(game.coins, 180 - COST.tower);
  game.advance();
  game.spawnQueue = [{ at: 999, type: 'scout', y: 100 }];
  game.spawn('scout', 430, 255);
  game.update(.1);
  assert.equal(game.projectiles.filter(p => p.friendly).length, 0);
  const archer = game.spawn('archer', 420, 255);
  const hp = archer.hp;
  game.update(.1);
  assert.ok(game.projectiles.some(p => p.friendly && p.kind === 'arrow' && p.targetId === archer.id));
  game.update(.5);
  assert.ok(archer.hp < hp, 'tower arrow hits without a cannon target tap');
  assert.equal(game.aimed, false);
});

test('escorted transports create credible landed invasions; focused fire can prevent them', () => {
  function simulate(focusLanding) {
    let n = 2;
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
      for (let t = 0; t < 50 && game.phase === 'combat'; t += .1) {
        const transport = focusLanding && game.enemies.find(e => e.type === 'landing');
        if (transport) game.selectTarget(transport.x, transport.y);
        else if (!game.aimed && game.enemies.length) game.selectTarget(game.enemies[0].x, game.enemies[0].y);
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
  assert.ok(focused.fortHp >= passive.fortHp);
});
