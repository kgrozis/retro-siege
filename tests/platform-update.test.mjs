import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script=(await readFile(new URL('../src/platform.js',import.meta.url),'utf8')).replace(/^export /gm,'');
const release=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;

function target(initial={}){
  const listeners=new Map();
  return Object.assign(initial,{
    addEventListener(type,fn){const list=listeners.get(type)||[];list.push(fn);listeners.set(type,list);},
    async emit(type,event={}){return Promise.all((listeners.get(type)||[]).map(fn=>fn({type,...event})))}
  });
}
function worker(workerVersion=release){
  const messages=[];
  return target({
    state:'installed',messages,
    postMessage(data,ports=[]){
      messages.push(data.type);
      if(data.type==='GET_RELEASE'&&workerVersion)ports[0]?.postMessage({release:workerVersion});
    }
  });
}
function harness({waiting=null,controller=worker('0.4.0'),phase='READY',offline=false}={}){
  const classes=new Set(),nodes=new Map();
  for(const id of ['updateBanner','updateStatus','applyUpdate','dismissUpdate','phase']){
    nodes.set(id,target({textContent:id==='phase'?phase:'',hidden:id==='updateBanner',disabled:false}));
  }
  const doc=target({visibilityState:'visible',readyState:'complete',getElementById:id=>nodes.get(id)||null,
    querySelector:selector=>selector==='.game-shell'?{classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)}}:
      selector==='meta[name="retro-siege-release"]'?{content:release}:null});
  let updateChecks=0,confirmCalls=0,confirmation=false,reloads=0,clock=100000, timerId=0;
  const timers=new Map();
  class FakeMessageChannel {
    constructor(){this.port1={onmessage:null,close(){}};this.port2={postMessage:data=>this.port1.onmessage?.({data})};}
  }
  const host=target({
    confirm(){confirmCalls++;return confirmation;},
    setTimeout(fn,delay){const id=++timerId;timers.set(id,{fn,delay});return id;},
    clearTimeout(id){timers.delete(id);},
    MessageChannel:FakeMessageChannel
  });
  const pageLocation={protocol:'https:',hostname:'example.test',reload(){reloads++;}};
  const registration=target({waiting,installing:null,async update(){updateChecks++;if(offline)throw Error('offline');}});
  const sw=target({controller,async register(path,opts){assert.equal(path,'./sw.js');assert.equal(opts.updateViaCache,'none');return registration;}});
  const fakeDate=class extends Date {static now(){return clock;}};
  const ctx={window:host,document:doc,navigator:{},location:pageLocation,Date:fakeDate};
  runInNewContext(script,ctx);
  const manager=ctx.wireUpdates({serviceWorker:sw,doc,host,pageLocation});
  return {manager,sw,registration,host,doc,nodes,classes,worker,
    setConfirmation:v=>{confirmation=v;},updateChecks:()=>updateChecks,confirmCalls:()=>confirmCalls,reloads:()=>reloads,
    advanceClock:()=>{clock+=5000;},expireTimers:()=>{for(const [id,t] of [...timers]){timers.delete(id);t.fn();}}
  };
}
test('launch and foreground actively check for waiting updates; dismiss never reloads',async()=>{
  const h=harness();
  await h.manager.ready;
  assert.equal(h.updateChecks(),1);
  assert.equal(h.nodes.get('updateBanner').hidden,true);
  h.advanceClock();h.registration.waiting=worker();
  await h.host.emit('focus');await h.manager.check();
  assert.ok(h.updateChecks()>=2);
  assert.equal(h.nodes.get('updateBanner').hidden,false);
  assert.ok(h.classes.has('update-available'));
  await h.nodes.get('dismissUpdate').emit('click');
  assert.equal(h.nodes.get('updateBanner').hidden,true);
  assert.equal(h.reloads(),0);
  h.advanceClock();
  await h.doc.emit('visibilitychange');await h.manager.check();
  assert.equal(h.nodes.get('updateBanner').hidden,false);
  assert.ok(h.updateChecks()>=3);
});
test('live siege declines safely, then explicit confirmation activates and reloads only requesting tab',async()=>{
  const waiting=worker(),h=harness({waiting,phase:'DEFEND'});
  await h.manager.ready;
  assert.equal(h.nodes.get('updateBanner').hidden,false);
  await h.nodes.get('applyUpdate').emit('click');
  assert.equal(h.confirmCalls(),1);
  assert.ok(!waiting.messages.includes('ACTIVATE_UPDATE'));
  assert.equal(h.reloads(),0);
  h.setConfirmation(true);
  await h.nodes.get('applyUpdate').emit('click');
  assert.ok(waiting.messages.includes('ACTIVATE_UPDATE'));
  assert.equal(h.nodes.get('applyUpdate').disabled,true);
  assert.equal(h.reloads(),0,'Wait for actual controller change before reload.');
  h.sw.controller=waiting;h.registration.waiting=null;
  await h.sw.emit('controllerchange');
  assert.equal(h.reloads(),1);
  h.expireTimers();assert.equal(h.reloads(),1);
});
test('READY can activate without unnecessary confirmation; old waiting worker timeout preserves game',async()=>{
  const waiting=worker(null),h=harness({waiting});
  await h.manager.ready;
  await h.nodes.get('applyUpdate').emit('click');
  assert.equal(h.confirmCalls(),0);
  assert.ok(waiting.messages.includes('ACTIVATE_UPDATE'));
  h.expireTimers();
  assert.equal(h.nodes.get('applyUpdate').disabled,false,'Timeout permits another attempt.');
  assert.match(h.nodes.get('updateStatus').textContent,/Still waiting/);
  assert.equal(h.reloads(),0);
});
test('another tab activating update never interrupts current siege; reload still requires permission',async()=>{
  const h=harness({phase:'BUILD'});
  await h.manager.ready;
  h.sw.controller=worker('9.0.0');
  await h.sw.emit('controllerchange');
  assert.equal(h.reloads(),0);
  assert.equal(h.nodes.get('updateBanner').hidden,false);
  assert.equal(h.nodes.get('applyUpdate').textContent,'Reload');
  await h.nodes.get('applyUpdate').emit('click');
  assert.equal(h.reloads(),0);
  h.setConfirmation(true);
  await h.nodes.get('applyUpdate').emit('click');
  assert.equal(h.reloads(),1);
});
test('ordinary first cache install and offline update check do not interrupt or invent an update',async()=>{
  const h=harness({controller:null,offline:true});
  await h.manager.ready;
  assert.equal(h.updateChecks(),1);
  h.sw.controller=worker();
  await h.sw.emit('controllerchange');
  assert.equal(h.nodes.get('updateBanner').hidden,true);
  assert.equal(h.reloads(),0);
});

test('campaign victory is a safe boundary to activate a waiting worker',async()=>{
  const waiting=worker(),h=harness({waiting,phase:'VICTORY'});
  await h.manager.ready;
  await h.nodes.get('applyUpdate').emit('click');
  assert.equal(h.confirmCalls(),0);
  assert.ok(waiting.messages.includes('ACTIVATE_UPDATE'));
  assert.equal(h.reloads(),0);
  h.sw.controller=waiting;h.registration.waiting=null;
  await h.sw.emit('controllerchange');
  assert.equal(h.reloads(),1);
});
