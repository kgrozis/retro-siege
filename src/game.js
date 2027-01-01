/**
 * Retro Siege — browser input, HUD, and animation-loop controller.
 * Simulation lives in ./model.js; Canvas rendering lives in ./render.js.
 */
import { WIDTH, HEIGHT, CELL, COST, WALL_SHAPES, clamp, distance, typeData, SiegeGame } from './model.js?v=0.5.2';
import { renderGame } from './render.js?v=0.5.2';
import { mountCampaignUI } from './campaign-ui.js?v=0.5.2';
import { missionObjectiveLabel } from './campaign.js?v=0.5.2';

export { WIDTH, HEIGHT, CELL, FORT, COST, WALL_SHAPES, WALL_PIECES, wallOffsets, DIFFICULTIES, PHASE_TIME, MAPS, shoreColumn, ENEMY_TYPES, fleetForWave, attackGroups, squadForWave, SiegeGame } from './model.js?v=0.5.2';
export { renderGame } from './render.js?v=0.5.2';
const BUILD_TOOLS = ['wall','cannon','heavyCannon','tower','repair','upgrade','gate','toggleGate','mortar','trap'];
function mount() {
  const canvas = document.querySelector('#battlefield');
  if (!canvas) return null;
  canvas.width = WIDTH; canvas.height = HEIGHT; canvas.style.touchAction = 'none';
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  const game = new SiegeGame();
  const $ = id => document.getElementById(id);
  const controls = Object.fromEntries([...BUILD_TOOLS, 'piece', 'rotate', 'undo', 'ready', 'pause', 'restart', 'difficulty', 'map', 'mode'].map(id => [id, $(id)]));
  const labels = Object.fromEntries(['phase', 'wallet', 'score', 'fort', 'hint', 'wave', 'timer', 'highscore', 'target', 'mortarStatus', 'weaponDetails', 'intel', 'intelTitle', 'intelPanel', 'report', 'reportTitle', 'reportPanel', 'difficultyPanel', 'threat', 'objectiveStatus', 'battleStats', 'bestStat', 'mapSetting'].map(id => [id, $(id)]));
  let cursor = null, pointer = null, pointerStart = null, pointerPhase = null, pointerWave = null, lastTick = performance.now(), visualTime = 0, previousHud = 0;
  const recordKey = (difficulty, map) => 'retro-siege.highscore.v1' + (difficulty === 'normal' ? '' : '.' + difficulty) + (map === 'harbor' ? '' : '.' + map);
  let recordDifficulty = game.difficulty, recordMap = game.mapId, highscore = 0;
  function loadRecord() {
    highscore = 0;
    recordDifficulty = game.difficulty; recordMap = game.mapId;
    try { highscore = Number(localStorage.getItem(recordKey(recordDifficulty, recordMap))) || 0; } catch { /* private mode */ }
  }
  loadRecord();
  let mode = 'arcade', attempt = null, resultDisplayed = false;
  const campaign = mountCampaignUI({doc:document,getStorage:()=>localStorage,
    confirm:message=>window.confirm(message),initialDifficulty:game.difficulty,onChange:()=>syncHud()});
  const inHub = () => mode === 'campaign' && !attempt;
  const terminal = () => mode === 'campaign' && ['won','lost'].includes(game.phase);
  function returnToHub(preferNext=false) {
    game.reset(); game.setMission(null);
    attempt=null; resultDisplayed=false; cursor=null; pointer=null; pointerStart=null;
    campaign.showHub({preferNext});
  }
  function advance() {
    if (inHub()) {
      if (!campaign.canStart()) return false;
      const mission=campaign.mission;
      if (!game.setMission(mission,campaign.unlocked)) return false;
      attempt=mission; resultDisplayed=false;
      campaign.hide();
    } else if (terminal()) {
      returnToHub(game.phase === 'won'); return true;
    }
    return game.advance();
  }
  function restart() {
    if (mode === 'arcade') game.reset();
    else if (attempt) {
      if (!terminal() && !window.confirm('Abandon this mission? Unsaved battle progress will be lost.')) return false;
      returnToHub(false);
    }
    cursor=null; pointer=null; pointerStart=null;
    return true;
  }

  function setText(el, value) { if (el && el.textContent !== String(value)) el.textContent = String(value); }
  function setDisabled(el, value) { if (el) el.disabled = value; }
  function syncHud() {
    const hub = inHub(), finished = terminal(), table = hub || finished;
    if (finished && !resultDisplayed && game.missionResult) {
      resultDisplayed=true; campaign.finish(game.missionResult);
    }
    const build = game.phase === 'build' && !game.paused;
    if (labels.battleStats) labels.battleStats.hidden=table;
    if (labels.timer) labels.timer.hidden=table;
    if (labels.bestStat) labels.bestStat.hidden=mode==='campaign';
    if (labels.mapSetting) labels.mapSetting.hidden=mode==='campaign';
    if (controls.mode) { controls.mode.disabled=game.phase!=='intro'; controls.mode.value=mode; }
    if (controls.restart) {
      controls.restart.hidden=table;
      setText(controls.restart,mode==='campaign'?'Abandon':'Restart');
    }
    if (controls.pause) controls.pause.hidden=table;
    if (labels.objectiveStatus) {
      labels.objectiveStatus.hidden=!(attempt && !finished);
      if (attempt && !finished) {
        const objective=game.missionObjective();
        const stage=Math.min(attempt.waveCount,game.missionProgress.wavesCleared+1);
        setText(labels.objectiveStatus,attempt.name+' · Stage '+stage+'/'+attempt.waveCount+' — '+
          missionObjectiveLabel(attempt)+' ('+Math.ceil(objective.progress)+'/'+objective.target+
          (objective.met?' · met':'')+')');
      }
    }
    setText(labels.phase, game.paused ? 'PAUSED' : ({ intro: 'READY', build: 'BUILD', combat: 'DEFEND', lost: 'GAME OVER', won: 'VICTORY' })[game.phase]);
    setText(labels.wallet, game.coins);
    setText(labels.score, game.score);
    setText(labels.fort, Math.ceil(game.fortHp) + '%');
    setText(labels.wave, game.wave);
    const seconds = Math.ceil(game.time);
    setText(labels.timer, Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
    if (mode==='arcade' && (recordDifficulty !== game.difficulty || recordMap !== game.mapId)) loadRecord();
    if (mode==='arcade' && game.score > highscore) {
      highscore = game.score;
      try { localStorage.setItem(recordKey(recordDifficulty, recordMap), String(highscore)); } catch { /* no storage */ }
    }
    setText(labels.highscore, highscore);
    const selected = game.lockedTarget();
    const coverage = game.weaponCoverage(selected);
    if (labels.target) {
      labels.target.hidden = game.phase !== 'combat';
      setText(labels.target, !selected ? 'Tap enemy to aim cannons' : (selected.name || typeData[selected.type].label) + ' · ' +
        Math.max(0, Math.ceil(selected.hp / selected.maxHp * 100)) + '%' +
        (coverage.compatible === 0 ? ' · Locked · No cannons' : coverage.inRange === 0
          ? ' · Locked · Cannons out of range' : ' · Locked · '+coverage.inRange+'/'+coverage.compatible+' cannons in range'));
    }
    if (labels.mortarStatus) {
      labels.mortarStatus.hidden = game.phase !== 'combat';
      const status = game.mortarStatus(selected);
      setText(labels.mortarStatus, 'Mortars '+status.ready+'/'+status.total+' ready'+
        (game.paused?' · Paused':status.ready>0?' · Tap same ship again':status.reason?' · '+status.reason:''));
      labels.mortarStatus.classList.toggle('mortar-ready',status.ready>0 && !game.paused);
    }
    if (labels.weaponDetails) {
      const stats = ['cannon','heavyCannon','tower','mortar'].includes(game.tool) ? game.effectiveWeaponStats({type:game.tool}) : null;
      labels.weaponDetails.hidden=!build || !stats;
      if(stats) setText(labels.weaponDetails, 'Damage '+Math.round(stats.damage)+' · Range '+Math.round(stats.range)+' · Reload '+Number(stats.reload.toFixed(2))+'s'+
        (game.tool==='tower'?' · '+stats.crew+' archer'+(stats.crew===1?'':'s')+' · Auto infantry':
          game.tool==='mortar'?' · One shot per repeat ship tap':' · Manual lock'));

    }
    if (labels.threat) {
      const threat = game.threatStatus();
      labels.threat.hidden = game.phase !== 'combat';
      setText(labels.threat, threat.ships + ' ships · ' + threat.infantry + ' infantry' +
        (threat.bossWindup ? ' · Boss broadside!' : threat.sappers ? ' · Sapper strike!' : threat.boss ? ' · Boss' : threat.transports ? ' · Landing threat' : ''));
    }
    if (controls.map) {
      controls.map.disabled = game.phase !== 'intro' || mode==='campaign';
      controls.map.value = game.arcadeMapId;
    }
    if (controls.difficulty) {
      controls.difficulty.disabled = game.phase !== 'intro';
      controls.difficulty.value = game.difficulty;
    }
    if (labels.difficultyPanel) labels.difficultyPanel.hidden = game.phase !== 'intro';
    if (labels.intelPanel) labels.intelPanel.hidden = table || !['intro', 'build'].includes(game.phase);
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
        (intel.boss ? '\nWARNING: '+(intel.bossName||'Dreadwake')+' flagship' : ''));
    }
    if (labels.reportPanel) labels.reportPanel.hidden = table || !game.lastReport || !['build', 'lost'].includes(game.phase);
    if (labels.report) {
      const report = game.lastReport;
      setText(labels.reportTitle, report ? 'Battle report · Wave ' + report.wave : 'Battle report');
      if (report) setText(labels.report, 'Wave ' + report.wave + ' ' + (report.outcome === 'cleared' ? 'repelled' : 'lost') +
        '\nShips sunk: ' + report.shipsSunk + ' · Infantry defeated: ' + report.infantryDefeated +
        '\nDamage taken: ' + report.damageTaken + ' HP (fort ' + report.fortDamage + ', defenses ' + report.defenseDamage + ')' +
        '\nGold earned: ' + report.goldEarned + ' · Landings: ' + report.landings +
        (report.bossSunk ? '\n'+(attempt?.bossName||'Dreadwake')+' sunk!' : report.bossRetreated ? '\n'+(attempt?.bossName||'Dreadwake')+' repelled, not sunk.' : ''));
      else setText(labels.report, '');
    }
    const idleHint = game.phase === 'combat'
      ? 'Tap enemy to lock cannons; tap same ship again for mortar fire. Towers defend automatically against infantry.'
      : game.toolHint();
    const preview = build && cursor ? game.placementResult(Math.floor(cursor.x / CELL), Math.floor(cursor.y / CELL)) : null;
    setText(labels.hint, hub ? 'Select a mission and Begin. Earn stars to unlock skills.' : finished ? 'Review mission results and return to the War Table.' : game.paused ? 'Game paused.' : preview ? preview.cost + ' gold — ' + preview.reason + '.' :
      game.messageTime > 0 || ['intro', 'lost'].includes(game.phase) ? game.message : idleHint);
    for (const tool of BUILD_TOOLS) {
      const el = controls[tool];
      if (el) {
        const available=game.buildAvailability(tool);
        el.disabled=!build || !available.ok;
        const limit=el.querySelector?.('[data-limit]');
        if(limit) {
          limit.hidden=!attempt || (available.cap==null && available.ok);
          const heavyLocked=tool==='heavyCannon' && /locked/i.test(available.reason);
          setText(limit,heavyLocked?'Heavy skill needed':available.cap!=null?
            (available.cap===0?'Foundry needed':available.count+'/'+available.cap+(tool==='cannon'||tool==='heavyCannon'?' shared':'')):
            available.ok?'':tool==='upgrade'?'Stonecraft needed':tool==='trap'?'Field Traps needed':'Locked');
        }
        // Preserve original aria-label while appending actionable limitations.
        if(!el.dataset.baseLabel)el.dataset.baseLabel=el.getAttribute('aria-label')||tool;
        el.title=available.reason||((tool==='cannon'||tool==='heavyCannon')&&attempt?'Standard and heavy cannons share one capacity limit.':'');
        el.setAttribute('aria-label',el.dataset.baseLabel+(available.reason?' — '+available.reason:''));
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
    setDisabled(controls.ready, hub ? !campaign.canStart() : !finished && (game.paused || !['intro','build','lost'].includes(game.phase)));
    if (controls.ready) setText(controls.ready, finished ? 'War Table' : game.phase === 'intro' ? 'Begin' : game.phase === 'lost' ? 'Try again' : game.phase === 'build' ? 'Defend' : 'Defending');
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

  for (const tool of BUILD_TOOLS) controls[tool]?.addEventListener('click', () => { game.setTool(tool); syncHud(); });
  controls.difficulty?.addEventListener('change', () => {
    if(game.setDifficulty(controls.difficulty.value))campaign.setDifficulty(game.difficulty);
    syncHud();
  });
  controls.mode?.addEventListener('change',()=>{
    if(game.phase !== 'intro')return;
    mode=controls.mode.value==='campaign'?'campaign':'arcade';
    if(mode==='campaign') { game.setMission(null); campaign.setDifficulty(game.difficulty); campaign.showHub(); }
    else { game.setMission(null); campaign.hide(); loadRecord(); }
    syncHud();
  });
  controls.map?.addEventListener('change', () => { game.setMap(controls.map.value); syncHud(); });
  controls.piece?.addEventListener('click', () => { game.cyclePiece(); syncHud(); });
  controls.undo?.addEventListener('click', () => { game.undo(); cursor = null; syncHud(); });
  controls.rotate?.addEventListener('click', () => { game.rotate(); syncHud(); });
  controls.ready?.addEventListener('click', () => { advance(); cursor = null; syncHud(); });
  controls.pause?.addEventListener('click', () => { game.togglePause(); syncHud(); });
  controls.restart?.addEventListener('click', () => { restart(); syncHud(); });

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
      if (game.phase === 'intro' || game.phase === 'lost' || game.phase==='won') advance();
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
    else if (event.key === '0') game.setTool('heavyCannon');
    else if (event.key.toLowerCase() === 'c') game.cyclePiece();
    else if (event.key.toLowerCase() === 'u') game.undo();
    else if (event.key.toLowerCase() === 'r') game.rotate();
    else if (event.key === 'Escape' || event.key.toLowerCase() === 'p') game.togglePause();
    else if (event.key === 'Enter' || event.key === ' ') advance();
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
