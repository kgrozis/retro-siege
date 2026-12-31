/** Mobile war table and validated save state. The simulation is never serialized. */
import {
  KINGDOMS, MISSIONS, SKILLS, createProfile, parseProfile, serializeProfile,
  availablePoints, missionUnlocked, buySkill, resetSkills, unlockSnapshot,
  recordMissionResult, missionObjectiveLabel, skillAvailability
} from './campaign.js?v=0.5.0';

const missionById = id => MISSIONS.find(m => m.id === id);
const skillById = id => SKILLS.find(s => s.id === id);
const starText = n => '★'.repeat(n) + '☆'.repeat(3-n);
const bestStars = (profile, id) => profile.stars[id] || 0;
const profileKey = difficulty => 'retro-siege.campaign.v1.' + difficulty;
const totalStars = profile => MISSIONS.reduce((sum,m)=>sum+bestStars(profile,m.id),0);
const nextMission = profile => MISSIONS.find(m=>missionUnlocked(profile,m.id)&&!bestStars(profile,m.id)) ||
  [...MISSIONS].reverse().find(m=>missionUnlocked(profile,m.id)) || MISSIONS[0];

export function mountCampaignUI({doc, getStorage, confirm, onChange, initialDifficulty='normal'}) {
  const $ = id => doc.getElementById(id);
  const hub = $('campaignHub'), viewport=$('canvasViewport');
  const references = Object.fromEntries([
    'campaignProgress','campaignPoints','campaignTabs','missionsTab','skillsTab','campaignNotice',
    'campaignMissionView','missionKingdom','missionStars','missionName','missionDescription',
    'missionObjective','missionSequence','missionList','campaignSkillView','skillPoints',
    'skillList','respec','campaignResult','missionResultLabel','missionResultHeading',
    'missionResultStars','missionResultDetail','missionResultReward','missionResultStats'
  ].map(id=>[id,$(id)]));
  const setText=(el,text)=>{if(el)el.textContent=String(text??'');};
  const setHidden=(el,hidden)=>{if(el)el.hidden=hidden;};
  const setPressed=(el,pressed)=>{el?.setAttribute('aria-pressed',String(pressed));};
  const create=(tag,className,text)=>{
    const el=doc.createElement(tag);
    if(className)el.className=className;
    if(text!=null)setText(el,text);
    return el;
  };

  let difficulty=initialDifficulty;
  let profile=createProfile(), selectedMissionId=MISSIONS[0].id;
  let view='missions', shown=false, showingResult=false, storageIssue=false;
  const profiles=new Map(), selections=new Map(), missionCards=new Map(), kingdomStats=new Map(), skillCards=new Map();

  // Local failures retain in-tab progress; do not overwrite storage on a mere read.
  function readProfile(mode) {
    if(profiles.has(mode))return profiles.get(mode);
    let loaded=createProfile();
    try { loaded=parseProfile(getStorage().getItem(profileKey(mode))); }
    catch { storageIssue=true; }
    profiles.set(mode,loaded);
    return loaded;
  }
  function saveProfile(next) {
    // Re-validate even when supplied by pure progression helpers.
    profile=parseProfile(serializeProfile(next));
    profiles.set(difficulty,profile);
    try { getStorage().setItem(profileKey(difficulty),serializeProfile(profile)); }
    catch { storageIssue=true; }
  }

  function choose(id,notify=true) {
    if(!missionUnlocked(profile,id))return false;
    selectedMissionId=id;selections.set(difficulty,id);
    update();
    if(notify)onChange?.();
    return true;
  }
  function selectDifficulty(next) {
    if(!['easy','normal','hard'].includes(next))return;
    difficulty=next;profile=readProfile(next);
    const savedSelection=selections.get(next);
    selectedMissionId=savedSelection&&missionUnlocked(profile,savedSelection)?savedSelection:nextMission(profile).id;
    selections.set(next,selectedMissionId);
    update();
  }

  function setView(next) {
    if(showingResult || !['missions','skills'].includes(next))return;
    view=next;
    setHidden(references.campaignMissionView,view!=='missions');
    setHidden(references.campaignSkillView,view!=='skills');
    setPressed(references.missionsTab,view==='missions');setPressed(references.skillsTab,view==='skills');
    if(hub)hub.scrollTop=0;
    update();
  }
  references.missionsTab?.addEventListener('click',()=>{if(shown)setView('missions');});
  references.skillsTab?.addEventListener('click',()=>{if(shown)setView('skills');});

  // Dynamic cards maintain stable DOM/focus; refresh just their explicit state.
  if(references.missionList)for(const kingdom of KINGDOMS){
    const group=create('section','kingdom-group');group.setAttribute('aria-label',kingdom.name);
    const head=create('div','kingdom-head');
    head.appendChild(create('h3','',kingdom.name));
    const count=create('span','kingdom-progress');head.appendChild(count);kingdomStats.set(kingdom.id,count);
    group.appendChild(head);
    group.appendChild(create('p','kingdom-description',kingdom.description));
    const grid=create('div','mission-grid');
    for(const mission of MISSIONS.filter(m=>m.kingdomId===kingdom.id)){
      const button=create('button','mission-card');button.type='button';button.id='mission-'+mission.id;
      const name=create('strong','',mission.name);
      const status=create('span','mission-card-status');
      const stars=create('span','stars');
      button.appendChild(name);button.appendChild(status);button.appendChild(stars);
      button.addEventListener('click',()=>{if(!shown||showingResult)return; if(choose(mission.id)&&hub)hub.scrollTop=0;});
      grid.appendChild(button);missionCards.set(mission.id,{button,status,stars});
    }
    group.appendChild(grid);references.missionList.appendChild(group);
  }
  if(references.skillList)for(const branch of [...new Set(SKILLS.map(s=>s.branch))]){
    const branchEl=create('section','skill-branch');branchEl.setAttribute('aria-label',branch);
    branchEl.appendChild(create('h3','',branch));
    for(const skill of SKILLS.filter(s=>s.branch===branch)){
      const card=create('article','skill-card');
      card.appendChild(create('h4','',skill.name));
      card.appendChild(create('p','skill-description',skill.description));
      if(skill.requires.length)card.appendChild(create('p','skill-prereq','Requires: '+skill.requires.map(id=>skillById(id)?.name||id).join(', ')));
      const button=create('button','skill-buy');button.type='button';button.id='skill-'+skill.id;
      button.addEventListener('click',()=>{
        if(!shown||showingResult||view!=='skills')return;
        const next=buySkill(profile,skill.id);
        if(next===profile)return;
        if(!confirm('Unlock '+skill.name+' for '+skill.cost+' skill point'+(skill.cost===1?'':'s')+'? '+skill.description))return;
        saveProfile(next);update();onChange?.();
      });
      card.appendChild(button);branchEl.appendChild(card);skillCards.set(skill.id,{button,card});
    }
    references.skillList.appendChild(branchEl);
  }
  references.respec?.addEventListener('click',()=>{
    if(!shown||showingResult||view!=='skills'||!profile.skills.length)return;
    if(!confirm('Reset all fortress skills and refund their points? Completed missions and best stars stay saved.'))return;
    saveProfile(resetSkills(profile));update();onChange?.();
  });

  function update(){
    const completed=MISSIONS.filter(m=>bestStars(profile,m.id)>0).length;
    const total=totalStars(profile),points=availablePoints(profile);
    setText(references.campaignProgress,completed+'/'+MISSIONS.length+' missions · '+total+'/'+MISSIONS.length*3+' stars');
    setText(references.campaignPoints,points+' skill point'+(points===1?'':'s'));
    setText(references.skillPoints,points+' available / '+total+' earned');
    setHidden(references.campaignNotice,!storageIssue);
    setText(references.campaignNotice,storageIssue?'Storage is unavailable. Campaign progress stays in this tab only.':'');
    const mission=missionById(selectedMissionId);
    if(mission){
      setText(references.missionKingdom,KINGDOMS.find(k=>k.id===mission.kingdomId)?.name);
      setText(references.missionName,mission.name);
      setText(references.missionDescription,mission.description);
      setText(references.missionObjective,'★ Repel the fleet'+(mission.boss?' and sink the flagship':'')+
        ' · ★★ '+missionObjectiveLabel(mission)+' · ★★★ Finish with 75+ fort HP');
      setText(references.missionSequence,mission.waveCount+' wave'+(mission.waveCount===1?'':'s')+
        ' · Starting wave '+mission.startWave+(mission.boss?' · Flagship: '+mission.bossName:''));
      setText(references.missionStars,starText(bestStars(profile,mission.id)));
    }
    for(const [id,card] of missionCards){
      const unlocked=missionUnlocked(profile,id),stars=bestStars(profile,id),selected=id===selectedMissionId;
      card.button.disabled=!unlocked;
      setPressed(card.button,selected);
      card.button.classList.toggle('mission-selected',selected);
      card.button.setAttribute('data-state',stars?'completed':unlocked?'available':'locked');
      setText(card.status,stars?'Completed':unlocked?(selected?'Selected':'Available'):'Locked · Finish prior mission');
      setText(card.stars,starText(stars));
      card.button.setAttribute('aria-label',missionById(id).name+', '+(unlocked?(stars?stars+' of 3 best stars':'available'):'locked'));
    }
    for(const kingdom of KINGDOMS){
      const list=MISSIONS.filter(m=>m.kingdomId===kingdom.id);
      const complete=list.filter(m=>bestStars(profile,m.id)>0).length;
      setText(kingdomStats.get(kingdom.id),complete+'/'+list.length);
    }
    for(const [id,{button,card}] of skillCards){
      const skill=skillById(id),available=skillAvailability(profile,id),owned=profile.skills.includes(id);
      button.disabled=!available.ok;
      setText(button,available.ok?'Unlock · '+skill.cost+' pt'+(skill.cost===1?'':'s'):owned?'Unlocked · '+skill.cost+' pt'+(skill.cost===1?'':'s'):available.reason+' · '+skill.cost+' pt'+(skill.cost===1?'':'s'));
      card.setAttribute('data-state',owned?'owned':available.ok?'available':'locked');
      button.setAttribute('aria-label',skill.name+', '+available.reason);
    }
    if(references.respec)references.respec.disabled=profile.skills.length===0;
  }
  function hide(){
    shown=false;showingResult=false;
    setHidden(hub,true);setHidden(viewport,false);
  }
  function showHub({preferNext=false}={}){
    shown=true;showingResult=false;
    setHidden(hub,false);setHidden(viewport,true);
    setHidden(references.campaignTabs,false);setHidden(references.campaignResult,true);
    if(preferNext){selectedMissionId=nextMission(profile).id;selections.set(difficulty,selectedMissionId);}
    setView('missions');
  }
  function finish(result){
    // Controller calls only once per terminal attempt; pure helper is idempotent too.
    const previous=bestStars(profile,result.missionId);
    const next=recordMissionResult(profile,result);
    if(next!==profile)saveProfile(next);
    const earned=Math.max(0,bestStars(profile,result.missionId)-previous);
    const mission=missionById(result.missionId);
    shown=showingResult=true;
    setHidden(hub,false);setHidden(viewport,true);setHidden(references.campaignTabs,true);
    setHidden(references.campaignMissionView,true);setHidden(references.campaignSkillView,true);
    setHidden(references.campaignResult,false);
    setText(references.missionResultLabel,result.success?'Victory':'Mission failed');
    setText(references.missionResultHeading,mission?.name||'Mission report');
    setText(references.missionResultStars,starText(result.success?Math.max(0,Math.min(3,result.stars||0)):0));
    setText(references.missionResultDetail,(result.reason||'')+'\n'+(mission?missionObjectiveLabel(mission):'')+
      ' · '+(result.objectiveMet?'Completed':'Not completed'));
    setText(references.missionResultReward,earned?'+'+earned+' skill point'+(earned===1?'':'s')+' earned. '+(storageIssue?'New best retained in this tab.':'New best saved.'):
      result.success?'No extra points — only improved best stars award points.':'No stars or points earned. Try again.');
    setText(references.missionResultStats,
      (result.wavesCleared??0)+' waves cleared · '+Math.max(0,Math.ceil(result.fortHp??0))+' fort HP\n'+
      (result.shipsSunk??0)+' ships sunk · '+(result.infantryDefeated??0)+' infantry defeated · '+(result.landings??0)+' landings');
    update();if(hub)hub.scrollTop=0;
  }

  selectDifficulty(initialDifficulty);
  hide();
  return {
    setDifficulty:selectDifficulty, showHub, hide, finish,
    get difficulty(){return difficulty;},
    get mission(){return missionById(selectedMissionId);},
    get profile(){return profile;},
    get unlocked(){return unlockSnapshot(profile);},
    canStart(){return shown&&!showingResult&&missionUnlocked(profile,selectedMissionId);}
  };
}
