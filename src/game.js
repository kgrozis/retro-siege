/**
 * Retro Siege — browser input, HUD, and animation-loop controller.
 * Simulation lives in ./model.js; Canvas rendering lives in ./render.js.
 */
import { WIDTH, HEIGHT, CELL, COST, WALL_SHAPES, clamp, distance, typeData, SiegeGame } from './model.js?v=0.4.0';
import { renderGame } from './render.js?v=0.4.0';

export { WIDTH, HEIGHT, CELL, FORT, COST, WALL_SHAPES, WALL_PIECES, wallOffsets, DIFFICULTIES, PHASE_TIME, MAPS, shoreColumn, ENEMY_TYPES, fleetForWave, attackGroups, squadForWave, SiegeGame } from './model.js?v=0.4.0';
export { renderGame } from './render.js?v=0.4.0';
function mount() {
  const canvas = document.querySelector('#battlefield');
  if (!canvas) return null;
  canvas.width = WIDTH; canvas.height = HEIGHT; canvas.style.touchAction = 'none';
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  const game = new SiegeGame();
  const $ = id => document.getElementById(id);
  const controls = Object.fromEntries(['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'toggleGate', 'mortar', 'trap', 'piece', 'rotate', 'undo', 'ready', 'pause', 'restart', 'difficulty', 'map'].map(id => [id, $(id)]));
  const labels = Object.fromEntries(['phase', 'wallet', 'score', 'fort', 'hint', 'wave', 'timer', 'highscore', 'target', 'intel', 'intelTitle', 'intelPanel', 'report', 'reportTitle', 'reportPanel', 'difficultyPanel', 'threat'].map(id => [id, $(id)]));
  let cursor = null, pointer = null, pointerStart = null, pointerPhase = null, pointerWave = null, lastTick = performance.now(), visualTime = 0, previousHud = 0;
  const recordKey = (difficulty, map) => 'retro-siege.highscore.v1' + (difficulty === 'normal' ? '' : '.' + difficulty) + (map === 'harbor' ? '' : '.' + map);
  let recordDifficulty = game.difficulty, recordMap = game.mapId, highscore = 0;
  function loadRecord() {
    highscore = 0;
    recordDifficulty = game.difficulty; recordMap = game.mapId;
    try { highscore = Number(localStorage.getItem(recordKey(recordDifficulty, recordMap))) || 0; } catch { /* private mode */ }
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
    if (recordDifficulty !== game.difficulty || recordMap !== game.mapId) loadRecord();
    if (game.score > highscore) {
      highscore = game.score;
      try { localStorage.setItem(recordKey(recordDifficulty, recordMap), String(highscore)); } catch { /* no storage */ }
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
    if (labels.threat) {
      const threat = game.threatStatus();
      labels.threat.hidden = game.phase !== 'combat';
      setText(labels.threat, threat.ships + ' ships · ' + threat.infantry + ' infantry' +
        (threat.bossWindup ? ' · Boss broadside!' : threat.sappers ? ' · Sapper strike!' : threat.boss ? ' · Boss' : threat.transports ? ' · Landing threat' : ''));
    }
    if (controls.map) {
      controls.map.disabled = game.phase !== 'intro';
      controls.map.value = game.mapId;
    }
    if (controls.difficulty) {
      controls.difficulty.disabled = game.phase !== 'intro';
      controls.difficulty.value = game.difficulty;
    }
    if (labels.difficultyPanel) labels.difficultyPanel.hidden = game.phase !== 'intro';
    if (labels.intelPanel) labels.intelPanel.hidden = !['intro', 'build'].includes(game.phase);
    if (labels.intel) {
      const intel = game.waveIntel();
      const lanes = ['North', 'Center', 'South'];
      const beachNames = intel.landingBeaches.map(row => lanes[game.map.beaches.indexOf(row)]);
      setText(labels.intelTitle, 'Fleet intel · ' + intel.total + ' ships');
      setText(labels.intel, game.map.label + ' · Wave ' + intel.wave +
        '\n' + intel.total + ' ships in ' + intel.groups.length + ' group' + (intel.groups.length === 1 ? '' : 's') +
        '\n' + Object.entries(intel.counts).map(([type, count]) => typeData[type].label + ': ' + count).join(' · ') +
        (beachNames.length ? '\nLanding beaches: ' + beachNames.join(', ') +
          '\nPotential squad: ' + Object.entries(intel.squadCounts).map(([type, count]) => typeData[type].label + ' ×' + count).join(' · ') : '') +
        (intel.boss ? '\nWARNING: Dreadwake flagship' : ''));
    }
    if (labels.reportPanel) labels.reportPanel.hidden = !game.lastReport || !['build', 'lost'].includes(game.phase);
    if (labels.report) {
      const report = game.lastReport;
      setText(labels.reportTitle, report ? 'Battle report · Wave ' + report.wave : 'Battle report');
      if (report) setText(labels.report, 'Wave ' + report.wave + ' ' + (report.outcome === 'cleared' ? 'repelled' : 'lost') +
        '\nShips sunk: ' + report.shipsSunk + ' · Infantry defeated: ' + report.infantryDefeated +
        '\nDamage taken: ' + report.damageTaken + ' HP (fort ' + report.fortDamage + ', defenses ' + report.defenseDamage + ')' +
        '\nGold earned: ' + report.goldEarned + ' · Landings: ' + report.landings +
        (report.bossSunk ? '\nDreadwake sunk!' : report.bossRetreated ? '\nDreadwake repelled, not sunk.' : ''));
      else setText(labels.report, '');
    }
    const idleHint = game.phase === 'combat'
      ? 'Tap an enemy. Weapons repeat on that target only; towers hit infantry.'
      : game.toolHint();
    const preview = build && cursor ? game.placementResult(Math.floor(cursor.x / CELL), Math.floor(cursor.y / CELL)) : null;
    setText(labels.hint, game.paused ? 'Game paused.' : preview ? preview.cost + ' gold — ' + preview.reason + '.' :
      game.messageTime > 0 || ['intro', 'lost'].includes(game.phase) ? game.message : idleHint);
    for (const tool of ['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'toggleGate', 'mortar', 'trap']) {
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

  for (const tool of ['wall', 'cannon', 'tower', 'repair', 'upgrade', 'gate', 'toggleGate', 'mortar', 'trap']) controls[tool]?.addEventListener('click', () => { game.setTool(tool); syncHud(); });
  controls.difficulty?.addEventListener('change', () => { game.setDifficulty(controls.difficulty.value); syncHud(); });
  controls.map?.addEventListener('change', () => { game.setMap(controls.map.value); syncHud(); });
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
    else if (event.key === '9') game.setTool('toggleGate');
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
