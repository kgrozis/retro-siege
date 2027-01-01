// Independent headless simulation. Exercises the actual game script with a minimal
// DOM and canvas facade; it does NOT substitute for a real Safari visual test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const campaignSource = fs.readFileSync(path.join(__dirname, '../src/campaign.js'), 'utf8');
const campaignUISource = fs.readFileSync(path.join(__dirname, '../src/campaign-ui.js'), 'utf8');
const modelSource = fs.readFileSync(path.join(__dirname, '../src/model.js'), 'utf8');
const renderSource = fs.readFileSync(path.join(__dirname, '../src/render.js'), 'utf8');
const gameSource = fs.readFileSync(path.join(__dirname, '../src/game.js'), 'utf8');
const elements = new Map();
const contexts = [];
const children = new Map();
// Simulate a downscaled, offset phone canvas rather than a 1:1 desktop surface.
const viewport = {left:22,top:52,width:480,height:270};
function makeElement(id) {
  const handlers = new Map();
  const attrs = new Map();
  const classes = new Set();
  const e = {
    id, textContent: '', innerHTML: '', value: '', disabled: false, hidden: false, width: 960, height: 540,
    clientWidth:960,clientHeight:540,offsetWidth:960,offsetHeight:540, style:{},dataset:{},
    classList: {
      add:(...x)=>x.forEach(v=>classes.add(v)), remove:(...x)=>x.forEach(v=>classes.delete(v)),
      contains:x=>classes.has(x), toggle:(x,force)=>{const v=force??!classes.has(x);v?classes.add(x):classes.delete(x);return v;}
    },
    setAttribute:(k,v)=>attrs.set(k,String(v)), getAttribute:k=>attrs.get(k)??null,
    removeAttribute:k=>attrs.delete(k), focus(){}, blur(){}, appendChild(){}, remove(){},
    querySelector:selector=>{const key=id+':'+selector;if(!children.has(key))children.set(key,{textContent:'',style:{},dataset:{},setAttribute(){}});return children.get(key);},
    getBoundingClientRect:()=>({x:viewport.left,y:viewport.top,...viewport,right:viewport.left+viewport.width,bottom:viewport.top+viewport.height}),
    setPointerCapture(){},releasePointerCapture(){},hasPointerCapture(){return true;},
    addEventListener:(type,fn)=>{let list=handlers.get(type);if(!list)handlers.set(type,list=[]);list.push(fn);},
    removeEventListener:(type,fn)=>{handlers.set(type,(handlers.get(type)||[]).filter(x=>x!==fn));},
    dispatchEvent(event){event.target??=e;event.currentTarget=e;event.preventDefault??=()=>{};event.stopPropagation??=()=>{}; for(const fn of handlers.get(event.type)||[])fn(event);return true;},
    click(){if(!e.disabled)e.dispatchEvent({type:'click'});},
    getContext:()=>{
      const gradient={addColorStop(){}};
      const context=new Proxy({
        canvas:e,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
        createPattern:()=>({}), measureText:t=>({width:String(t).length*8}), getImageData:()=>({data:new Uint8ClampedArray(4)}),
        isPointInPath:()=>false,
      },{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
      contexts.push(context);return context;
    },
  };
  return e;
}
function el(id) { if(!elements.has(id)) elements.set(id,makeElement(id));return elements.get(id); }
const win=makeElement('window'), doc=makeElement('document');
Object.assign(doc,{
  getElementById:el, querySelector:s=>el(s.replace(/^#/,'')), querySelectorAll:()=>[],
  createElement:t=>{const e=makeElement(t);let elementId='';e.tagName=t.toUpperCase();
    Object.defineProperty(e,'id',{get:()=>elementId,set:value=>{elementId=value;elements.set(value,e);}});return e;}, body:el('body'),documentElement:el('html'), visibilityState:'visible',hidden:false,readyState:'complete'
});
let now=0, id=0, scheduled=new Map(); const storage=new Map();
let confirmDecision=true, confirmMessages=[];
let audioConstructed=0,audioResumed=0,audioStarted=0;
class FakeAudio {
  constructor(){audioConstructed++;this.currentTime=0;this.sampleRate=22050;this.destination={};this.state='suspended';}
  resume(){audioResumed++;this.state='running';return Promise.resolve();}
  createGain(){const gain={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}};return {gain,connect(){},disconnect(){}};}
  createOscillator(){const frequency={setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};return {frequency,connect(){},disconnect(){},start(){audioStarted++;},stop(){}};}
  createBuffer(_channels,length){return {getChannelData:()=>new Float32Array(length)};}
  createBufferSource(){return {connect(){},disconnect(){},start(){audioStarted++;},stop(){}};}
  createBiquadFilter(){return {frequency:{value:0,setValueAtTime(){}},Q:{value:0},connect(){},disconnect(){}};}
}
const sandbox={
  console, document:doc, confirm:message=>{confirmMessages.push(message);return confirmDecision;}, navigator:{maxTouchPoints:1}, performance:{now:()=>now},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
  sessionStorage:{getItem:()=>null,setItem(){}}, devicePixelRatio:2, innerWidth:960,innerHeight:540,
  matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){}}),
  requestAnimationFrame:fn=>{const n=++id;scheduled.set(n,fn);return n;}, cancelAnimationFrame:n=>scheduled.delete(n),
  setTimeout:fn=>++id, clearTimeout(){},setInterval:fn=>++id,clearInterval(){},
  addEventListener:win.addEventListener,removeEventListener:win.removeEventListener, 
  ResizeObserver: class{observe(){}disconnect(){}},
  Math:Object.assign(Object.create(Math),{random:()=>.35}), Date, Float32Array, Uint8ClampedArray, AudioContext:FakeAudio,webkitAudioContext:FakeAudio,
};
sandbox.window=sandbox; sandbox.self=sandbox; sandbox.globalThis=sandbox;
vm.createContext(sandbox);
const stripModule = code => code.replace(/^import\s+[\s\S]*?;\s*$/gm, '').replace(/^export\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?\s*$/gm,'').replace(/^export /gm, '');
const progressionExports='CLASSIC_MAP_IDS,CAMPAIGN_MAPS,KINGDOMS,MISSIONS,SKILLS,BASE_UNLOCKS,createProfile,availablePoints,missionUnlocked,skillAvailability,buySkill,resetSkills,unlockSnapshot,recordMissionResult,parseProfile,serializeProfile,missionObjectiveLabel';
vm.runInContext('const {'+progressionExports+'}=(()=>{\n'+stripModule(campaignSource)+'\nreturn {'+progressionExports+'};})();',sandbox,{filename:'src/campaign.js'});
vm.runInContext('const {mountCampaignUI}=(()=>{\n'+stripModule(campaignUISource)+'\nreturn {mountCampaignUI};})();',sandbox,{filename:'src/campaign-ui.js'});
vm.runInContext(stripModule(modelSource), sandbox, { filename: 'src/model.js' });
vm.runInContext(stripModule(renderSource), sandbox, { filename: 'src/render.js' });
vm.runInContext(stripModule(gameSource), sandbox, { filename: 'src/game.js' });
doc.dispatchEvent({type:'DOMContentLoaded'});
// Observe the real model used by actual DOM handlers without shipping a debug API.
vm.runInContext(`
  const qaAdvance = SiegeGame.prototype.advance;
  SiegeGame.prototype.advance = function(...args) {
    globalThis.__qaGame = this;
    return qaAdvance.apply(this,args);
  };
`,sandbox);
// Verify that the footprint icon CSS matches every normalized model orientation,
// not merely that each piece has some CSS rule.
const modelFootprints = JSON.parse(vm.runInContext(`JSON.stringify(WALL_PIECES.flatMap(piece =>
  Array.from({length: WALL_SHAPES[piece].rotations}, (_,turn) => ({
    piece, turn, cells: wallOffsets(piece,turn).map(([x,y])=>y*3+x+1).sort((a,b)=>a-b)
  }))))`,sandbox));
const previewStyles = fs.readFileSync(path.join(__dirname, '../styles.css'),'utf8');
for (const footprint of modelFootprints) {
  const selectorLines = previewStyles.split('\n').filter(line => line.startsWith(`#piece[data-shape="${footprint.piece}"]`));
  const line = selectorLines.find(line => line.includes(`[data-rotation="${footprint.turn}"]`) || !line.includes('[data-rotation='));
  assert.ok(line,`Missing miniature footprint for ${footprint.piece} turn ${footprint.turn}`);
  const cells = [...line.matchAll(/:nth-child\((\d+)\)/g)].map(match=>Number(match[1])).sort((a,b)=>a-b);
  assert.deepEqual(cells,footprint.cells,`Incorrect preview footprint for ${footprint.piece} turn ${footprint.turn}`);
}
console.log('✓ All 17 normalized shape/turn combinations match miniature CSS preview');
function tick(seconds=1){const steps=Math.round(seconds*60);for(let i=0;i<steps;i++){now+=1000/60;const next=scheduled;scheduled=new Map();for(const fn of next.values())fn(now);}}
function touch(type,x,y,id=1){
  el('battlefield').dispatchEvent({type,clientX:viewport.left+x*viewport.width/960,
    clientY:viewport.top+y*viewport.height/540,pointerId:id,pointerType:'touch',
    button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1,isPrimary:id===1});
}
function point(x,y){touch('pointerdown',x,y);touch('pointerup',x,y);}
function drag(x1,y1,x2,y2){touch('pointerdown',x1,y1);touch('pointermove',x2,y2);touch('pointerup',x2,y2);}
function hud(){return Object.fromEntries(['phase','wallet','score','fort','hint','wave','timer','highscore'].map(k=>[k,el(k).textContent]));}
tick(.2);
assert(contexts.length>0,'A canvas context initialized');
console.log('Initial HUD',hud());
// Verify the actual DOM-to-game touch/control wiring with deterministic screen coordinates.
assert.equal(hud().phase, 'READY');
assert.equal(hud().wallet, '180');
assert.equal(el('difficulty').value,'normal','Default intro difficulty');
assert.equal(el('map').value,'harbor','Harbor Watch remains default map.');
assert.equal(el('threat').hidden,true,'Threat indicator hidden outside battle.');
assert.equal(audioConstructed,0,'AudioContext created only following a player gesture.');
assert.equal(audioStarted,0,'No audio plays before explicit opt-in.');
el('sound').click();
assert.equal(audioConstructed,1);
assert.equal(audioResumed,1);
assert.equal(el('sound').getAttribute('aria-pressed'),'true');
assert.equal(el('sound').querySelector('[data-sound-label]').textContent,'Sound on');
assert.ok(audioStarted>0,'Opt-in gesture plays a procedural effect via audio facade.');
const audioAfterOptIn=audioStarted;
el('sound').click();
assert.equal(el('sound').getAttribute('aria-pressed'),'false');
assert.equal(el('sound').querySelector('[data-sound-label]').textContent,'Sound off');
assert.equal(audioStarted,audioAfterOptIn,'Muting creates no new audio.');
assert.equal(el('difficultyPanel').hidden,false);
assert.equal(el('intelPanel').hidden,false,'Upcoming fleet intel displayed before battle');
assert.match(el('intel').textContent,/Wave 1[\s\S]*5 ships/);
assert.equal(el('target').hidden,true);
tick(2); assert.equal(hud().timer, '0:36', 'Intro clock does not run');
el('ready').click();
assert.equal(hud().phase, 'BUILD');
assert.equal(hud().timer, '0:36');
const liveGame = sandbox.__qaGame;
assert.ok(liveGame,'Actual mounted game instance captured via Begin');
assert.equal(el('difficulty').disabled,true,'Difficulty cannot change during planning');
assert.equal(el('map').disabled,true,'Battlefield cannot change during planning');
assert.equal(el('difficultyPanel').hidden,true);
assert.equal(el('intelPanel').hidden,false);
point(315, 105); // empty inland cells
assert.equal(hud().wallet, '160', 'Touch wall pair placement spends gold');
point(900, 120);
assert.equal(hud().wallet, '160', 'Sea placement rejected without spending');
el('rotate').click();
assert.match(el('rotate').getAttribute('aria-label'), /vertical/);
point(375,105);
assert.equal(hud().wallet, '140', 'Rotated wall pair placement');
el('cannon').click();
point(375, 225);
assert.equal(hud().wallet, '85', 'Touch cannon placement spends correct gold');
el('repair').click();
point(165, 255);
assert.equal(hud().wallet, '85', 'Undamaged keep repair does not charge');
el('pause').click(); assert.equal(hud().phase, 'PAUSED');
const pausedTimer=hud().timer;tick(3);assert.equal(hud().timer,pausedTimer,'Pause stops simulation time');
el('pause').click(); assert.equal(hud().phase,'BUILD');
el('ready').click(); assert.equal(hud().phase,'DEFEND');
assert.equal(el('wall').disabled,true,'Construction disabled during battle');
assert.equal(el('intelPanel').hidden,true,'Scout panel hides during combat');
assert.equal(el('target').hidden,false,'Combat target status is visible');
assert.equal(el('threat').hidden,false,'Live threat indicator visible in combat');
assert.match(el('target').textContent,/Tap enemy to aim/);
const launched = [];
const actualFire = liveGame.fire;
liveGame.fire = function(...args){if(args[4])launched.push(args[2].id);return actualFire.apply(this,args);};
tick(4);
assert.ok(liveGame.enemies.length > 0,'Enemies exist during idle combat');
assert.match(el('threat').textContent,/\d+ ships.*\d+ infantry/);
assert.equal(audioStarted,audioAfterOptIn,'Muted combat remains silent.');
assert.equal(liveGame.target,null,'No automatic target acquisition');
assert.equal(launched.length,0,'No friendly shots before an explicit enemy tap');
const first = liveGame.enemies.find(enemy=>enemy.x>0&&enemy.x<960&&enemy.hp>0);
assert.ok(first,'Visible enemy available for direct touch selection');
touch('pointerdown',first.x,first.y);touch('pointercancel',first.x,first.y);
assert.equal(liveGame.target,null,'Cancelled combat touch does not target');
drag(first.x,first.y,first.x-110,first.y);
assert.equal(liveGame.target,null,'Combat drag is not a completed targeting tap');
point(first.x,first.y);
assert.equal(liveGame.target,first.id,'Tap locks exactly the touched enemy');
assert.match(el('target').textContent,/Scout.*Locked/);
tick(.25);
assert.ok(launched.length>0,'Eligible guns fire when target explicitly selected');
assert.ok(launched.every(id=>id===first.id),'All launched weapons target the selected enemy only');
// Deterministically remove the selected enemy while other ships remain/arrive;
// verify touch lock invalidation does not automatically switch to another ship.
liveGame.damageEnemy(first,10000);
const shotsWhenLost=launched.length;
tick(4);
assert.ok(liveGame.enemies.some(enemy=>enemy.hp>0),'Another enemy exists after target loss');
assert.equal(liveGame.target,null,'Lost target does not auto-switch');
assert.equal(launched.length,shotsWhenLost,'No new friendly shots after losing target');
assert.match(el('target').textContent,/Tap enemy to aim/);
const second=liveGame.enemies.find(enemy=>enemy.hp>0&&enemy.x<960&&enemy.x>0);
assert.ok(second,'Second enemy visible');
point(second.x,second.y);
assert.equal(liveGame.target,second.id,'Explicit retap locks another enemy');
point(80,70);
assert.equal(liveGame.target,null,'Empty tap clears aim');
assert.notEqual(hud().timer,'0:48','Combat clock advances');
doc.hidden=true;doc.dispatchEvent({type:'visibilitychange'});assert.equal(hud().phase,'PAUSED');
doc.hidden=false;doc.dispatchEvent({type:'visibilitychange'});el('pause').click();assert.equal(hud().phase,'DEFEND');
tick(48);
assert.ok(hud().wave!=='1' || hud().phase==='GAME OVER', 'Combat advances wave or ends game');
assert.ok(liveGame.lastReport,'Battle completion creates a report');
assert.equal(el('reportPanel').hidden,false,'Battle report visible after completion');
assert.match(el('report').textContent,/Ships sunk:.*Infantry defeated:/);
assert.match(el('report').textContent,/Damage taken:/);
assert.match(el('report').textContent,/Gold earned:/);
el('restart').click(); assert.equal(hud().phase,'READY');assert.equal(hud().wallet,'180');assert.equal(hud().fort,'100%');
console.log('✓ Simulated touch construction, manual target-only fire, no auto-switch, report, pause, visibility and restart verified');

// v0.2 regression: use a second viewport geometry to check actual pointer mapping
// after rotation/resizing. Verify the new controls, invalid placement, and undo.
viewport.left=8; viewport.top=84; viewport.width=336; viewport.height=189;
el('difficulty').value='easy';
el('difficulty').dispatchEvent({type:'change'});
assert.equal(liveGame.difficulty,'easy','Touch-friendly intro difficulty selection');
el('ready').click();
assert.equal(hud().phase,'BUILD');
const startingGold=Number(hud().wallet);
assert.equal(el('undo').disabled,true,'Undo starts disabled on a fresh build');
touch('pointerdown',315,105); touch('pointermove',345,135); touch('pointercancel',345,135);
assert.equal(Number(hud().wallet),startingGold,'Cancelled drag does not spend gold');
drag(315,105,315,105);
assert.equal(Number(hud().wallet),startingGold-20,'Wall placed at reduced touch scale');
assert.equal(el('undo').disabled,false,'Undo becomes available after valid action');
point(900,150);
assert.equal(Number(hud().wallet),startingGold-20,'Denied placement does not charge or invalidate previous undo');
el('undo').click();
assert.equal(Number(hud().wallet),startingGold,'Undo refunds the most recent valid construction');
assert.equal(el('undo').disabled,true,'Undo history exhausted');
el('piece').click();
assert.equal(el('rotate').disabled,false,'Corner shape is rotatable');
el('rotate').click();
point(315,105);
assert.equal(Number(hud().wallet),startingGold-30,'Corner wall piece costs 30 gold');
el('undo').click();
assert.equal(Number(hud().wallet),startingGold,'Undo refunds all corner cells');
el('piece').click();
assert.equal(el('rotate').disabled,true,'Single tile does not need orientation');
point(315,105);
assert.equal(Number(hud().wallet),startingGold-10,'Single wall costs 10 gold');
el('undo').click();
// Cycle the additional five original footprints; validate visible cost/rotation
// and actual touch placement + complete undo on each.
for (const [shape,cost,rotatable] of [
  ['straight3',30,true],['square',40,false],['junction',40,true],
  ['stagger',40,true],['cross',50,false]
]) {
  el('piece').click();
  assert.equal(el('piece').getAttribute('data-shape'),shape);
  assert.equal(el('piece').querySelector('[data-cost]').textContent,cost+'g');
  assert.equal(el('piece').getAttribute('data-rotation'),'0');
  assert.equal(el('rotate').disabled,!rotatable);
  if(rotatable){
    el('rotate').click();
    assert.equal(el('piece').getAttribute('data-rotation'),'1','Mini preview reflects rotation');
  }
  point(315,105);
  assert.equal(Number(hud().wallet),startingGold-cost,`${shape} exact footprint price`);
  el('undo').click();
  assert.equal(Number(hud().wallet),startingGold,`${shape} complete touch undo`);
}
el('piece').click();
assert.equal(el('piece').getAttribute('data-shape'),'pair');
assert.equal(el('rotate').disabled,false,'Pair restored');
el('tower').click();
point(375,225);
const towerSpent=startingGold-Number(hud().wallet);
assert.equal(towerSpent,40,'Archer tower is constructed by touch for 40 gold');
point(375,225);
assert.equal(Number(hud().wallet),startingGold-towerSpent,'Overlap rejected without charging');
el('undo').click();
assert.equal(Number(hud().wallet),startingGold,'Undo removes tower and refunds gold');
point(375,225);
assert.equal(Number(hud().wallet),startingGold-towerSpent,'Tower can be rebuilt on the freed tile');
el('undo').click();
for (const [tool,cost,type] of [['gate',25,'gate'],['mortar',75,'mortar'],['trap',20,'trap']]) {
  el(tool).click();
  assert.equal(el(tool).getAttribute('aria-pressed'),'true');
  point(375,225);
  assert.equal(Number(hud().wallet),startingGold-cost,`${tool} touch placement exact cost`);
  assert.equal(liveGame.structures.get('12,7').type,type);
  if(tool==='gate'){
    const gate=liveGame.structures.get('12,7');
    assert.equal(gate.open,false,'New gate starts closed.');
    el('toggleGate').click();
    assert.equal(el('toggleGate').getAttribute('aria-pressed'),'true');
    point(375,225);
    assert.equal(gate.open,true,'Tap existing gate in Gate Switch tool opens it.');
    assert.equal(Number(hud().wallet),startingGold-cost,'Gate switch is free.');
    point(375,225);
    assert.equal(gate.open,false,'Second tap closes gate.');
    el('undo').click();
    assert.equal(gate.open,true,'Undo restores previous open state.');
    el('undo').click();
    assert.equal(gate.open,false,'Undo restores exact original closed state.');
    assert.equal(Number(hud().wallet),startingGold-cost,'Gate toggle undo has no gold effect.');
  }
  el('undo').click();
  assert.equal(Number(hud().wallet),startingGold,`${tool} touch undo refunds gold`);
  assert.equal(liveGame.structures.has('12,7'),false);
}
el('upgrade').click();
point(285,165); // original regular wall in grid cell 9,5
assert.equal(Number(hud().wallet),startingGold-15,'Upgrade touch action charges 15g');
assert.equal(liveGame.structures.get('9,5').type,'fortified');
el('undo').click();
assert.equal(Number(hud().wallet),startingGold);
assert.equal(liveGame.structures.get('9,5').type,'wall');
el('ready').click();
assert.equal(hud().phase,'DEFEND');
assert.equal(el('undo').disabled,true,'Cannot undo during battle');
assert.equal(el('tower').disabled,true,'Tower placement disabled during battle');
for(const tool of ['gate','toggleGate','upgrade','mortar','trap','heavyCannon']) assert.equal(el(tool).disabled,true,`${tool} disabled during battle`);
el('restart').click();
assert.equal(hud().phase,'READY');
assert.equal(Number(hud().wallet),startingGold);
assert.equal(el('difficulty').value,'easy','Chosen difficulty retained on restart');
assert.equal(el('difficulty').disabled,false);
assert.equal(el('difficultyPanel').hidden,false,'Difficulty visible on restart');

// Verify difficulty-specific high-score localStorage isolation (closes RELEASE_CHECKLIST gap).
storage.clear();
el('difficulty').value='normal'; el('difficulty').dispatchEvent({type:'change'});
el('ready').click();
liveGame.score=420; tick(.2);
assert.equal(storage.get('retro-siege.highscore.v1'),'420','Normal saves to legacy highscore key');
assert.equal(hud().highscore,'420');
el('restart').click();
el('difficulty').value='easy'; el('difficulty').dispatchEvent({type:'change'});
tick(.2);
assert.equal(hud().highscore,'0','Easy does not inherit Normal highscore');
el('ready').click();
liveGame.score=150; tick(.2);
assert.equal(storage.get('retro-siege.highscore.v1.easy'),'150','Easy saves to isolated key');
assert.equal(storage.get('retro-siege.highscore.v1'),'420','Normal highscore remains intact');
el('restart').click();
el('difficulty').value='hard'; el('difficulty').dispatchEvent({type:'change'});
tick(.2);
assert.equal(hud().highscore,'0','Hard highscore starts independent');
el('difficulty').value='normal'; el('difficulty').dispatchEvent({type:'change'});
tick(.2);
assert.equal(hud().highscore,'420','Switching back restores Normal highscore');

// Verify desktop mouse hover updates preview hint without pressing, and keys 5-8 map v0.3 tools.
el('ready').click();
el('battlefield').dispatchEvent({type:'pointermove',clientX:viewport.left+315*viewport.width/960,clientY:viewport.top+105*viewport.height/540,pointerId:9,pointerType:'mouse'});
tick(.2);
assert.match(hud().hint,/20 gold — Place pair\./,'Mouse hover updates hint preview');
for (const [key,tool] of [['5','gate'],['6','upgrade'],['7','mortar'],['8','trap'],['9','toggleGate'],['0','heavyCannon']]) {
  doc.dispatchEvent({type:'keydown',key});
  assert.equal(liveGame.tool,tool,`Key ${key} selects ${tool}`);
}
el('restart').click();
// v0.4 map selection is intro-only and isolated by both map and difficulty.
assert.equal(el('map').disabled,false);
for(const [map,label] of [['cape','Cinder Cape'],['inlet','Moonbreak Inlet']]){
  el('map').value=map;el('map').dispatchEvent({type:'change'});
  assert.equal(liveGame.mapId,map);
  assert.match(el('intel').textContent,new RegExp(label));
  assert.equal(hud().highscore,'0','New map starts with isolated high score.');
  el('ready').click();assert.equal(el('map').disabled,true);
  liveGame.score=240;tick(.2);
  assert.equal(storage.get('retro-siege.highscore.v1.'+map),'240');
  el('restart').click();assert.equal(el('map').value,map,'Chosen battlefield retained on restart.');
}
el('map').value='harbor';el('map').dispatchEvent({type:'change'});tick(.2);
assert.equal(hud().highscore,'420','Switching back restores Harbor Watch highscore.');
console.log('✓ v0.4 scaled touch wall and construction regressions, gate toggle/undo, map and difficulty selection/score isolation, threat indicator, audio opt-in/mute, hover, hotkeys 5-0, cancellation, and combat lockout verified');

// v0.5.2 actual scaled touch fire control. Give a deterministic build budget
// to exercise two mortars, a heavy gun and an archer tower in the same battle.
el('ready').click();
liveGame.coins=400;tick(.2);
el('heavyCannon').click();
assert.equal(el('heavyCannon').getAttribute('aria-pressed'),'true');
assert.equal(el('weaponDetails').hidden,false);
assert.match(el('weaponDetails').textContent,/Damage \d+.*Range \d+.*Manual lock/);
point(375,225);
assert.equal(liveGame.structures.get('12,7').type,'heavyCannon');
assert.equal(Number(hud().wallet),315);
el('undo').click();assert.equal(Number(hud().wallet),400);
point(375,225);
el('mortar').click();point(375,285);point(345,285);
assert.equal(Number(hud().wallet),165);
el('tower').click();point(375,345);
assert.match(el('weaponDetails').textContent,/1 archer.*Auto infantry/);
assert.equal(Number(hud().wallet),125);
el('ready').click();
assert.equal(el('weaponDetails').hidden,true);
assert.equal(el('mortarStatus').hidden,false);
assert.match(el('mortarStatus').textContent,/0\/2 ready.*Tap a ship/);
liveGame.spawnQueue.length=0;
const shipA=liveGame.spawn('scout',620,100);
const shipB=liveGame.spawn('scout',650,415);
shipA.hp=shipA.maxHp=1000; // keep target afloat across slow, untimed repeat taps
const infantry=liveGame.spawn('troop',400,345);
const fireLog=[];
const baseFire=liveGame.fire;
liveGame.fire=function(...args){if(args[4])fireLog.push({id:args[2].id,kind:args[5]});return baseFire.apply(this,args);};
tick(.1);
assert.equal(liveGame.target,null,'Archer automation must not create a cannon lock');
assert.ok(fireLog.some(shot=>shot.kind==='arrow'&&shot.id===infantry.id),'Tower auto-fires on in-range hostile infantry');
assert.ok(fireLog.every(shot=>shot.kind==='arrow'&&shot.id===infantry.id),'No ship shots or mortar fire while no explicit lock');
point(shipA.x,shipA.y);
assert.equal(liveGame.target,shipA.id);
assert.match(el('mortarStatus').textContent,/2\/2 ready.*Tap same ship again/);
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,0,'First tap locks only');
tick(1.1); // deliberately exceed any ordinary double-tap interval; lock remains.
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,0,'Mortars do not repeat by the simulation clock');
assert.ok(fireLog.some(shot=>shot.kind!=='arrow'&&shot.kind!=='mortar'&&shot.id===shipA.id),'Cannons follow explicit ship lock');
assert.ok(fireLog.every(shot=>shot.kind==='arrow'||shot.id===shipA.id),'Cannons target only the selected ship');
touch('pointerdown',shipA.x,shipA.y);touch('pointercancel',shipA.x,shipA.y);
drag(shipA.x,shipA.y,shipA.x-100,shipA.y);
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,0,'Cancelled and dragged repeat taps never fire');
point(shipA.x,shipA.y);
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,1,'Repeat tap fires exactly one mortar');
assert.match(el('mortarStatus').textContent,/1\/2 ready/);
point(shipA.x,shipA.y);
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,2,'Next repeat tap fires the other ready mortar');
assert.match(el('mortarStatus').textContent,/0\/2 ready.*reloading/i);
point(shipA.x,shipA.y);
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,2,'Both cooling: repeated tap cannot fire');
point(shipB.x,shipB.y);
assert.equal(liveGame.target,shipB.id);
assert.equal(fireLog.filter(shot=>shot.kind==='mortar').length,2,'Switching ship locks without firing a mortar');
point(80,70);assert.equal(liveGame.target,null);
liveGame.fire=baseFire;
el('restart').click();
assert.equal(el('mortarStatus').hidden,true);
console.log('✓ v0.5.2 touch repeat-tap mortars, independent auto-archers, heavyweight cannon price/undo and live readiness/range verified');

// v0.5 campaign DOM: enter war table, pick first mission, earn stars,
// save only terminal successes, confirm purchases/respec, and isolate difficulty.
assert.equal(el('mode').value,'arcade','Classic Arcade remains the default');
assert.equal(el('campaignHub').hidden,true);
el('mode').value='campaign';el('mode').dispatchEvent({type:'change'});
assert.equal(el('campaignHub').hidden,false);
assert.equal(el('canvasViewport').hidden,true);
assert.equal(el('mapSetting').hidden,true);
assert.equal(el('mission-beacon').disabled,false);
assert.equal(el('mission-cinder').disabled,true);
assert.match(el('campaignProgress').textContent,/0\/12 missions/);
el('skillsTab').click();assert.equal(el('campaignSkillView').hidden,false);
assert.equal(el('skill-gunnery-1').disabled,true);
assert.equal(el('skill-gunnery-heavy').disabled,true,'Heavy skill requires Gun Battery first');
assert.match(el('skill-gunnery-heavy').textContent,/Requires Gun Battery/);
el('missionsTab').click();
el('ready').click();
assert.equal(hud().phase,'BUILD');
assert.equal(el('campaignHub').hidden,true);
assert.equal(el('objectiveStatus').hidden,false);
assert.match(el('objectiveStatus').textContent,/Stage 1\/1/);
assert.equal(liveGame.campaignMission.id,'beacon');
assert.equal(el('cannon').disabled,true,'Starter cannons count against base limit');
assert.equal(el('cannon').querySelector('[data-limit]').textContent,'2/2 shared');
assert.equal(el('heavyCannon').disabled,true,'Campaign heavy cannon initially locked');
assert.match(el('heavyCannon').querySelector('[data-limit]').textContent,/Heavy.*needed/);
assert.equal(el('mortar').disabled,true,'Mortars are skill-locked');
assert.equal(el('trap').disabled,true);
assert.equal(el('upgrade').disabled,true);
assert.equal(el('tower').disabled,false);
assert.equal(el('mode').disabled,true);
assert.equal(storage.has('retro-siege.campaign.v1.normal'),false,'Starting mission does not save battle');
el('ready').click();tick(2);
assert.equal(liveGame.target,null,'Campaign weapons do not acquire targets automatically');
const campaignEnemy=liveGame.enemies.find(e=>e.x>0&&e.x<960&&e.hp>0);
if(campaignEnemy){point(campaignEnemy.x,campaignEnemy.y);assert.equal(liveGame.target,campaignEnemy.id);}
liveGame.missionProgress.shipsSunk=3;liveGame.missionProgress.wavesCleared=1;
liveGame.score=9999;liveGame.finishMission(true,'Mission won.');tick(.2);
assert.equal(hud().phase,'VICTORY');
assert.equal(el('campaignResult').hidden,false);
assert.equal(el('missionResultStars').textContent,'★★★');
assert.match(el('missionResultReward').textContent,/\+3 skill points/);
assert.equal(storage.get('retro-siege.highscore.v1'),'420','Campaign must not change Arcade records');
const campaignKey='retro-siege.campaign.v1.normal';
const firstSave=JSON.parse(storage.get(campaignKey));
assert.equal(firstSave.stars.beacon,3);
tick(.5);assert.equal(storage.get(campaignKey),JSON.stringify(firstSave),'Terminal HUD is idempotent');
el('ready').click();
assert.equal(hud().phase,'READY');
assert.equal(el('mission-cinder').disabled,false,'Next mission unlocks');
assert.match(el('missionName').textContent,/Cinder Crossing/);
assert.equal(el('mission-moonbreak').disabled,true);
el('skillsTab').click();
assert.equal(el('skill-gunnery-1').disabled,false);
assert.equal(el('skill-gunnery-2').disabled,true,'Prerequisite enforced');
confirmDecision=false;el('skill-gunnery-1').click();
assert.deepEqual(JSON.parse(storage.get(campaignKey)).skills,[],'Cancelled purchase spends nothing');
confirmDecision=true;el('skill-gunnery-1').click();
assert.deepEqual(JSON.parse(storage.get(campaignKey)).skills,['gunnery-1']);
assert.match(el('skillPoints').textContent,/2 available/);
assert.equal(el('skill-gunnery-2').disabled,true,'Insufficient points enforced');
confirmDecision=false;el('respec').click();assert.deepEqual(JSON.parse(storage.get(campaignKey)).skills,['gunnery-1']);
confirmDecision=true;el('respec').click();assert.deepEqual(JSON.parse(storage.get(campaignKey)).skills,[]);
assert.equal(JSON.parse(storage.get(campaignKey)).stars.beacon,3,'Respec preserves mission progression');
el('skill-gunnery-1').click();
assert.equal(el('skill-gunnery-heavy').disabled,false);
el('skill-gunnery-heavy').click();
assert.deepEqual(JSON.parse(storage.get(campaignKey)).skills,['gunnery-1','gunnery-heavy']);
el('missionsTab').click();el('ready').click();
assert.equal(liveGame.campaignMission.id,'cinder');
assert.equal(el('cannon').disabled,false,'Purchased cap increases next mission');
assert.equal(el('cannon').querySelector('[data-limit]').textContent,'2/3 shared');
assert.equal(el('heavyCannon').disabled,false,'Heavy skill enables construction next mission');
assert.equal(el('heavyCannon').querySelector('[data-limit]').textContent,'2/3 shared');
el('heavyCannon').click();point(375,225);
assert.equal(el('heavyCannon').disabled,true,'Heavy placement fills shared cap');
assert.equal(el('cannon').disabled,true,'Standard cannons share this same cap');
assert.equal(el('cannon').querySelector('[data-limit]').textContent,'3/3 shared');
el('undo').click();assert.equal(el('heavyCannon').disabled,false);assert.equal(el('cannon').disabled,false);

confirmDecision=false;el('restart').click();assert.equal(hud().phase,'BUILD','Cancelled abandon retains battle');
confirmDecision=true;el('restart').click();assert.equal(hud().phase,'READY');
assert.equal(JSON.parse(storage.get(campaignKey)).stars.cinder,undefined,'Abandon never saves progress');
el('ready').click();liveGame.finishMission(false,'Fort fell.');tick(.2);
assert.equal(hud().phase,'GAME OVER');assert.equal(el('campaignResult').hidden,false);
assert.equal(el('missionResultStars').textContent,'☆☆☆');
assert.equal(JSON.parse(storage.get(campaignKey)).stars.cinder,undefined,'Loss never saves progress');
el('ready').click();el('difficulty').value='hard';el('difficulty').dispatchEvent({type:'change'});
assert.match(el('campaignProgress').textContent,/0\/12 missions/);
assert.equal(el('mission-cinder').disabled,true);
assert.equal(storage.has('retro-siege.campaign.v1.hard'),false);
el('difficulty').value='normal';el('difficulty').dispatchEvent({type:'change'});
assert.match(el('campaignProgress').textContent,/1\/12 missions/);
assert.match(el('campaignPoints').textContent,/0 skill points/);
// Recreate only the war-table UI from persisted storage to verify reload hydration.
const reloaded = vm.runInContext(`mountCampaignUI({doc:document,getStorage:()=>localStorage,confirm:()=>true,initialDifficulty:'normal'})`,sandbox);
reloaded.showHub({preferNext:true});
assert.equal(reloaded.profile.stars.beacon,3);
assert.equal(reloaded.unlocked.cannon,3);
assert.equal(reloaded.unlocked.heavyCannon,true);
assert.equal(reloaded.mission.id,'cinder');
el('mode').value='arcade';el('mode').dispatchEvent({type:'change'});
assert.equal(el('campaignHub').hidden,true);
assert.equal(liveGame.campaignMission,null);
assert.equal(hud().highscore,'420');
// Hydrate v0.5.0-era profile data (unchanged schema and key) with only legacy skill IDs.
storage.set('retro-siege.campaign.v1.easy',JSON.stringify({version:1,stars:{beacon:3,cinder:3},skills:['gunnery-1','watch-1']}));
const legacy = vm.runInContext(`mountCampaignUI({doc:document,getStorage:()=>localStorage,confirm:()=>true,initialDifficulty:'easy'})`,sandbox);
legacy.showHub();
assert.equal(legacy.profile.stars.beacon,3);
assert.equal(legacy.unlocked.cannon,3);
assert.equal(legacy.unlocked.tower,2);
assert.equal(legacy.unlocked.towerCrew,1);
assert.equal(legacy.unlocked.heavyCannon,false);
el('skillsTab').click();
el('skill-watch-range').click();el('skill-watch-reload').click();el('skill-watch-crew-2').click();
assert.equal(legacy.unlocked.towerRange,1.25);assert.equal(legacy.unlocked.towerReload,.8);assert.equal(legacy.unlocked.towerCrew,2);
assert.equal(legacy.profile.stars.cinder,3,'New skill purchases retain old progress');
console.log('✓ Campaign mode, mission gating, manual aim, shared cap, terminal reward, purchase/respec confirms, old-save migration, tower perks UI, save reload, loss/abandon and difficulty isolation verified');
