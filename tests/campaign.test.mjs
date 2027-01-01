import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SKILLS, KINGDOMS, MISSIONS, CAMPAIGN_MAPS, CLASSIC_MAP_IDS, createProfile, availablePoints,
  buySkill, resetSkills, unlockSnapshot, recordMissionResult, missionUnlocked, parseProfile, serializeProfile,
  missionObjectiveLabel, skillAvailability, BASE_UNLOCKS,
} from '../src/campaign.js';

test('twelve unique battlefields, four three-mission kingdoms, four original flagships', () => {
  assert.equal(MISSIONS.length,12);
  assert.equal(KINGDOMS.length,4);
  assert.equal(new Set(MISSIONS.map(m=>m.id)).size,12);
  assert.equal(new Set(MISSIONS.map(m=>m.mapId)).size,12);
  assert.equal(new Set(MISSIONS.filter(m=>m.boss).map(m=>m.bossName)).size,4);
  for(const kingdom of KINGDOMS) {
    const missions=MISSIONS.filter(m=>m.kingdomId===kingdom.id);
    assert.equal(missions.length,3);assert.equal(missions.at(-1).boss,true);
  }
  for(const m of MISSIONS) {
    assert.ok(CLASSIC_MAP_IDS.includes(m.mapId)||Object.hasOwn(CAMPAIGN_MAPS,m.mapId));
    assert.ok(missionObjectiveLabel(m).length>8);
  }
  for(const record of Object.values(CAMPAIGN_MAPS)){
    assert.equal(record.shore.length,18);
    assert.equal(new Set(record.beaches).size,3);
    assert.ok(record.shore.every(c=>c>=12&&c<=20));
    assert.ok(record.beaches.every(r=>r>=2&&r<=15));
  }
});
test('stars unlock sequential missions, failed missions earn nothing, best-star delta only', () => {
  let p=createProfile();
  const [a,b,c]=MISSIONS;
  assert.equal(missionUnlocked(p,a.id),true);
  assert.equal(missionUnlocked(p,b.id),false);
  assert.strictEqual(recordMissionResult(p,{missionId:b.id,success:true,stars:3}),p);
  assert.strictEqual(recordMissionResult(p,{missionId:a.id,success:false,stars:3}),p);
  p=recordMissionResult(p,{missionId:a.id,success:true,stars:1});
  assert.equal(availablePoints(p),1);assert.equal(missionUnlocked(p,b.id),true);
  assert.equal(missionUnlocked(p,c.id),false);
  assert.strictEqual(recordMissionResult(p,{missionId:a.id,success:true,stars:1}),p);
  p=recordMissionResult(p,{missionId:a.id,success:true,stars:3});
  assert.equal(availablePoints(p),3);
  assert.strictEqual(recordMissionResult(p,{missionId:a.id,success:true,stars:2}),p);
  assert.strictEqual(recordMissionResult(p,{missionId:a.id,success:true,stars:4}),p);
});
test('skills require prerequisites, spend points once, produce deterministic cap snapshots and respec', () => {
  let p=createProfile();
  assert.deepEqual(unlockSnapshot(p),BASE_UNLOCKS);
  assert.equal(skillAvailability(p,'gunnery-1').ok,false);
  for(const m of MISSIONS) p=recordMissionResult(p,{missionId:m.id,success:true,stars:3});
  assert.equal(availablePoints(p),36);
  assert.strictEqual(buySkill(p,'gunnery-3'),p);
  assert.match(skillAvailability(p,'gunnery-3').reason,/Requires/);
  p=buySkill(p,'gunnery-1');assert.equal(unlockSnapshot(p).cannon,3);assert.equal(availablePoints(p),35);
  assert.strictEqual(buySkill(p,'gunnery-1'),p);
  p=buySkill(buySkill(p,'gunnery-2'),'gunnery-3');assert.equal(unlockSnapshot(p).cannon,6);
  p=buySkill(buySkill(buySkill(p,'siege-1'),'siege-2'),'siege-3');assert.equal(unlockSnapshot(p).mortar,3);
  p=buySkill(buySkill(buySkill(p,'watch-1'),'watch-2'),'watch-3');assert.equal(unlockSnapshot(p).tower,5);
  p=buySkill(buySkill(buySkill(p,'engineering-1'),'engineering-2'),'engineering-3');
  assert.equal(availablePoints(p),3);
  assert.deepEqual(unlockSnapshot(p),{...BASE_UNLOCKS,cannon:6,mortar:3,tower:5,fortifiedWall:true,spikeTrap:true,reinforcedGate:true});
  assert.strictEqual(buySkill(p,'engineering-4'),p);
  const reset=resetSkills(p);assert.deepEqual(reset.stars,p.stars);assert.equal(availablePoints(reset),36);
  assert.deepEqual(unlockSnapshot(reset),BASE_UNLOCKS);
});
test('versioned profiles recover invalid data and maintain a valid affordable graph', () => {
  for(const raw of [null,'{',42,'null',JSON.stringify({version:8,stars:{},skills:[]})]) assert.deepEqual(parseProfile(raw),createProfile());
  const p=parseProfile({version:1,stars:{beacon:3,cinder:0,moonbreak:3,forged:99},skills:['gunnery-2','gunnery-1','gunnery-1','siege-1','watch-1','engineering-1','unknown']});
  assert.deepEqual(p.stars,{beacon:3});
  assert.deepEqual(p.skills,['gunnery-1','siege-1','watch-1']);
  assert.equal(availablePoints(p),0);
  assert.deepEqual(parseProfile(serializeProfile(p)),p);
  assert.equal(SKILLS.reduce((sum,n)=>sum+n.cost,0),47);
});

test('v0.5 saves retain stars, skill purchases and points without a forced respec', () => {
  const legacy={version:1,stars:{beacon:3,cinder:2,moonbreak:3},skills:['gunnery-1','siege-1','watch-1','engineering-1','engineering-2']};
  const p=parseProfile(JSON.stringify(legacy));
  assert.deepEqual(p,legacy);
  assert.equal(availablePoints(p),2);
  assert.deepEqual(unlockSnapshot(p),{...BASE_UNLOCKS,cannon:3,mortar:1,tower:2,fortifiedWall:true,spikeTrap:true});
  const upgraded=buySkill(p,'gunnery-heavy');
  assert.equal(availablePoints(upgraded),0);
  assert.equal(unlockSnapshot(upgraded).heavyCannon,true);
  assert.deepEqual(parseProfile(serializeProfile(upgraded)),upgraded);
});

test('arsenal skill routes are accessible, prerequisite-gated, affordable and resettable', () => {
  let p=createProfile();
  for(const m of MISSIONS.slice(0,5)) p=recordMissionResult(p,{missionId:m.id,success:true,stars:3});
  for(const id of ['gunnery-heavy','gunnery-range','watch-range','watch-reload','watch-crew-2','watch-crew-3']){
    assert.strictEqual(buySkill(p,id),p);
  }
  p=buySkill(buySkill(p,'gunnery-1'),'gunnery-heavy');
  assert.equal(availablePoints(p),12);
  assert.equal(unlockSnapshot(p).heavyCannon,true);
  for(const id of ['gunnery-range','watch-1','watch-range','watch-reload','watch-crew-2']) p=buySkill(p,id);
  assert.equal(unlockSnapshot(p).towerCrew,2);
  assert.match(skillAvailability(p,'watch-crew-3').reason,/Requires/);
  // Earn more stars before investing in both advanced garrison skills.
  p=recordMissionResult(p,{missionId:MISSIONS[5].id,success:true,stars:3});
  p=buySkill(buySkill(p,'watch-2'),'watch-crew-3');
  assert.deepEqual(unlockSnapshot(p),{...BASE_UNLOCKS,cannon:3,heavyCannon:true,cannonRange:1.18,tower:3,towerRange:1.25,towerReload:0.8,towerCrew:3});
  assert.equal(availablePoints(p),3);
  assert.deepEqual(unlockSnapshot(parseProfile(serializeProfile(p))),unlockSnapshot(p));
  assert.equal(availablePoints(resetSkills(p)),18);
  assert.deepEqual(unlockSnapshot(resetSkills(p)),BASE_UNLOCKS);
});
