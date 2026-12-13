/* Original directions based on the six-act route at https://pathofexile.gg/campaign/
   Rows are zone aliases | action | optional reward. Side trips are included. */
const acts=[
[1,15,`Riverbank|Defeat the Bloated Miller and follow the road into town.
Clearfell Encampment|Speak with Renly. Use the waypoint to resume your current quest.
Clearfell|Find Beira and use her drop. Look for the Grelwood exit.|+10% cold resistance
Mud Burrow|Optional cave. Defeat the Devourer, then return to Clearfell.
Grelwood|Find Una and the Red Vale. Return with the spikes to free the Hooded One.
Red Vale|Search all three obelisks. Beat the Rust King and return to the tree.
Grim Tangle|Ask Una to clear the passage. Get past Ervig to the cemetery.
Cemetery of the Eternals|Collect both tomb keys, open the gate and confront Lachlann.
Mausoleum of the Praetor|Defeat Draven for his key. Return to the cemetery.
Tomb of the Consort|Defeat Asinia for her key. Return to the cemetery.
Hunting Grounds|Find the Crowbell. Take the Freythorn detour before Ogham Farmlands.|2 weapon set points
Freythorn|Cleanse three small altars. Start the large ritual, beat the King in the Mists and use the Gembloom Skull.|+30 Spirit · Spirit gem
Ogham Farmlands|Find the lute box near the checkpoint. Take the lute back to Una.|2 weapon set points
Ogham Village|Recover the tools for Renly and defeat the Executioner.|Salvage bench
Manor Ramparts|Reach the manor entrance. Check your cold resistance before the finale.
Ogham Manor|Defeat Candlemass for the life bonus. Descend and face Count Geonor.|+20 maximum life`],
[16,31,`Vastiri Outskirts|Find Rathbreaker, then meet Zarka.
Ardura Caravan|Speak to Asala and select your destination on the desert map.
Mawdun Quarry/Mawdun Mine|Follow the rails. Defeat Rudja and release Risu.
Traitor's Passage|Open the seals and fight Balbala for the trial key.|Balbala’s Barya
Trial of the Sekhemas|Use the Barya and finish the trial.|First Ascendancy
Halani Gates|Call Asala at the gate. Fight Jamanra and regroup at the caravan.
Mastodon Badlands/Bone Pits|Collect the Sun Clan relic. Defeat Iktab and Ekbab for the tusks.
Lightless Passage/Well of Souls|Optional detour from the Badlands. Explore the well.
Keth|Collect the Kabala Clan relic and defeat Kabala.|2 weapon set points
Lost City/Buried Shrines/Heart of Keth|Reach Azarian and activate the water shrine.
Valley of the Titans|Use both clan relics at the medallion. Activate the seals.|+1 charm slot · Clan choice
Titan Grotto|Defeat Zalmarath and bring the ruby to the caravan.
Deshar|Recover the letter from the fallen Dekhara. Return it to Shambrin.|2 weapon set points
Path of Mourning|Follow the route up to the spires.
Spires of Deshar|Touch the Sisters of Garukhan shrine before confronting Tor Gul.|+10% lightning resistance
Dreadnought/Dreadnought Vanguard|Cross the moving platforms and defeat Jamanra.`],
[33,45,`Sandswept Marsh|Find the path to the Ziggurat Encampment.
Ziggurat Encampment|Meet Alva and Oswald. Check the current stage of the waterway quest.
Jungle Ruins|Defeat Mighty Silverfist. Look for Vaal beacons and the Venom Crypts.|2 weapon set points
Venom Crypts|Take the venom to Servi and choose a permanent bonus.|Threshold or mana regeneration
Infested Barrens|Meet Alva by the waypoint and activate the beacon.
Chimeral Wetlands|Defeat Xyclucian and collect the trial key.|Inscribed Ultimatum
Trial of Chaos/Temple of Chaos|Spend the trial key and complete the rooms.|Second Ascendancy
Jiquani's Machinarium|Open the side room with a small core and defeat Blackjaw. Use the Flame Core.|+10% fire resistance
Jiquani's Sanctum|Power both generators and defeat Zicoatl.
Matlan Waterways|Use the core at the altar and drain the canal.
Azak Bog|Defeat Ignagduk and consume the skull.|+30 Spirit
Drowned City|Find the Molten Vault and Apex exits.
Molten Vault|Recover the hammer from Mektul and return it to Oswald.|Reforging bench
Apex of Filth|Defeat the Queen of Filth for the idol.
Temple of Kopec|Reach Ketzuli and use cover during the fight.
Utzaal|Defeat Viper Napuatzi. Look for a Sacrificial Heart before leaving.
Aggorat|Use the heart and dagger at the altar.|2 weapon set points
Black Chambers|Confront Doryani to finish the act.`],
[46,53,`Kingsmarch|Choose an island. Gather four map pieces before Plunder’s Point.
Whakapanu Island/Singing Caverns|Search the petrified pirate. Take the shark fin to Kaimana.|Map piece · Lesson choice
Shrike Island|Search the corpse nest near the end of the island.|Map piece
Abandoned Prison|Get the chapel key and defeat Forael. Choose a statue blessing.|Flask recovery choice
Isle of Kin/Volcanic Warrens|Search the flayed sailor. Hunt the Blind Beast and use the potion.|Map piece · +10% lightning resistance
Eye of Hinekora|Free Matiki and visit the Silent Hall.|+5% maximum mana
Halls of the Dead|Complete the three tests and face Yama.|Three tattoo choices
Trial of the Ancestors|Speak to Navali for the Tattoo of Hinekora.|2 weapon set points
Kedge Bay|Open the Dead Man’s Chest.|Map piece
Journey's End|Defeat Omniphobia and report to Tujen.|2 weapon set points
Plunder's Point|Bring all four map pieces to Makoru and finish the expedition.
Arastas/Excavation|Follow the missionary and break the shield to reach Torvian.
Ngakanu/Heart of the Tribe|Turn in the shark fin if held. Confront Tavakai.`],
[54,60,`Oriath Harbour|Free Cedrus at the walls and follow him past Odyg.
Hideaway|Talk with Cedrus and the Hooded One to advance the story.
Slums of Theopolis|Find the entrance to the Cisterns.
Cisterns|Clear the roach nests for Elwynian and use the vial. Defeat the Vermin Lord.|+5% maximum life
Plaza of Patrons|Fight the Colossus. Call Cedrus to start Dear Veronica.
Grand Arena|Defeat Thrax and return to the Hideaway for the book.|2 weapon set points
Eternal Pantheon|Find the temple and summon Cedrus.
Hallowed Tombs|Defeat Caelus. Look for the Blighted Crypt detour.
Blighted Crypt|Call Elwynian and kill the Heart of the Blight. Use its skull.|+40 Spirit
Gardens of Cecilia|Continue toward the Fallen Estates.
Fallen Estates|Call Cedrus and Elwynian at the gate.
Estate of the High Templar|Search for four busts and return to Elwynian.
Den of Pleasure/Theater of Flesh|Defeat Armando in the theater.|2 weapon set points
Undercroft|Find the route into the Cradle of the Nine.
Cradle of the Nine|Watch the ceremony and inspect the sarcophagus.
Procession Hall|Defeat Nero and continue to the terraces.
Noble Terraces|Reach the Sea Gate and follow the procession.
Square of the Saviour|Defeat Lumerius to reach the final act.`],
[61,64,`All That Remains|Talk to the Hooded One and enter the Expanse.
Corrupted Expanse|Free the three dreamers in any order, then enter Oriana’s dream.
Asala's Dream|Free Asala and beat her dream form. Return to the Expanse.
Doryani's Dream|Free Doryani and defeat his dream form. Return to the Expanse.
Tavakai's Dream|Free Tavakai and defeat his dream form. Return to the Expanse.
Oriana's Dream/Church of the Fractured|Follow Oriana into the church and defeat her.|2 weapon set points
Domain of the Beast|Locate the entrance to the Nexus.
Nexus of Nightmare|Defeat the Beast, use its book and speak with Doryani.|2 weapon set points
Ziggurat Refuge|Campaign complete. Start your endgame mapping journey.`]
];
const routes=acts.flatMap(([low,high,text],i)=>text.split('\n').map(row=>{
 const [names,task,bonus]=row.split('|'),aliases=names.split('/');
 return {name:aliases[0],aliases,task,bonus,act:i+1,range:low+'–'+high};
}));
const normalize=s=>s.toLowerCase().replace(/^the /,'').replace(/[^a-z0-9]/g,'');
const lookup=s=>routes.findIndex(r=>r.aliases.some(n=>normalize(n)===normalize(s)));
// Encounters outside the main campaign sequence. Return to the last campaign field.
const sideAreas=[
 'Forest Outpost/Corrupted Hamlet/Threatened Village/Crimson Cemetery/Ogham Prison',
 'Bandit Caravan/Sacred Temple/Arid Reservoir/Serpent Clan Stronghold/Fortified Gate',
 'Azak Village/Imperilled Encampment/Menacing Ritual Site/Foreboding Village',
 'Kinfolk Bestiary/Lost Men Ritual Site/Raider Village/Embattled Tribe',
 'Garrisoned Estate/Twilight Watchtower/Enslavement Quarry/Heretical Temple'
];
sideAreas.forEach((areas,i)=>areas.split('/').forEach(name=>routes.push({
 name,aliases:[name],act:i+1,range:acts[i].slice(0,2).join('–'),side:true,
 task:'Follow the encounter objective on your quest tracker. Return to your campaign area when finished.'
})));
const detours={
 'Mud Burrow':'Grelwood',
 'Tomb of the Consort':'Hunting Grounds',
 'Trial of the Sekhemas':'Halani Gates',
 'Lightless Passage':'Keth',
 'Trial of Chaos':"Jiquani's Machinarium",
 'Freythorn':'Ogham Farmlands'
};
function nextStep(index,done,log,following){
 const r=routes[index];
 if(following&&(log.town||r.side)){
   const prior=lookup(log.field||log.previous||'');
   if(prior>=0&&prior!==index&&routes[prior].act===r.act&&!routes[prior].side)
     return {target:routes[prior],resume:true};
 }
 if(r.side)return {};
 const visited=new Set(following?log.visited:[]);
 if(r.name==='Hunting Grounds'&&(visited.has(lookup('Freythorn'))||done.has('Freythorn'))&&!done.has('Ogham Farmlands')){
   return {target:routes[lookup('Ogham Farmlands')]};
 }
 if(r.name==='Grelwood'&&visited.has(lookup('Red Vale')))return {target:routes[lookup('Grim Tangle')]};
 if(r.name==='Clearfell'&&visited.has(lookup('Mud Burrow')))return {target:routes[lookup('Grelwood')]};
 const onward=routes.slice(index+1).find(x=>!x.side&&!done.has(x.name));
 if(r.name==='Cemetery of the Eternals'){
   const missing=['Mausoleum of the Praetor','Tomb of the Consort'].find(name=>!done.has(name)&&!visited.has(lookup(name)));
   return {target:routes[lookup(missing||'Hunting Grounds')]};
 }
 if(r.name==='Mausoleum of the Praetor'||r.name==='Tomb of the Consort'){
   return {target:routes[lookup('Cemetery of the Eternals')]};
 }
 const suggested=routes[lookup(detours[r.name]||'')];
 return {target:suggested&&!done.has(suggested.name)?suggested:onward};
}
if(typeof module!=='undefined')module.exports={routes,lookup,nextStep};


// Zone names are stable keys for existing profile data. Kills are independent of rewards.
const bosses={
 'Riverbank':['Bloated Miller'],Clearfell:['Beira'],'Mud Burrow':['The Devourer'],'Red Vale':['Rust King'],'Grim Tangle':['Ervig'],
 'Cemetery of the Eternals':['Lachlann'],'Mausoleum of the Praetor':['Draven'],'Tomb of the Consort':['Asinia'],'Hunting Grounds':['The Crowbell'],Freythorn:['King in the Mists'],'Ogham Village':['The Executioner'],'Ogham Manor':['Candlemass','Count Geonor'],
 'Vastiri Outskirts':['Rathbreaker'],'Mawdun Quarry':['Rudja'],"Traitor's Passage":['Balbala'],'Halani Gates':['Jamanra'],'Mastodon Badlands':['Iktab & Ekbab'],Keth:['Kabala'],'Lost City':['Azarian'],'Titan Grotto':['Zalmarath'],'Spires of Deshar':['Tor Gul'],Dreadnought:['Jamanra'],
 'Jungle Ruins':['Mighty Silverfist'],'Chimeral Wetlands':['Xyclucian'],"Jiquani's Machinarium":['Blackjaw'],"Jiquani's Sanctum":['Zicoatl'],'Azak Bog':['Ignagduk'],'Molten Vault':['Mektul'],'Apex of Filth':['Queen of Filth'],'Temple of Kopec':['Ketzuli'],Utzaal:['Viper Napuatzi'],'Black Chambers':['Doryani'],
 'Whakapanu Island':['Great White One','Diamora'],'Abandoned Prison':['Forael'],'Isle of Kin':['Blind Beast'],'Halls of the Dead':['Yama'],"Journey's End":['Omniphobia'],Arastas:['Torvian'],Ngakanu:['Tavakai'],
 'Oriath Harbour':['Odyg'],Cisterns:['Vermin Lord'],'Plaza of Patrons':['Profane Colossus'],'Grand Arena':['Thrax'],'Hallowed Tombs':['Caelus'],'Blighted Crypt':['Heart of the Blight'],'Den of Pleasure':['Armando'],'Procession Hall':['Nero'],'Square of the Saviour':['Lumerius'],
 "Asala's Dream":['Asala'],"Tavakai's Dream":['Tavakai'],"Doryani's Dream":['Doryani'],"Oriana's Dream":['Oriana'],'Nexus of Nightmare':['The Beast']
};
Object.assign(bosses,{
 Grelwood:['Brambleghast'],'Mawdun Quarry':['Rudja','Rashida'],
 'Mastodon Badlands':['Iktab & Ekbab','Og'], 'Sandswept Marsh':['Rootdredge'],
 "Journey's End":['Omniphobia','Captain Hartlin'],'Shrike Island':['Scourge of the Skies'],
 'Isle of Kin':['Blind Beast','Krutog'],Arastas:['Torvian','Benedictus'],
 'Slums of Theopolis':['Ursea'],'Gardens of Cecilia':['Anatolia'],
 'Fallen Estates':['Gemling Commander'],'Cradle of the Nine':['Rector Austerus'],
 'Blighted Crypt':['Heart of the Blight','Blighted Revulsion']
});
function objectives(r){
 const items=(bosses[r.name]||[]).map(name=>({key:r.name+'|'+name,name,kind:'Boss'}));
 if(r.bonus)items.push({key:r.name,name:r.bonus,kind:'Reward'});
 return items;
}
function pathTo(links,start,end){
 if(start<0||end<0)return [];
 const queue=[[start]],seen=new Set([start]);
 for(const route of queue){
   const at=route.at(-1);
   if(at===end)return route;
   for(const [a,b] of links){
     const n=a===at?b:b===at?a:-1;
     if(n>=0&&!seen.has(n)){seen.add(n);queue.push([...route,n])}
   }
 }
 return [];
}
if(typeof module!=='undefined')Object.assign(module.exports,{pathTo,objectives,bosses});
// Match only quest-derived stats. Equipment, regular passive allocations and
// total character stats are deliberately excluded.
function questEvidence(data){
 const c=data?.character??data;
 const stats=c?.passives?.quest_stats;
 if(typeof c?.name!=='string'||!c.name.trim()||!Array.isArray(stats)||!stats.every(x=>typeof x==='string'))
   throw Error('Choose a PoE2 character JSON with a name and passives.quest_stats.');
 const confirmed=new Set(),unresolved=[];
 const known=[
  [/^\+?10% (?:to )?cold resistance$/,'Clearfell'],
  [/^\+?10% (?:to )?fire resistance$/,"Jiquani's Machinarium"],
  [/^\+?20 (?:to )?maximum life$/,'Ogham Manor'],
  [/^\+?5% increased maximum mana$/,'Eye of Hinekora'],
  [/^\+?5% increased maximum life$/,'Cisterns'],
  [/^\+?40 (?:to )?spirit$/,'Blighted Crypt'],
  [/^\+?1 (?:to )?(?:maximum )?charm slots?$/,'Valley of the Titans']
 ];
 for(const raw of stats){
   const clean=raw.toLowerCase().replace(/\[([^\]|]+\|)?([^\]]+)\]/g,'$2').replace(/\s+/g,' ').trim();
   const match=known.find(([rx])=>rx.test(clean));
   if(match)confirmed.add(match[1]);
   else unresolved.push(raw.slice(0,150));
 }
 // A single +30 Spirit or +10% Lightning entry has two possible sources.
 for(const [pattern,pair] of [[/^\+?30 (?:to )?spirit$/i,['Freythorn','Azak Bog']],[/^\+?10% (?:to )?lightning resistance$/i,['Spires of Deshar','Isle of Kin']]]){
   const entries=unresolved.filter(x=>pattern.test(x.trim()));
   if(entries.length===2){
     for(const key of pair)confirmed.add(key);
     for(const x of entries)unresolved.splice(unresolved.indexOf(x),1);
   }
 }
 return {name:c.name.slice(0,80),confirmed:[...confirmed],unresolved};
}
function logEvidence(state,msg,at){
 const i=lookup(state.zone||''),r=routes[i];
 if(!r||state.loading)return;
 const speaker=msg.match(/^([^:]{2,90}): /)?.[1]?.toLowerCase().replace(/^the /,'');
 for(const name of bosses[r.name]||[]){
   const base=name.toLowerCase().replace(/^the /,'');
   const names=base==='iktab & ekbab'?['iktab','ekbab']:[base];
   if(speaker&&names.some(n=>speaker===n||speaker.startsWith(n+', ')||speaker.startsWith(n+' of ')||speaker.startsWith(n+' the '))){
     if(base==='lachlann'&&speaker!=='lachlann of endless lament')continue;
     state.encounters??={};
     state.encounters[r.name+'|'+name]=at;
   }
 }
 // Only retain recognized system notifications, never player chat.
 const reward=msg.match(/^: You have received (\d{1,2}) (Weapon Set Passive Skill Points?|Passive Skill Points?|Ascendancy Skill Points?)\.?$/i);
 const stat=msg.match(/^: You have (?:received|gained) (\+?\d{1,3}%? (?:to |increased )?(?:Spirit|Maximum Life|Maximum Mana|Cold Resistance|Fire Resistance|Lightning Resistance|Charm Slots?|Stun Threshold|Elemental Ailment Threshold|Mana Regeneration Rate|Life Recovery from Flasks|Mana Recovery from Flasks))\.?$/i);
 const killed=msg.match(/^: You have (?:defeated|slain|killed) ([^:!?.]{2,85})[.!]?$/i);
 if(killed){
   const boss=(bosses[r.name]||[]).find(b=>normalize(killed[1].split(',')[0])===normalize(b));
   if(boss){state.notifications??=[];state.notifications.push({kill:boss,label:'Defeated '+boss,zone:r.name,at})}
   return;
 }
 if(!reward&&!stat)return;
 const label=reward?reward[1]+' '+reward[2]:stat[1];
 state.notifications??=[];
 state.notifications.push({label,zone:r.name,at,from:state.town?state.field:undefined});
 if(state.notifications.length>60)state.notifications.shift();
}
if(typeof module!=='undefined')Object.assign(module.exports,{questEvidence,logEvidence});
// Act I at the default map scale. Locate the map from the pattern of
// waypoint centers instead of assuming the camera has stayed still.
function actOneIcons(image,alignment){
 const canvas=document.createElement('canvas');
 const w=canvas.width=1680,h=canvas.height=945;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h).data;
 const anchors=[[511,356],[600,545],[769,566],[999,415],[1177,583],[1367,393],[854,145],[1297,102]];
 const blue=(x,y)=>{
   if(x<0||x>=w||y<0||y>=h)return false;
   const i=4*(x+w*y);
   return pixels[i+2]>175&&pixels[i+2]-pixels[i]>58&&pixels[i+1]>95;
 };
 let score=0,dx,dy;
 for(let y=72;y<780;y+=3)for(let x=60;x<1620;x+=3){
   if(!blue(x,y))continue;
   for(const [a,b] of anchors){
     const tx=x-a,ty=y-b;
     let hits=0,quality=0;
     for(const [u,v] of anchors){
       let n=0;
       for(const [i,j] of [[-6,0],[6,0],[0,-6],[0,6],[4,4],[-4,-4]])if(blue(u+tx+i,v+ty+j))n++;
       if(n>=3){hits++;quality+=n}
     }
     if(hits>=4&&quality>score){dx=tx;dy=ty;score=quality}
   }
 }
 if(!score)return [];
 if(alignment)Object.assign(alignment,{dx,dy,score});
 const gray=(x,y)=>pixels[(x+y*w)*4+1];
 // Look for both dark diagonal strokes, a pale forehead and a gray jaw.
 function crossed(a,b){
   const cx=a+dx,cy=b+dy;
   if(cx<30||cx>w-30||cy<68||cy>835)return false;
   for(let y=cy-4;y<=cy+4;y++)for(let x=cx-4;x<=cx+4;x++){
     let dark=0,bright=0;
     for(const i of [-8,-6,-4,-2,0,2,4,6,8]){
       if(gray(x+i,y+i)<58)dark++;
       if(gray(x+i,y-i)<58)dark++;
     }
     for(const i of [-4,-2,0,2,4])for(const j of [-12,-10,-8]){
       const k=4*(x+i+w*(y+j));
       if(pixels[k+1]>86&&pixels[k+1]<173&&Math.abs(pixels[k]-pixels[k+2])<25)bright++;
     }
     if(dark>=14&&bright>=10&&gray(x,y)<56&&gray(x,y+7)>62)return true;
   }
   return false;
 }
 const pins=[['Freythorn',1066,446],['Hunting Grounds',1165,636],['Cemetery of the Eternals',1336,487],['Mud Burrow',778,239]];
 return pins.filter(([,x,y])=>crossed(x,y)).map(([zone])=>zone);
}
// Gated destinations only. Nonlinear island and desert visits alone are not clears.
// A named encounter is also required and must precede the later arrival.
const gates=[
 ['Riverbank','Clearfell'],['Red Vale','Grim Tangle'],['Mausoleum of the Praetor','Hunting Grounds'],
 ['Tomb of the Consort','Hunting Grounds'],['Cemetery of the Eternals','Hunting Grounds'],
 ['Ogham Village','Manor Ramparts'],['Ogham Manor','Vastiri Outskirts','Count Geonor'],
 ['Vastiri Outskirts','Ardura Caravan'],['Mawdun Quarry','Dreadnought','Rudja'],
 ['Halani Gates','Dreadnought'],['Mastodon Badlands','Dreadnought','Iktab & Ekbab'],
 ['Lost City','Dreadnought'],['Titan Grotto','Dreadnought'],['Spires of Deshar','Dreadnought'],
 ['Dreadnought','Sandswept Marsh'],["Jiquani's Sanctum",'Drowned City'],
 ['Apex of Filth','Temple of Kopec'],['Temple of Kopec','Utzaal'],['Utzaal','Aggorat'],
 ['Black Chambers','Kingsmarch'],['Arastas','Ngakanu','Torvian'],['Ngakanu','Oriath Harbour'],
 ['Oriath Harbour','Hideaway'],['Plaza of Patrons','Eternal Pantheon'],
 ['Hallowed Tombs','Gardens of Cecilia'],['Cradle of the Nine','Procession Hall'],
 ['Procession Hall','Noble Terraces'],['Square of the Saviour','All That Remains'],
 ["Asala's Dream","Oriana's Dream"],["Doryani's Dream","Oriana's Dream"],
 ["Tavakai's Dream","Oriana's Dream"],["Oriana's Dream",'Domain of the Beast'],
 ['Nexus of Nightmare','Ziggurat Refuge']
];
const awardZones=[
 ['Hunting Grounds','Ogham Farmlands'],['Keth','Deshar'],['Jungle Ruins','Aggorat'],
 ["Journey's End",'Trial of the Ancestors'],['Grand Arena','Den of Pleasure'],["Oriana's Dream",'Nexus of Nightmare']
];
const statSources=[
 [/^30 (?:to )?spirit$/,['Freythorn','Azak Bog']],
 [/^40 (?:to )?spirit$/,['Blighted Crypt']],
 [/^10% (?:to )?cold resistance$/,['Clearfell']],
 [/^10% (?:to )?fire resistance$/,["Jiquani's Machinarium"]],
 [/^10% (?:to )?lightning resistance$/,['Spires of Deshar','Isle of Kin']],
 [/^20 (?:to )?maximum life$/,['Ogham Manor']],
 [/^5% increased maximum life$/,['Cisterns']],
 [/^5% increased maximum mana$/,['Eye of Hinekora']],
 [/^1 charm slots?$/,['Valley of the Titans']],
 [/^(25% increased stun threshold|30% increased elemental ailment threshold|25% increased mana regeneration rate)$/,['Venom Crypts']],
 [/^30% increased (life|mana) recovery from flasks$/,['Abandoned Prison']]
];
function inferredProgress(log,icons=[]){
 const result=new Map(),visited=name=>log.visited?.includes(lookup(name))||!!log.arrivals?.[name];
 for(const zone of icons){
   if(zone.startsWith('skull:')){
     const name=zone.slice(6);
     if(bosses[name]?.length===1&&visited(name))result.set(name+'|'+bosses[name][0],'Crossed skull + logged visit');
     continue;
   }
   if(zone.startsWith('reward:')){
     const name=zone.slice(7),r=routes[lookup(name)];
     if(r?.bonus&&visited(name)&&r.name===name)result.set(name,'Reward completion label + logged visit');
     continue
   }
   if(zone.includes('|')){
     const [name,boss]=zone.split('|');
     if(visited(name)&&bosses[name]?.includes(boss))result.set(zone,'Map completion label + visit');
     continue;
   }
   if(!['Freythorn','Hunting Grounds','Cemetery of the Eternals','Mud Burrow'].includes(zone))continue;
   if(visited(zone))result.set(zone+'|'+bosses[zone][0],'Crossed skull + logged visit');
 }
 for(const [zone,later,boss=bosses[zone][0]] of gates){
   const key=zone+'|'+boss, encounter=log.encounters?.[key],arrival=log.arrivals?.[later];
   if(encounter&&visited(later)&&(!arrival||arrival>=encounter)&&!result.has(key))result.set(key,'Encounter + reached '+later);
 }
 const notices=log.notifications||[],awards=new Map();
 for(const n of notices){
   const place=routes[lookup(n.zone||'')];
   if(!place)continue;
   const name=place.name,stat=n.label.toLowerCase().replace(/^\+/,'');
   if(n.kill&&bosses[name]?.includes(n.kill))result.set(name+'|'+n.kill,'Defeat notice');
   if(/^2 weapon set passive skill points?$/.test(stat))awards.set(n.at,n);
   if(/^2 ascendancy skill points?$/.test(stat)&&['Trial of the Sekhemas','Trial of Chaos'].includes(name))result.set(name,'Ascendancy points in trial');
   for(const [pattern,zones] of statSources){
     if(!pattern.test(stat))continue;
     const source=zones.find(z=>z===name||(z===n.from&&visited(z)&&routes[lookup(z)].act===place.act));
     if(source)result.set(source,'Stat gained · '+n.label);
   }
 }
 for(const [i,pair] of awardZones.entries()){
   const events=[...awards.values()].filter(n=>routes[lookup(n.zone)].act===i+1);
   for(const n of events){
     const source=n.from||n.zone;
     const place=i===3&&source==='Halls of the Dead'?'Trial of the Ancestors':source;
     if(pair.includes(place)&&(!n.from||visited(source)))result.set(place,'Point award · '+source);
   }
   if(i===0&&events.length===2&&events.every(n=>n.zone==='Clearfell Encampment')&&pair.every(visited)&&icons.includes('Hunting Grounds')){
     for(const name of pair)result.set(name,'Two awards + Crowbell marker');
   }
 }
 return result;
}
if(typeof module!=='undefined')Object.assign(module.exports,{inferredProgress,gates,awardZones});
// Permanent effects with fixed values. Choice rewards have no assumed numeric effect.
const fixedEffects=[
 ['Spirit','Spirit',[['Freythorn',30],['Azak Bog',30],['Blighted Crypt',40]]],
 ['Weapon set points','Points',routes.filter(r=>r.bonus==='2 weapon set points').map(r=>[r.name,2])],
 ['Maximum life','Life & mana',[['Ogham Manor',20]]],
 ['Increased life','Life & mana',[['Cisterns',5]],'%'],
 ['Increased mana','Life & mana',[['Eye of Hinekora',5]],'%'],
 ['Cold resistance','Resistance',[['Clearfell',10]],'%'],
 ['Fire resistance','Resistance',[["Jiquani's Machinarium",10]],'%'],
 ['Lightning resistance','Resistance',[['Spires of Deshar',10],['Isle of Kin',10]],'%'],
 ['Charm slots','Charm',[['Valley of the Titans',1]]],
 ['Ascendancy trials','Ascendancy',[['Trial of the Sekhemas',1],['Trial of Chaos',1]]]
];
function permanentStats(has,act=0){
 return fixedEffects.map(([label,category,entries,suffix=''])=>{
   const sources=entries.filter(([name])=>!act||routes[lookup(name)].act===act);
   const sum=items=>items.reduce((n,[,amount])=>n+amount,0);
   return {label,category,suffix,value:sum(sources.filter(([name])=>has(name))),max:sum(sources)}
 }).filter(s=>s.max)
}
function suggestedRewards(index,done,log){
 const here=routes[index];
 if(!here)return [];
 const visited=i=>log.visited?.includes(i)||!!log.arrivals?.[routes[i].name];
 return routes.flatMap((r,i)=>{
  if(!r.bonus||r.side||done.has(r.name)||/bench|^Map piece$|Barya|Ultimatum/i.test(r.bonus))return [];
  if(i!==index&&(!visited(i)&&i>=index||r.act>here.act))return [];
  const rank=i===index?0:visited(i)?1:2;
  return [{r,i,rank,distance:Math.abs(i-index)}]
 }).sort((a,b)=>a.rank-b.rank||a.distance-b.distance)
}
if(typeof module!=='undefined')Object.assign(module.exports,{permanentStats,suggestedRewards});

function levelingPace(events=[]){
 const rows=[];
 let elapsed=0;
 for(let i=1;i<events.length;i++){
  const a=events[i-1],b=events[i];
  const duration=Date.parse(b.at.replaceAll('/','-').replace(' ','T'))-Date.parse(a.at.replaceAll('/','-').replace(' ','T'));
  if(b.level!==a.level+1||!(duration>0))continue;
  rows.push({level:b.level,zone:b.zone,at:b.at,duration,deaths:Math.max(0,b.deaths-a.deaths)});
  elapsed+=duration
 }
 return {rows,rate:elapsed?3600000*rows.length/elapsed:null}
}
if(typeof module!=='undefined')module.exports.levelingPace=levelingPace;
