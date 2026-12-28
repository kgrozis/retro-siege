// Independent headless simulation. Exercises the actual game script with a minimal
// DOM and canvas facade; it does NOT substitute for a real Safari visual test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../src/game.js'), 'utf8');
const elements = new Map();
const contexts = [];
function makeElement(id) {
  const handlers = new Map();
  const attrs = new Map();
  const classes = new Set();
  const e = {
    id, textContent: '', innerHTML: '', disabled: false, hidden: false, width: 960, height: 540,
    clientWidth:960,clientHeight:540,offsetWidth:960,offsetHeight:540, style:{},dataset:{},
    classList: {
      add:(...x)=>x.forEach(v=>classes.add(v)), remove:(...x)=>x.forEach(v=>classes.delete(v)),
      contains:x=>classes.has(x), toggle:(x,force)=>{const v=force??!classes.has(x);v?classes.add(x):classes.delete(x);return v;}
    },
    setAttribute:(k,v)=>attrs.set(k,String(v)), getAttribute:k=>attrs.get(k)??null,
    removeAttribute:k=>attrs.delete(k), focus(){}, blur(){}, appendChild(){}, remove(){},
    getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,right:960,bottom:540,width:960,height:540}),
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
  createElement:t=>makeElement(t), body:el('body'),documentElement:el('html'), visibilityState:'visible',hidden:false,readyState:'complete'
});
let now=0, id=0, scheduled=new Map(); const storage=new Map();
const sandbox={
  console, document:doc, navigator:{maxTouchPoints:1}, performance:{now:()=>now},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
  sessionStorage:{getItem:()=>null,setItem(){}}, devicePixelRatio:2, innerWidth:960,innerHeight:540,
  matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){}}),
  requestAnimationFrame:fn=>{const n=++id;scheduled.set(n,fn);return n;}, cancelAnimationFrame:n=>scheduled.delete(n),
  setTimeout:fn=>++id, clearTimeout(){},setInterval:fn=>++id,clearInterval(){},
  addEventListener:win.addEventListener,removeEventListener:win.removeEventListener, 
  ResizeObserver: class{observe(){}disconnect(){}},
  Math, Date, Float32Array, Uint8ClampedArray,
};
sandbox.window=sandbox; sandbox.self=sandbox; sandbox.globalThis=sandbox;
vm.createContext(sandbox);
vm.runInContext(source.replace(/^export /gm, ''),sandbox,{filename:'src/game.js'});
doc.dispatchEvent({type:'DOMContentLoaded'});
function tick(seconds=1){const steps=Math.round(seconds*60);for(let i=0;i<steps;i++){now+=1000/60;const next=scheduled;scheduled=new Map();for(const fn of next.values())fn(now);}}
function point(x,y){const b=el('battlefield');for(const type of ['pointerdown','pointerup'])b.dispatchEvent({type,clientX:x,clientY:y,pointerId:1,pointerType:'touch',button:0,buttons:type==='pointerdown'?1:0,isPrimary:true});}
function hud(){return Object.fromEntries(['phase','wallet','score','fort','hint','wave','timer','highscore'].map(k=>[k,el(k).textContent]));}
tick(.2);
assert(contexts.length>0,'A canvas context initialized');
console.log('Initial HUD',hud());
// Verify the actual DOM-to-game touch/control wiring with deterministic screen coordinates.
assert.equal(hud().phase, 'READY');
assert.equal(hud().wallet, '180');
tick(2); assert.equal(hud().timer, '0:36', 'Intro clock does not run');
el('ready').click();
assert.equal(hud().phase, 'BUILD');
assert.equal(hud().timer, '0:36');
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
tick(.45);point(925,270); tick(2);
assert.notEqual(hud().timer,'0:48','Combat clock advances');
doc.hidden=true;doc.dispatchEvent({type:'visibilitychange'});assert.equal(hud().phase,'PAUSED');
doc.hidden=false;doc.dispatchEvent({type:'visibilitychange'});el('pause').click();assert.equal(hud().phase,'DEFEND');
tick(48);
assert.ok(hud().wave!=='1' || hud().phase==='GAME OVER', 'Combat advances wave or ends game');
el('restart').click(); assert.equal(hud().phase,'READY');assert.equal(hud().wallet,'180');assert.equal(hud().fort,'100%');
console.log('✓ Simulated touch placement/rotation/rejection, gold, pause, combat, visibility and restart verified');
