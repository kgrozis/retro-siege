/**
 * Retro Siege — original procedural Canvas renderer.
 * Reads simulation state from model.js without mutating it.
 */
import { WIDTH, HEIGHT, CELL, FORT, rows, palette, shoreColumn, clamp, typeData, isInfantry, weaponStats, fortCell } from './model.js?v=0.5.2';
function drawText(ctx, text, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.max(0, w), Math.max(0, h));
}
function poly(ctx, color, points) {
  ctx.fillStyle = color; ctx.beginPath();
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath(); ctx.fill();
}
function line(ctx, color, width, x, y, x2, y2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x2,y2); ctx.stroke();
}
const hash = (a,b) => ((Math.imul(a + 43, 92837111) ^ Math.imul(b + 71, 689287499)) >>> 0) % 997;
const coastAt = (game,r) => game.shoreColumn ? game.shoreColumn(r) : shoreColumn(r);
const sceneColors = {
  harbor: ['#183c55','#235b73','#398a91','#668657','#526d48','#8ca66a','#c7aa73','#e5cd91'],
  cape: ['#243c50','#34616e','#589598','#897d4e','#685d40','#aaa369','#b79467','#e0bb80'],
  inlet: ['#202f51','#354c70','#437990','#4b776b','#385d59','#77998a','#b2a388','#d4c4a3'],
  saltreach: ['#21485e','#347c85','#64aaa3','#8c9966','#6b7854','#b4b579','#d4b77b','#e9d4a3'],
  kelpwatch: ['#132f45','#235b64','#438778','#527963','#3c5d4d','#75977a','#aaa77a','#d0c595'],
  stormward: ['#28384a','#455366','#7096a0','#6a796b','#4a5a58','#929f86','#a6a18d','#cec9ac'],
  ironshoal: ['#293c52','#3a626e','#698e91','#807d5c','#5e5c4a','#a29b75','#ad936e','#d6b991'],
  ashfen: ['#26484c','#3f6c65','#72938b','#6a7551','#4a654d','#858f60','#b5a17a','#d0be95'],
  blackglass: ['#222e49','#394d60','#657e8a','#857052','#645240','#b19a74','#ae8671','#d5ae89'],
  froststrand: ['#25394d','#4d7e9d','#86b9c3','#84999b','#5c777b','#b5cbce','#b5c0bb','#dfe5d5'],
  aurorabay: ['#263453','#426d8c','#68a5aa','#638783','#44686e','#9eaf9b','#b6b5ae','#d8dcd6'],
  crownwatch: ['#26394f','#43667a','#79a1ac','#858d80','#606c67','#b0b9a3','#b8a99b','#e0cfb2'],
};
function healthbar(ctx,x,y,w,ratio,always=false) {
  if ((!always && ratio >= .999) || ratio <= 0) return;
  rect(ctx,'#172e38',x-2,y-2,w+4,7); rect(ctx,'#513f3d',x,y,w,3);
  rect(ctx,ratio>.5?'#bee37d':ratio>.25?'#efc35c':'#f27e60',x,y,Math.max(1,Math.round(w*ratio)),3);
}
// Fine pixel steps soften the visible coast without moving the build/collision grid.
function visualCoast(game, y) {
  const row=clamp(Math.floor(y/CELL),0,rows-1), local=y-row*CELL;
  const base=coastAt(game,row)*CELL;
  const neighbor=coastAt(game,local< CELL/2?Math.max(0,row-1):Math.min(rows-1,row+1))*CELL;
  const edge=local<CELL/2?local:CELL-local;
  const blend=Math.max(0,1-edge/10)*.5;
  const shift=clamp(Math.round((neighbor-base)*blend),-14,14);
  const irregular=(hash(Math.floor(y/5),row)%5)-2;
  return base+shift+irregular;
}
function paintTerrain(ctx,game) {
  const [deep,water,shallows,grass,shadow,light,sand,sandLight] = sceneColors[game.mapId] || sceneColors.harbor;
  // One calm depth gradient rather than conspicuous rectangular bands.
  const depth=ctx.createLinearGradient(370,0,WIDTH,0);
  depth.addColorStop(0,water);depth.addColorStop(.35,water);depth.addColorStop(1,deep);
  rect(ctx,depth,0,0,WIDTH,HEIGHT);
  for(let y=0;y<HEIGHT;y+=4){
    const coast=visualCoast(game,y+2),n=hash(y,coast);
    rect(ctx,shallows,coast-1,y,20+n%7,4);
    rect(ctx,'#88b9ad90',coast-2,y,8+n%4,4);
    if(n%3!==0)rect(ctx,'#c1d8b2b0',coast-2,y,3+n%3,4);
    rect(ctx,sandLight,coast-12,y,11,4);
    rect(ctx,sand,coast-30,y,19,4);
    rect(ctx,shadow,0,y,coast-25,4);
    rect(ctx,grass,0,y,coast-32,4);
  }
  for(let r=0;r<rows;r++){
    const coast=coastAt(game,r)*CELL,y=r*CELL;
    // Pixel tile texture: varied blades, pebbles, sand and sea flecks.
    for(let c=0;c<coast-48;c+=12){
      const n=hash(c,r), yy=y+n%24;
      if(n%4===0) { rect(ctx,light,c+n%7,yy,3,2); rect(ctx,shadow,c+n%7+3,yy+2,4,2); }
      if(n%19===0) { rect(ctx,shadow,c+4,yy,5,3); rect(ctx,light,c+5,yy-1,3,2); }
    }
    for(let i=0;i<8;i++){
      const n=hash(i,r),yy=y+n%28,x=visualCoast(game,yy)-27+n%16;
      rect(ctx,n%2?sandLight:'#a78a5f',x,yy,2+n%3,1);
    }
    for(let x=coast+42;x<WIDTH;x+=23){
      const n=hash(x,r); rect(ctx,n%2?'#97bdc31b':'#172f441c',x+n%8,y+n%25,7+n%8,1);
    }
    if(r%2===0){
      const x=visualCoast(game,y+14)-35;
      rect(ctx,shadow,x,y+14,10,4);rect(ctx,light,x,y+12,6,2);
    }
  }
  // A flagstone road leading into the original central keep.
  ctx.lineCap='square';ctx.lineJoin='bevel';
  [[shadow,22],[sand,16],[sandLight,10]].forEach(([color,w])=>{
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,336);ctx.lineTo(88,336);ctx.lineTo(121,290);ctx.lineTo(170,290);ctx.stroke();
  });
  for(let x=0;x<90;x+=12)rect(ctx,'#9c9671',x,337,2,6);
  for(let x=126;x<172;x+=10)rect(ctx,'#9c9671',x,289,2,6);
}
const terrainCache = new Map();
function paintTerrainCached(ctx,game) {
  const id=game.mapId||'harbor';
  if(typeof document !== 'undefined' && typeof ctx.drawImage==='function'){
    let canvas=terrainCache.get(id);
    if(!canvas){
      canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
      const c=canvas.getContext('2d');
      if(c){paintTerrain(c,game);terrainCache.set(id,canvas);}else canvas=null;
    }
    if(canvas){ctx.drawImage(canvas,0,0);return;}
  }
  paintTerrain(ctx,game);
}
function paintWater(ctx,game,t) {
  for(let i=0;i<78;i++){
    const x=390+((i*233+Math.floor(t*8))%570), y=9+(i*61%520);
    const coast=visualCoast(game,y);
    if(x<coast+25)continue;
    const alpha=.10+.12*(1+Math.sin(t*1.8+i));
    rect(ctx,'rgba(166,222,214,'+alpha.toFixed(2)+')',x,y,10+i%19,2);
    if(i%5===0)rect(ctx,'#91c8c240',x+9,y+4,6,1);
  }
  for(let r=0;r<rows;r++){
    const y=r*CELL;
    const pulse=Math.round(3+3*Math.sin(t*2+r*.7));
    rect(ctx,'#d5e7b996',visualCoast(game,y+7)+pulse,y+4,2,7);
    rect(ctx,'#e5edd58a',visualCoast(game,y+21)+pulse-2,y+18,3,5);
  }
}
function paintBuildGrid(ctx,game){
  ctx.strokeStyle='#f3e6bc32';ctx.lineWidth=1;
  for(let r=1;r<rows-1;r++)for(let c=1;c<coastAt(game,r)-1;c++){
    if(!fortCell(c,r)){ctx.strokeRect(c*CELL+.5,r*CELL+.5,CELL,CELL);}
  }
}
function bricks(ctx,x,y,w,h,base,shade,glint){
  rect(ctx,shade,x,y,w,h);rect(ctx,base,x+1,y+1,w-2,h-2);
  for(let row=0;row<Math.floor(h/7);row++){
    const yy=y+row*7+1;
    rect(ctx,glint,x+1,yy,w-2,1);
    rect(ctx,shade,x+1,yy+6,w-2,1);
    for(let xx=x+((row%2)*5)+8;xx<x+w-2;xx+=12)rect(ctx,shade,xx,yy+1,1,5);
  }
}
function crenels(ctx,x,y,w){
  rect(ctx,'#d7d2af',x,y,w,4);rect(ctx,'#747d75',x,y+4,w,3);
  for(let i=0;i<w-3;i+=10){rect(ctx,'#e7dfbf',x+i,y-5,6,6);rect(ctx,'#9a9e85',x+i+5,y-3,2,4);}
}
function crack(ctx,x,y){
  line(ctx,'#363d3c',2,x,y,x-4,y+5);line(ctx,'#363d3c',2,x-4,y+5,x+2,y+9);line(ctx,'#363d3c',2,x+2,y+9,x-1,y+15);
}
function smoke(ctx,x,y,t,strength=1){
  for(let i=0;i<4;i++){
    const f=((t*.6+i*.25)%1),size=Math.round((5+f*9)*strength);
    ctx.globalAlpha=(1-f)*.32;
    rect(ctx,'#353945',x+f*17+Math.sin(t+i)*3-size/2,y-f*32-size/2,size,size);
    rect(ctx,'#7c7770',x+f*17+Math.sin(t+i)*3-size/2,y-f*32-size/2,size*.62,size*.55);
  }
  ctx.globalAlpha=1;
}
function paintFort(ctx,hp,t){
  const x=FORT.x,y=FORT.y;
  rect(ctx,'#253a37a0',x-55,y+17,120,30);rect(ctx,'#45564d',x-51,y+31,105,8);
  bricks(ctx,x-45,y-31,90,66,'#a8a991','#616b69','#cbceb0');
  rect(ctx,'#535e62',x-34,y-24,69,22);
  rect(ctx,'#b7ad87',x-27,y-21,55,19);
  rect(ctx,'#56606a',x-22,y-42,44,35);
  poly(ctx,'#583b39',[[x-27,y-40],[x,y-63],[x+27,y-40],[x+27,y-32],[x-27,y-32]]);
  poly(ctx,'#b76a4d',[[x-26,y-42],[x,y-62],[x+26,y-42],[x,y-44]]);
  line(ctx,'#e5a270',2,x,y-60,x-22,y-43);
  for(const dx of [-45,27]){
    bricks(ctx,x+dx,y-38,22,70,'#b6b8a0','#58676b','#dedcc0');
    crenels(ctx,x+dx-3,y-44,28);
    rect(ctx,'#334852',x+dx+8,y-24,6,13);
    rect(ctx,'#d9d1af',x+dx+7,y-24,2,11);
  }
  crenels(ctx,x-24,y-8,48);
  rect(ctx,'#4c4740',x-14,y+10,28,25);rect(ctx,'#6f4b35',x-10,y+13,20,22);
  for(let i=0;i<4;i++)rect(ctx,'#ac7952',x-9+i*5,y+14,3,20);
  rect(ctx,'#2b3c43',x-10,y+19,20,3);rect(ctx,'#2b3c43',x-10,y+29,20,3);
  for(const dx of [-28,23]){rect(ctx,'#40545a',x+dx,y+5,6,13);rect(ctx,'#eee0ab',x+dx,y+5,2,5);}
  rect(ctx,'#303b40',x+1,y-84,3,32);
  const f=Math.round(Math.sin(t*4)*3);
  poly(ctx,'#d79c45',[[x+4,y-82],[x+31+f,y-80],[x+25+f,y-70],[x+4,y-68]]);
  rect(ctx,'#8c4745',x+4,y-75,21+f,4);rect(ctx,'#f7d882',x+5,y-81,10,3);
  if(hp<72){crack(ctx,x-31,y-14);smoke(ctx,x-35,y-5,t,.85);}
  if(hp<42){crack(ctx,x+32,y+4);smoke(ctx,x+28,y-23,t,1.2);rect(ctx,'#ef8a4b',x+26,y+3,7,8+Math.sin(t*13)*2);rect(ctx,'#ffdb71',x+28,y+7,3,5);}
  healthbar(ctx,x-35,y+46,70,hp/FORT.hp,true);
}
function paintStructure(ctx,s,t,stats){
  const x=s.x,y=s.y;
  rect(ctx,'#243f3aa0',x-14,y+10,29,6);
  if(s.type==='wall'||s.type==='fortified'){
    const f=s.type==='fortified';
    bricks(ctx,x-14,y-11,28,24,f?'#9bb5b8':'#abae97',f?'#445d66':'#596963',f?'#ccddd1':'#d1d3b3');
    crenels(ctx,x-14,y-14,28);
    if(f){rect(ctx,'#4a6673',x-14,y-5,28,3);rect(ctx,'#4a6673',x-14,y+6,28,3);for(const dx of [-10,8]){rect(ctx,'#e9c878',x+dx,y-5,3,3);rect(ctx,'#e9c878',x+dx,y+6,3,3);}}
  }else if(s.type==='gate'){
    bricks(ctx,x-14,y-12,9,26,'#b8b49b','#596763','#e5d9b4');
    bricks(ctx,x+5,y-12,9,26,'#b8b49b','#596763','#e5d9b4');
    crenels(ctx,x-14,y-15,28);
    if(s.open){
      rect(ctx,'#72965a',x-5,y-9,10,22);rect(ctx,'#c1b782',x-3,y-9,6,22);
      rect(ctx,'#987046',x-6,y-8,3,20);rect(ctx,'#987046',x+3,y-8,3,20);
      rect(ctx,'#8cdb8a',x-4,y-17,8,3);
    }else{
      rect(ctx,'#543c2c',x-6,y-8,12,22);
      for(let i=0;i<3;i++)rect(ctx,'#bc8953',x-5+i*4,y-6,2,18);
      rect(ctx,'#414a46',x-6,y-2,12,3);rect(ctx,'#414a46',x-6,y+8,12,3);
      rect(ctx,'#edca7d',x-2,y+3,4,3);
    }
  }else if(s.type==='trap'){
    rect(ctx,'#394c42',x-13,y-10,26,21);rect(ctx,'#886a4f',x-12,y-8,24,17);
    for(const dx of [-9,-1,7])for(const dy of [-4,4]){
      poly(ctx,'#dbd4b0',[[x+dx,y+dy+5],[x+dx+3,y+dy-4],[x+dx+5,y+dy+5]]);
      rect(ctx,'#777970',x+dx+3,y+dy+1,2,4);
    }
  }else if(s.type==='tower'){
    bricks(ctx,x-10,y-11,20,24,'#a99568','#605341','#c8b17e');
    rect(ctx,'#73573d',x-3,y-9,6,21);rect(ctx,'#4d6453',x-14,y-20,28,9);crenels(ctx,x-14,y-22,28);
    const crew=stats?.crew||1;
    for(let i=0;i<crew;i++){
      const dx=(i-(crew-1)/2)*8;
      rect(ctx,'#385e50',x+dx-4,y-24,8,9);rect(ctx,'#e9bc8b',x+dx-3,y-30,6,6);rect(ctx,'#5d7764',x+dx-4,y-31,8,3);
    }
    ctx.save();ctx.translate(x,y-20);ctx.rotate(s.angle||0);
    ctx.strokeStyle='#e8c58c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(8,0,7,-1.2,1.2);ctx.stroke();
    rect(ctx,'#e9e0b6',1,-1,12,2);ctx.restore();
  }else{
    const mortar=s.type==='mortar',heavy=s.type==='heavyCannon';
    bricks(ctx,x-13,y-8,26,21,'#899895','#494f58','#bac1a2');rect(ctx,'#3c4447',x-7,y-7,14,15);
    rect(ctx,heavy?'#f4d27d':'#cda875',x-11,y-10,22,3);
    ctx.save();ctx.translate(x,y);ctx.rotate(s.angle||0);
    const cooldown=stats?.reload||weaponStats[s.type]?.reload||1;
    const recoil=clamp(((s.cooldown||0)-cooldown+.17)*24,0,5);
    ctx.translate(-recoil,0);
    const half=mortar?8:heavy?7:5, length=mortar?22:heavy?34:26, muzzle=mortar?12:heavy?26:18;
    rect(ctx,'#26343d',-5,-half,length,half*2);
    rect(ctx,'#84969a',-4,-half,heavy?26:18,4);
    rect(ctx,'#52646e',-4,1,heavy?26:18,mortar||heavy?5:3);
    rect(ctx,'#27323d',muzzle,-half-2,heavy?8:6,half*2+4);
    rect(ctx,'#c0a170',muzzle-3,-half-1,heavy?3:2,half*2+2);
    if(heavy)rect(ctx,'#c0a170',6,-half-1,3,half*2+2);
    if(recoil>2){const tip=muzzle+(heavy?8:6);poly(ctx,'#ef9854',[[tip,-6],[tip+14+recoil,0],[tip,6]]);poly(ctx,'#ffe7aa',[[tip,-3],[tip+8,0],[tip,3]]);}
    ctx.restore();
  }
  if(s.type!=='trap'&&s.hp/s.maxHp<.52){crack(ctx,x-3,y-8);if(s.hp/s.maxHp<.25)smoke(ctx,x+4,y-5,t,.55);}
  healthbar(ctx,x-13,y+17,26,s.hp/s.maxHp);
}
function paintShip(ctx,e,t,sink=0){
  const boss=e.type==='boss',landing=e.type==='landing',bombard=e.type==='bombard',frigate=e.type==='frigate';
  const scale=boss?1.85:bombard?1.35:frigate?1.25:landing?1: .98;
  const y=e.y+Math.sin(e.bob||0)*1.7+sink*8;
  ctx.save();ctx.translate(e.x,y);ctx.scale(scale,scale);
  if(sink)ctx.globalAlpha=1-sink;
  // Foamy V wake behind moving hull.
  for(let i=0;i<4;i++){const f=(Math.floor(t*10)+i*3)%12;rect(ctx,'#b4ded075',24+i*8+f,-10-i*2,13-i*2,2);rect(ctx,'#b4ded055',24+i*8+f,9+i*2,13-i*2,2);}
  poly(ctx,'#183743',[[-37,2],[-23,-15],[23,-15],[35,-8],[39,3],[27,18],[-21,18]]);
  poly(ctx,boss?'#5f4141':'#684b3d',[[-33,0],[-20,-12],[22,-12],[30,-5],[33,4],[23,13],[-19,13]]);
  poly(ctx,'#a67d54',[[-25,0],[-17,-10],[22,-10],[28,-4],[28,5],[19,10],[-16,10]]);
  line(ctx,'#d5ad72',2,-19,-9,21,-9);
  for(let dx=-17;dx<23;dx+=7)line(ctx,'#77573f',1,dx,-7,dx,7);
  poly(ctx,'#493e38',[[-33,1],[-19,13],[23,13],[32,5],[27,14],[24,17],[-20,17]]);
  line(ctx,'#c08754',2,-20,13,23,13);
  if(landing){
    rect(ctx,'#3e4440',-23,-9,38,18);rect(ctx,'#92794a',-23,-7,35,14);
    rect(ctx,'#c5a76a',-30,-9,8,19);rect(ctx,'#4c3c33',-28,-7,2,15);
    for(let i=0;i<4;i++){
      const dx=-19+i*8;rect(ctx,i%2?'#c67550':'#a34045',dx,-3,6,8);rect(ctx,'#e3b68c',dx+1,-7,5,5);rect(ctx,'#666c73',dx,-8,6,3);
    }
    rect(ctx,'#3c4b4b',19,-6,7,12);rect(ctx,'#ba9f70',20,-5,3,5);
  }else if(bombard||boss){
    rect(ctx,'#37434a',-16,-9,31,18);rect(ctx,boss?'#936754':'#8d8d78',-13,-7,25,14);
    for(const dy of boss?[-6,5]:[-1]){
      rect(ctx,'#283641',-29,dy-4,29,8);rect(ctx,'#87979a',-26,dy-4,20,3);rect(ctx,'#29343b',-30,dy-5,5,10);
    }
    rect(ctx,'#2d3a3e',17,-31,3,36);
    poly(ctx,boss?'#cc5448':'#e4a153',[[20,-30],[35,-28],[28,-20],[20,-21]]);
    if(boss){rect(ctx,'#edc07b',23,-28,5,5);rect(ctx,'#f1cf87',-16,10,30,2);rect(ctx,'#4a4950',21,-6,8,11);}
  }else{
    const sails=frigate?[[-17,25],[8,35]]:[[2,34]];
    for(const [mx,mh] of sails){
      rect(ctx,'#3c3834',mx,-mh,3,mh+9);
      const f=Math.sin(t*3+mx)*2;
      poly(ctx,frigate?'#d18a70':'#efe0af',[[mx-2,-mh+3],[mx-18+f,-mh+10],[mx-20+f,-4],[mx,-5]]);
      poly(ctx,frigate?'#a54e4e':'#b9a98b',[[mx+4,-mh+5],[mx+16+f,-7],[mx+4,-5]]);
      line(ctx,frigate?'#f3b798':'#fff0c9',2,mx-13,-mh+11,mx-15,-7);
      line(ctx,'#4b4940',1,mx,-mh,mx-26,5);
      rect(ctx,'#a54743',mx+3,-mh,12,4);
    }
    for(const dx of frigate?[-17,-2,13]:[-13,13]){rect(ctx,'#232d38',dx,7,5,8);rect(ctx,'#8f9992',dx,9,3,4);}
  }
  if(!sink&&e.hp/e.maxHp<.5){smoke(ctx,10,-9,t,.85);rect(ctx,'#eb864f',-13,4,5,4);rect(ctx,'#ffe9a0',-12,3,2,3);}
  ctx.restore();
}
function paintInfantry(ctx,e,t){
  const x=e.x,y=e.y,role=e.type;
  const walk=e.windup>0?0:Math.round(Math.sin((e.bob||0)*2.5)*3);
  const armor=role==='shield',archer=role==='archer',cross=role==='crossbow',sap=role==='sapper',leader=role==='commander';
  const body=({shield:'#758e9c',archer:'#cbac65',crossbow:'#ad8dba',sapper:'#e5a54b',commander:'#e0c483'})[role]||'#b4554f';
  rect(ctx,'#263d37a0',x-8,y+8,17,5);
  if(e.buffed)rect(ctx,'#edca6555',x-9,y+8,19,2);
  rect(ctx,'#353b41',x-6,y+4,5,9+walk);rect(ctx,'#353b41',x+1,y+4,5,9-walk);
  rect(ctx,'#262d36',x-8,y+12+walk,7,3);rect(ctx,'#262d36',x+1,y+12-walk,7,3);
  rect(ctx,'#3b3c3e',x-7,y-4,14,13);rect(ctx,body,x-6,y-3,12,10);rect(ctx,'#302f32',x-5,y+4,10,2);
  rect(ctx,'#e1ae84',x-4,y-10,8,8);rect(ctx,'#412f32',x-4,y-6,2,2);
  rect(ctx,armor?'#c4d0c9':sap?'#b67a46':leader?'#af7953':'#a0a99b',x-6,y-13,12,4);
  rect(ctx,'#585e5d',x-6,y-10,2,5);
  if(leader){
    rect(ctx,'#e5c67d',x-8,y-13,3,3);rect(ctx,'#563834',x+7,y-28,2,38);
    poly(ctx,'#dcb760',[[x+9,y-28],[x+24,y-25],[x+15,y-16],[x+9,y-18]]);
    rect(ctx,'#a54945',x+10,y-25,8,4);
  }else if(armor){
    rect(ctx,'#374c5a',x-13,y-4,11,16);rect(ctx,'#a7bec3',x-12,y-5,9,14);
    rect(ctx,'#667f8b',x-10,y-2,5,9);rect(ctx,'#e5bd75',x-9,y+1,3,3);
    rect(ctx,'#d9d9c5',x+7,y-5,3,12);
  }else if(sap){
    rect(ctx,'#4d3c31',x-1,y-3,11,12);rect(ctx,'#9d6544',x,y-1,9,9);rect(ctx,'#d7a65e',x+1,y+1,7,2);
    rect(ctx,'#fae399',x+4,y-4,2,4);
    if(e.windup>0){rect(ctx,Math.sin(t*20)>0?'#fff1ad':'#ef7455',x+4,y-6,4,4);}
  }else if(archer||cross){
    ctx.strokeStyle='#e7c189';ctx.lineWidth=2;
    if(cross){line(ctx,'#684c3a',3,x-11,y,x+2,y+1);line(ctx,'#c4a477',2,x-10,y-6,x-10,y+6);line(ctx,'#e5d6a6',1,x-15,y,x+4,y);}
    else {ctx.beginPath();ctx.arc(x-5,y,8,1.6,4.7);ctx.stroke();line(ctx,'#e5d6a6',1,x-13,y,x+3,y);}
  }else{
    rect(ctx,'#d3dbcd',x-11,y-3,3,13);rect(ctx,'#c38c5a',x-13,y+7,7,2);
    rect(ctx,'#873e3c',x+4,y,7,9);
  }
}
function paintEnemy(ctx,e,selected,t){
  const land=isInfantry(e),x=e.x,y=e.y;
  if(land)paintInfantry(ctx,e,t);else paintShip(ctx,e,t);
  const width=land?20:e.type==='boss'?78:48;
  healthbar(ctx,x-width/2,y+(land?18:e.type==='boss'?38:24),width,e.hp/e.maxHp,selected||e.type==='boss');
  if(e.windup>0){
    const max=e.windupMax||1,progress=clamp(1-e.windup/max,0,1),r=e.type==='boss'?61:22;
    ctx.strokeStyle='#ed895b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.stroke();
    const target=e.windupTarget;
    if(target&&Number.isFinite(target.x)){ctx.strokeStyle='#f27b5b';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.strokeRect(target.x-16,target.y-16,32,32);ctx.setLineDash([]);}
    rect(ctx,'#282c36',x-14,y-r-8,28,5);rect(ctx,'#ffaa65',x-13,y-r-7,26*progress,3);
    if(!selected)drawText(ctx,'!',x,y-r-16,15,'#ffce81','center');
  }
  if(selected){
    const r=land?22:e.type==='boss'?65:e.type==='bombard'?49:39;
    ctx.strokeStyle='#ffda7f';ctx.lineWidth=2.5;ctx.setLineDash([10,8]);ctx.beginPath();ctx.arc(x,y,r,t*.6,t*.6+Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])line(ctx,'#ffda7f',2.5,x+dx*(r-5),y+dy*(r-5),x+dx*(r+7),y+dy*(r+7));
    const label=(e.name||typeData[e.type].label).toUpperCase(),tagWidth=label.length*9+18;
    const lx=clamp(x,tagWidth/2+2,WIDTH-tagWidth/2-2),ly=clamp(y-r-13,14,HEIGHT-14);
    rect(ctx,'#142b3aef',lx-tagWidth/2,ly-10,tagWidth,20);drawText(ctx,label,lx,ly,13,'#ffda7f','center');
  }
}
const renderMemory=new WeakMap();
function visualEvents(game,t){
  let state=renderMemory.get(game);
  if(!state){state={phase:game.phase,wave:game.wave,enemies:new Map(),walls:new Map(),wrecks:[],rubble:[],shots:new WeakSet(),fx:new WeakSet(),lastSfx:0};renderMemory.set(game,state);attachSiegeAudio();}
  if(game.phase==='intro'||state.wave!==game.wave){
    state.enemies.clear();state.walls.clear();state.wrecks=[];state.rubble=[];state.shots=new WeakSet();state.fx=new WeakSet();
  }
  const current=new Map(game.enemies.map(e=>[e.id,e]));
  if(state.phase==='combat'&&(game.phase==='combat'||game.phase==='lost'||game.phase==='won')){
    for(const [id,e] of state.enemies)if(!current.has(id)&&!isInfantry(e)&&e.defeated&&!e.landed){state.wrecks.push({e:{...e},at:t});playSfx(state,'blast',t);}
    for(const [id,s] of state.walls)if(!game.structures.has(id)&&s.type!=='trap'){state.rubble.push({x:s.x,y:s.y,at:t});playSfx(state,'blast',t);}
  }
  state.enemies=current;
  state.walls=new Map(game.structures);
  state.wrecks=state.wrecks.filter(w=>t-w.at<1.7).slice(-14);
  state.rubble=state.rubble.filter(w=>!game.structures.has(Math.floor(w.x/CELL)+','+Math.floor(w.y/CELL))).slice(-80);
  for(const p of game.projectiles)if(!state.shots.has(p)){state.shots.add(p);if(p.friendly)playSfx(state,p.kind==='arrow'?'arrow':'shot',t);}
  for(const f of game.effects||[])if(!state.fx.has(f)){state.fx.add(f);playSfx(state,'blast',t);}
  state.phase=game.phase;state.wave=game.wave;return state;
}
const siegeAudio={soundOn:false,audio:null,lastSfx:0};
const audioButtons = new WeakSet();
function attachSiegeAudio(){
  if(typeof document==='undefined')return;
  const button=document.getElementById('sound');if(!button||audioButtons.has(button))return;
  audioButtons.add(button);
  const state=siegeAudio;
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Audio){button.disabled=true;return;}
  button.addEventListener('click',()=>{
    state.soundOn=!state.soundOn;
    try{
      if(state.soundOn){state.audio ||= new Audio();const resumed=state.audio.resume();resumed?.catch(()=>{});playSfx(state,'toggle',1000000);}
    }catch{state.soundOn=false;}
    button.setAttribute('aria-pressed',String(!!state.soundOn));
    const label=button.querySelector('[data-sound-label]');if(label)label.textContent=state.soundOn?'Sound on':'Sound off';
  });
}
function playSfx(_state,kind,t){
  const state=siegeAudio;
  if(!state.soundOn||!state.audio||state.audio.state!=='running')return;
  const a=state.audio,now=a.currentTime;if(kind!=='toggle'&&now-state.lastSfx<.065)return;
  state.lastSfx=now;
  try{
    const duration=kind==='blast'?.24:kind==='shot'?.11:.065, n=Math.floor(a.sampleRate*duration);
    const buffer=a.createBuffer(1,n,a.sampleRate),samples=buffer.getChannelData(0);
    for(let i=0;i<n;i++){const f=i/n;samples[i]=(kind==='toggle'?Math.sin(i*.19):Math.random()*2-1)*Math.pow(1-f,2.6);}
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain();
    src.buffer=buffer;filter.type='lowpass';filter.frequency.value=kind==='blast'?430:kind==='shot'?850:2400;
    gain.gain.value=kind==='blast'?.18:kind==='shot'?.12:.07;
    src.connect(filter);filter.connect(gain);gain.connect(a.destination);src.start();
  }catch{/* audio is optional */}
}
function paintEffects(ctx,game,t){
  for(const f of game.effects||[]){
    const duration=f.maxLife||1, progress=clamp(1-f.life/duration,0,1),radius=(f.radius||40)*(.25+.75*progress);
    ctx.globalAlpha=1-progress;
    ctx.strokeStyle='#ffe3a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,radius,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<9;i++){const a=i*Math.PI*2/9,px=f.x+Math.cos(a)*radius*.82,py=f.y+Math.sin(a)*radius*.82;
      rect(ctx,i%2?'#e77b4e':'#f1bd72',px-4,py-4,8* (1-progress)+2,8*(1-progress)+2);}
    ctx.globalAlpha=1;smoke(ctx,f.x,f.y,t,1.25*(1-progress)+.2);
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
    ctx.beginPath(); ctx.arc(c * CELL + CELL / 2, r * CELL + CELL / 2, game.effectiveWeaponStats({type:game.tool}).range, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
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
  const type = game.phase === 'intro' ? 'intro' : game.phase === 'lost' ? 'lost' : game.phase === 'won' ? 'won' : game.paused ? 'paused' : null;
  if (!type) return;
  rect(ctx, '#102e41c9', 0, 0, WIDTH, HEIGHT);
  rect(ctx, '#152f3e', 130, 136, 700, 264);
  ctx.strokeStyle = palette.gold; ctx.lineWidth = 2; ctx.strokeRect(138, 144, 684, 248);
  if (type === 'intro') {
    drawText(ctx, 'RETRO SIEGE', WIDTH / 2, 194, 42, palette.gold, 'center');
    drawText(ctx, 'ARSENAL MASTERY  •  v0.5.2', WIDTH / 2, 235, 18, palette.white, 'center');
    drawText(ctx, 'Fortify the coast. Aim manually. Repel the fleet.', WIDTH / 2, 276, 16, palette.white, 'center', '400');
    drawText(ctx, 'Choose map and difficulty, then tap Begin.', WIDTH / 2, 338, 19, '#a0d9ca', 'center');
  } else if (type === 'won') {
    const result = game.missionResult;
    drawText(ctx, 'MISSION COMPLETE', WIDTH / 2, 200, 34, palette.gold, 'center');
    drawText(ctx, '★'.repeat(result?.stars||1) + '☆'.repeat(3-(result?.stars||1)), WIDTH / 2, 257, 39, palette.gold, 'center');
    drawText(ctx, 'Return to the War Table to plan your next siege.', WIDTH / 2, 338, 18, palette.white, 'center');
  } else if (type === 'lost') {
    drawText(ctx, game.campaignMission && game.fortHp>0 ? 'OBJECTIVE FAILED' : 'FORTRESS LOST', WIDTH / 2, 200, 38, palette.red, 'center');
    drawText(ctx, 'Wave ' + game.wave + '  •  Score ' + game.score.toLocaleString(), WIDTH / 2, 266, 22, palette.white, 'center');
    drawText(ctx, game.campaignMission ? 'Return to the War Table to try again.' : 'Tap to try again.', WIDTH / 2, 338, 19, palette.gold, 'center');
  } else {
    drawText(ctx, 'PAUSED', WIDTH / 2, 220, 42, palette.gold, 'center');
    drawText(ctx, 'Press Resume to continue.', WIDTH / 2, 298, 20, palette.white, 'center');
  }
}

export function renderGame(ctx,game,cursor,t){
  const state=visualEvents(game,t);
  ctx.save();paintTerrainCached(ctx,game);paintWater(ctx,game,t);
  if(game.shake>0)ctx.translate(Math.round(Math.sin(t*111)*game.shake*10),0);
  for(const r of state.rubble){for(let i=0;i<7;i++){const n=hash(r.x+i,r.y);rect(ctx,i%2?'#8c9586':'#586d61',r.x-11+n%20,r.y-10+(n*7)%21,3+n%5,3+n%3);}}
  if(game.phase==='build')paintBuildGrid(ctx,game);
  // Landing lanes and the approaching fleet remain readable during build.
  if(game.phase==='build'&&game.map?.beaches){
    for(const row of game.map.beaches){const x=coastAt(game,row)*CELL+15,y=row*CELL+15;poly(ctx,'#ffdc8577',[[x-6,y],[x+7,y-6],[x+7,y+6]]);rect(ctx,'#172d3a90',x+11,y-6,47,12);drawText(ctx,'BEACH',x+34,y,9,'#ffdf99','center');}
  }
  paintFort(ctx,game.fortHp,t);
  for(const s of game.structures.values())paintStructure(ctx,s,t,weaponStats[s.type]?game.effectiveWeaponStats(s):null);
  for(const w of state.wrecks){const progress=clamp((t-w.at)/1.7,0,1);paintShip(ctx,w.e,t,progress);smoke(ctx,w.e.x,w.e.y,t,1-progress*.7);}
  for(const e of game.enemies)paintEnemy(ctx,e,game.target===e.id,t);
  for(const p of game.projectiles){
    const arrow=p.kind==='arrow'||p.kind==='bolt',heavy=p.kind==='bombard'||p.kind==='mortar';
    line(ctx,arrow?(p.friendly?'#d8f4aacc':'#ffc48fcc'):heavy?'#ffab60bb':p.friendly?'#f4d27dbb':'#e97158bb',arrow?2:heavy?5:3,p.x-p.vx*(arrow?12:heavy?24:18),p.y-p.vy*(arrow?12:heavy?24:18),p.x,p.y);
    const size=arrow?3:heavy?9:5;rect(ctx,p.friendly?'#fff4bc':'#ffb495',p.x-size/2,p.y-size/2,size,size);
  }
  paintEffects(ctx,game,t);
  for(const p of game.particles){ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);rect(ctx,p.color,p.x,p.y,p.size,p.size);}
  ctx.globalAlpha=1;paintGhost(ctx,game,cursor);ctx.restore();
  if(game.phase==='combat'&&game.target===null&&game.enemies.length&&!game.paused){
    const x=clamp(game.enemies[0].x-68,615,820);rect(ctx,'#122e3ddd',x-108,20,216,32);drawText(ctx,'TAP TO AIM CANNONS',x,36,14,palette.gold,'center');
  }
  paintOverlay(ctx,game);
}
