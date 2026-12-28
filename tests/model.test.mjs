import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SiegeGame, COST, PHASE_TIME, FORT } from '../src/game.js';

const create = () => new SiegeGame({ random: () => .35 });

test('intro is not timed; intentional start, pause, resume and countdown advance', () => {
  const game = create();
  game.update(60);
  assert.equal(game.phase, 'intro');
  assert.equal(game.time, PHASE_TIME.build);
  assert.equal(game.advance(), true);
  assert.equal(game.phase, 'build');
  game.togglePause();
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
  assert.equal(game.enemies.filter(e => e.type === 'troop').length, 3);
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
