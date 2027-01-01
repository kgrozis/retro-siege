/**
 * Original Conquest Campaign content and pure progression rules.
 * No rendering, storage, or simulation dependencies.
 */
const frozen = value => Object.freeze(value);
const map = (label, description, shore, beaches) => frozen({
  label, description, shore: frozen(shore), beaches: frozen(beaches),
});
export const CLASSIC_MAP_IDS = frozen(['harbor', 'cape', 'inlet']);
export const CAMPAIGN_MAPS = frozen({
  saltreach: map('Saltreach Strand', 'Long, flat sandbars expose the northern ramparts.',
    [15,16,17,18,18,17,16,15,14,14,14,15,15,16,17,17,16,15], [3,6,14]),
  kelpwatch: map('Kelpwatch Narrows', 'Two wide landing bays flank a narrow approach.',
    [17,17,18,18,16,14,13,12,12,13,14,15,17,18,18,17,16,16], [3,8,14]),
  stormward: map('Stormward Bastion', 'A deep southern bay leaves a broad northern promontory.',
    [16,17,18,19,19,18,17,16,15,14,13,12,12,13,14,16,17,17], [4,10,15]),
  ironshoal: map('Ironshoal Point', 'A jagged rock coast with several short beach approaches.',
    [13,14,15,16,17,16,15,14,15,16,17,18,16,15,14,13,14,15], [3,9,12]),
  ashfen: map('Ashfen Reach', 'A winding shore funnels landings through northeast and southeast marshes.',
    [18,18,17,16,14,13,13,14,15,16,16,14,13,13,14,16,18,19], [2,7,15]),
  blackglass: map('Blackglass Citadel', 'The fortified cape juts into two opposing landing coves.',
    [14,14,13,12,13,15,17,19,20,20,19,18,16,14,13,12,13,14], [3,9,15]),
  froststrand: map('Froststrand', 'A cold, scalloped coastline with staggered land approaches.',
    [16,17,17,16,14,12,12,14,16,17,18,18,17,15,13,14,16,17], [3,8,13]),
  aurorabay: map('Aurora Bay', 'A broad sheltered bay concentrates pressure toward the center.',
    [19,19,18,17,16,14,13,12,12,12,13,14,16,17,18,19,19,18], [4,9,14]),
  crownwatch: map('Crownwatch Keep', 'Long shoulders and an exposed center guard the final sea route.',
    [15,16,18,19,18,16,14,13,14,15,16,17,18,19,18,16,15,14], [3,8,14]),
});
export const KINGDOMS = frozen([
  frozen({id:'shoreguard',name:'Shoreguard',description:'Defend the old coastal beacons and secure the first sea route.'}),
  frozen({id:'tidebound',name:'Tidebound Isles',description:'Control beachheads and withstand coordinated naval raids.'}),
  frozen({id:'embercoast',name:'Ember Coast',description:'Hold against hardened squads and heavy bombardment.'}),
  frozen({id:'northcrown',name:'Northcrown',description:'Break the last siege fleet and unite the four kingdoms.'}),
]);
const mission = (id, kingdomId, name, mapId, startWave, waveCount, type, target, description, bossName) => frozen({
  id, kingdomId, name, mapId, startWave, waveCount, description,
  objective: frozen({type,target}), boss: Boolean(bossName), ...(bossName ? {bossName} : {}),
});
export const MISSIONS = frozen([
  mission('beacon','shoreguard','First Beacon','harbor',1,1,'shipsSunk',3,'Repel the scouts and protect the beacon.'),
  mission('cinder','shoreguard','Cinder Crossing','cape',1,2,'landings',1,'Prevent too many enemy landing parties.'),
  mission('moonbreak','shoreguard','Moonbreak Stand','inlet',2,2,'bossSunk',1,'Sink the flagship threatening the inlet.','Ironwake'),
  mission('saltreach','tidebound','Saltreach Patrol','saltreach',2,2,'shipsSunk',7,'Clear the approaches before the next convoy.'),
  mission('kelpwatch','tidebound','Kelpwatch Hold','kelpwatch',2,2,'fortHp',65,'Hold the narrows with your fortress intact.'),
  mission('stormward','tidebound','Stormward Siege','stormward',3,2,'bossSunk',1,'Defeat the flagship at the stormward sea gate.','Tempest Crown'),
  mission('ironshoal','embercoast','Ironshoal Raid','ironshoal',3,2,'landings',2,'Keep landing parties from overrunning the shore.'),
  mission('ashfen','embercoast','Ashfen Defense','ashfen',3,2,'shipsSunk',9,'Destroy the bombardment fleet.'),
  mission('blackglass','embercoast','Blackglass Assault','blackglass',4,2,'bossSunk',1,'Break the flagship before the citadel falls.','Ember Leviathan'),
  mission('froststrand','northcrown','Froststrand Watch','froststrand',4,2,'fortHp',70,'Protect the keep through an intense two-wave assault.'),
  mission('aurorabay','northcrown','Aurora Blockade','aurorabay',4,2,'landings',2,'Break the blockade without yielding the beaches.'),
  mission('crownwatch','northcrown','Crownwatch Finale','crownwatch',5,2,'bossSunk',1,'Sink the last great flagship.','Crownbreaker'),
]);

const skill = (id, branch, name, description, cost, requires, effect) => frozen({
  id, branch, name, description, cost, requires:frozen(requires), effect:frozen(effect),
});
export const SKILLS = frozen([
  skill('gunnery-1','Gunnery','Gun Battery','Raise active cannon limit from 2 to 3.',1,[],{cannon:3}),
  skill('gunnery-2','Gunnery','Grand Battery','Raise active cannon limit to 4.',3,['gunnery-1'],{cannon:4}),
  skill('gunnery-3','Gunnery','Master Gunner','Raise active cannon limit to 6.',5,['gunnery-2'],{cannon:6}),
  skill('siege-1','Siegeworks','Mortar Foundry','Unlock one mortar; tap a locked ship again to fire.',1,[],{mortar:1}),
  skill('siege-2','Siegeworks','Siege Battery','Raise active mortar limit to 2.',3,['siege-1'],{mortar:2}),
  skill('siege-3','Siegeworks','Siege Master','Raise active mortar limit to 3.',5,['siege-2'],{mortar:3}),
  skill('watch-1','Coastal Watch','Lookout Corps','Raise active archer tower limit from 1 to 2.',1,[],{tower:2}),
  skill('watch-2','Coastal Watch','Coastal Garrison','Raise active archer tower limit to 3.',3,['watch-1'],{tower:3}),
  skill('watch-3','Coastal Watch','Guardian Towers','Raise active archer tower limit to 5.',5,['watch-2'],{tower:5}),
  skill('engineering-1','Engineering','Stonecraft','Unlock fortified wall upgrades.',1,[],{fortifiedWall:true}),
  skill('engineering-2','Engineering','Field Traps','Unlock single-use spike traps.',2,['engineering-1'],{spikeTrap:true}),
  skill('engineering-3','Engineering','Reinforced Gates','Improve new gate durability.',3,['engineering-2'],{reinforcedGate:true}),
  skill('engineering-4','Engineering','Master Mason','Repair 10 additional HP per action.',4,['engineering-3'],{repairBonus:true}),
  // Append new nodes after the original graph to preserve v0.5 save normalization.
  skill('gunnery-heavy','Gunnery','Heavy Cannon','Unlock a heavier, longer-range cannon that shares the active cannon limit.',2,['gunnery-1'],{heavyCannon:true}),
  skill('gunnery-range','Gunnery','Long Barrels','Increase standard cannon range by 18%.',1,['gunnery-1'],{cannonRange:1.18}),
  skill('watch-range','Coastal Watch','Far-Sight','Increase automatic archer range by 25%.',1,['watch-1'],{towerRange:1.25}),
  skill('watch-reload','Coastal Watch','Rapid Volley','Reduce each archer’s reload time by 20%.',1,['watch-1'],{towerReload:0.8}),
  skill('watch-crew-2','Coastal Watch','Twin Archers','Staff each tower with two independently aiming archers.',2,['watch-1'],{towerCrew:2}),
  skill('watch-crew-3','Coastal Watch','Triple Archers','Staff each tower with three independently aiming archers.',3,['watch-crew-2','watch-2'],{towerCrew:3}),
]);
export const BASE_UNLOCKS = frozen({
  cannon:2, mortar:0, tower:1, fortifiedWall:false, spikeTrap:false, reinforcedGate:false, repairBonus:false,
  heavyCannon:false, cannonRange:1, towerRange:1, towerReload:1, towerCrew:1,
});
const missionIndex = id => MISSIONS.findIndex(m => m.id === id);
const bySkill = new Map(SKILLS.map(s => [s.id,s]));
const owns = (profile,id) => profile.skills.includes(id);
const best = (profile,id) => profile.stars[id] || 0;
const empty = () => ({version:1,stars:{},skills:[]});
export const createProfile = empty;
export function availablePoints(profile) {
  return Math.max(0, MISSIONS.reduce((sum,m)=>sum+best(profile,m.id),0)
    - profile.skills.reduce((sum,id)=>sum+(bySkill.get(id)?.cost||0),0));
}
export function missionUnlocked(profile, missionId) {
  const index = missionIndex(missionId);
  return index >= 0 && (index===0 || best(profile,MISSIONS[index-1].id)>0);
}
export function skillAvailability(profile, skillId) {
  const node=bySkill.get(skillId);
  if(!node) return {ok:false,reason:'Unknown skill'};
  if(owns(profile,skillId)) return {ok:false,reason:'Unlocked'};
  const missing=node.requires.find(id=>!owns(profile,id));
  if(missing) return {ok:false,reason:'Requires '+bySkill.get(missing).name};
  if(availablePoints(profile)<node.cost) return {ok:false,reason:'Need '+node.cost+' skill point'+(node.cost===1?'':'s')};
  return {ok:true,reason:'Unlock for '+node.cost+' skill point'+(node.cost===1?'':'s')};
}
export function buySkill(profile,skillId) {
  return skillAvailability(profile,skillId).ok ? {...profile,skills:[...profile.skills,skillId]} : profile;
}
export function resetSkills(profile) {
  return profile.skills.length ? {...profile,skills:[]} : profile;
}
export function unlockSnapshot(profile) {
  const result={...BASE_UNLOCKS};
  for(const node of SKILLS) if(owns(profile,node.id)) Object.assign(result,node.effect);
  return frozen(result);
}
export function recordMissionResult(profile,result) {
  if(!result?.success || !missionUnlocked(profile,result.missionId) || !Number.isInteger(result.stars)
      || result.stars<1 || result.stars>3 || result.stars<=best(profile,result.missionId)) return profile;
  return {...profile,stars:{...profile.stars,[result.missionId]:result.stars}};
}
// Rebuild only a legal sequential star history and affordable, prerequisite-valid skills.
// Unknown versions are not silently interpreted as the current format.
export function parseProfile(raw) {
  let saved;
  try { saved=typeof raw==='string'?JSON.parse(raw):raw; } catch {return empty();}
  if(!saved || saved.version!==1 || !saved.stars || Array.isArray(saved.stars)
    || typeof saved.stars!=='object' || !Array.isArray(saved.skills)) return empty();
  let profile=empty();
  for(const m of MISSIONS) {
    const stars=Object.hasOwn(saved.stars,m.id)?saved.stars[m.id]:0;
    if(!Number.isInteger(stars)||stars<1||stars>3) break;
    profile=recordMissionResult(profile,{missionId:m.id,success:true,stars});
  }
  const requested=new Set(saved.skills.filter(id=>typeof id==='string'));
  for(const node of SKILLS) if(requested.has(node.id)) profile=buySkill(profile,node.id);
  return profile;
}
export function serializeProfile(profile) {return JSON.stringify(parseProfile(profile));}
export function missionObjectiveLabel(mission) {
  const {type,target}=mission.objective;
  if(type==='shipsSunk') return 'Sink '+target+' ships';
  if(type==='landings') return 'Allow at most '+target+' landings';
  if(type==='fortHp') return 'Finish with at least '+target+' fort HP';
  if(type==='bossSunk') return 'Sink '+(mission.bossName||'the flagship');
  if(type==='survive') return 'Survive '+target+' wave'+(target===1?'':'s');
  return 'Repel the siege';
}
