/**
 * Retro Siege — original procedural Canvas renderer.
 * Reads simulation state from model.js without mutating it.
 */
import { WIDTH, HEIGHT, CELL, FORT, rows, palette, shoreColumn, clamp, typeData, isInfantry, weaponStats, fortCell } from './model.js?v=0.3.2';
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
