(()=>{
const read=k=>{try{return localStorage.getItem('ee-'+k)}catch{return null}};
function save(k,val){try{localStorage.setItem('ee-'+k,val)}catch{$('profile').textContent='Unsaved'}}
function loadChecks(profile){
 try{
   const items=JSON.parse(read(profile)||'[]');
   return new Set(Array.isArray(items)?items:[]);
 }catch{return new Set()}
}
let profile=/^[1-5]$/.test(read('profile'))?read('profile'):'1',done=loadChecks(profile),auto=true,current=0,log={},last='',tab=1;
const show=(id,s)=>$(id).textContent=s;
let raw={}, imported, manual, connected, oldProfile;
let inferred=new Map(),ignored=new Set(),mapEvidence=[],evidenceOwner='',lastScan='';
function restoreEvidence(){
 const owner=raw.characterKey||evidenceKey()||'';
 if(owner===evidenceOwner)return;
 evidenceOwner=owner;ignored=new Set();mapEvidence=[];lastScan='';
 if(!owner)return;
 try{
   ignored=new Set(JSON.parse(read('ignore-'+owner)||'[]'));
   const saved=JSON.parse(read('icons-'+owner)||'[]');
   if(Array.isArray(saved))mapEvidence=saved;
 }catch{}
}
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith('ee-')||e.key.startsWith('ee-progress-'))return;
 oldProfile=null;evidenceOwner='';ignored.clear();mapEvidence=[];render();syncUI();
});
const evidenceKey=()=>read('history-'+profile)||'';
const checkKey=()=>{const id=raw.characterKey||evidenceKey();return id?'checks-'+profile+'-'+id:profile};
function rebuild(){
 const slot=checkKey();
 if(oldProfile!==slot){
   oldProfile=slot;manual=loadChecks(slot);
   try{imported=JSON.parse(read('import-'+profile)||'null')}catch{imported=null}
 }
 // A fresh session has no identity until a level-up is logged.
 const chosen=evidenceKey();
 const historyKey=raw.characterKey||chosen;
 const history=!raw.characterKey&&chosen?raw.history?.[chosen]:null;
 log={...raw};
 if(history){
   log.visited=[...new Set([...history.visited,...raw.visited||[]])];
   log.arrivals={...history.arrivals,...raw.arrivals};
   log.encounters={...history.encounters,...raw.encounters};
   log.notifications=[...history.notifications,...raw.notifications||[]];
   log.level??=history.level;log.className??=history.className;
 }
 connected=imported&&(!historyKey||historyKey===imported.key)?imported:null;
 restoreEvidence();
 inferred=inferredProgress(log,mapEvidence);
 if(evidenceOwner){
   // Keep earned estimates when the game truncates Client.txt. Never copy captures or log text.
   const key='progress-'+evidenceOwner;
   const valid=new Set(routes.flatMap(objectives).map(o=>o.key));
   const previous=read(key);
   try{
     for(const [id,why] of JSON.parse(previous||'[]')){
       if(valid.has(id)&&!inferred.has(id)&&typeof why==='string')inferred.set(id,why);
     }
   }catch{}
   const now=JSON.stringify([...inferred].sort(([a],[b])=>a.localeCompare(b)));
   if(now!==previous&&inferred.size)save(key,now);
 }
 for(const k of ignored)inferred.delete(k);
 done=new Set([...manual,...connected?.confirmed||[],...inferred.keys()]);
}
function importedKey(k){return connected?.confirmed.includes(k)}
function changeCheck(key){
 if(importedKey(key))return;
 if(done.has(key)){
   manual.delete(key);if(inferred.has(key))ignored.add(key);
 }else{manual.add(key);ignored.delete(key)}
 if(evidenceOwner)save('ignore-'+evidenceOwner,JSON.stringify([...ignored]));
 save(checkKey(),JSON.stringify([...manual]));render();
}
function evidencePanel(){
 const parent=$('evidenceList');parent.replaceChildren();
 const add=(title,txt,action)=>{
   const row=document.createElement('article'),a=document.createElement('strong'),b=document.createElement(action?'button':'span');
   a.textContent=title;b.textContent=txt;if(action)b.onclick=action;
   row.append(a,b);parent.append(row);
 };
 show('sourceTitle','Evidence · Profile '+profile);
 if(checkKey()!==profile){
  const legacy=[...loadChecks(profile)].filter(k=>!manual.has(k)&&!importedKey(k));
  if(legacy.length)add('Unassigned profile checks · '+legacy.length,'Review and copy',()=>{
   const slot=checkKey();
   if(confirm('Copy these checks to '+(log.displayName||connected?.name||'this character')+'?\n'+legacy.join('\n'))&&checkKey()===slot){
    legacy.forEach(k=>manual.add(k));save(slot,JSON.stringify([...manual]));render()
   }
  })
 }
 for(const [key,why] of inferred){
   if(!manual.has(key)&&!importedKey(key))add('Likely · '+(key.split('|')[1]||key),why+' · Undo',()=>changeCheck(key));
 }
 show('importInfo',imported?(connected?'Imported ':'Different character · import inactive · ')+imported.name+' · '+imported.confirmed.length+' unique bonuses · '+imported.unresolved.length+' unmatched stats':'Optional local import: PoE2 character JSON with passives.quest_stats. No account sign-in or upload.');
 $('forget').disabled=!imported;
 add('Game log',raw.characterKey?'Level-up identified · '+raw.className+' '+raw.level:raw.ok?'No level-up yet this session. Choose matching history below.':'Unavailable');
 if(!raw.characterKey){
   for(const [key,h] of Object.entries(raw.history||{}).reverse()){
     add(h.className+' · Level '+h.level+' · '+h.levelAt.slice(0,10),evidenceKey()===key?'Using history · Remove':'Use this history',()=>{
       save('history-'+profile,evidenceKey()===key?'':key);render();
     });
   }
 }
 if(connected){
   for(const name of connected.confirmed)add('Character · '+name,routes[lookup(name)].bonus);
   for(const stat of connected.unresolved)add('Unassigned stat',stat);
 }
 for(const n of (log.notifications||[]).slice().reverse())add(n.at.slice(5,16)+' · '+n.zone,n.label+' · source unknown');
 for(const [key,at] of Object.entries(log.encounters||{}).reverse())add(at.slice(5,16)+' · '+key.split('|')[0],key.split('|')[1]+' · encountered');
 add('Earlier stops',earlier(locate()).length+' unchecked · a visit or dialogue does not prove a kill.');
}
function openEvidence(){evidencePanel();$('sources').showModal()}
$('mapEvidence').onclick=$('evidence').onclick=openEvidence;
$('closeSources').onclick=()=>$('sources').close();
$('checkEarlier').onclick=()=>{
 $('sources').close();if(!$('map').open)openPlanner();$('review').click()
};
$('forget').onclick=()=>{imported=null;save('import-'+profile,'null');render()};
$('import').onclick=()=>$('jsonFile').click();
$('jsonFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const p=profile;
 try{
   if(file.size>10000000)throw Error('Character JSON must be under 10 MB.');
   const data=questEvidence(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
   const bytes=new TextEncoder().encode(data.name.trim().toLowerCase());
   data.key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
   if(p!==profile)throw Error('Profile changed. Please select the file again.');
   if(raw.characterKey&&raw.characterKey!==data.key)throw Error('This name differs from the last logged character. Import skipped.');
   if(imported&&imported.key!==data.key)throw Error('Clear the previous import or select a separate profile first.');
   imported=data;save('import-'+profile,JSON.stringify(data));
   if(!raw.characterKey)save('history-'+profile,data.key);
   render();
 }catch(err){show('importInfo',err instanceof SyntaxError?'Invalid JSON. Choose a character export.':err.message)}
};

function render(){
 rebuild();if($('sources').open)evidencePanel();
 if($('ledger').open)drawLedger();
 if($('sumPanel').open)drawTotals();
 if(!$('pace').hidden)drawPace();
 drawBuild();
 if($('journey').open)drawJourney();
 checkEncounter();
 if($('syncPanel').open)drawWorld();
 const actual=log.ok&&!log.loading?lookup(log.zone||''):-1;
 if(auto&&actual>=0)current=actual;
 const r=routes[current],unmapped=auto&&actual<0;
 const {target:next,resume}=nextStep(current,done,log,auto);

 const seen=log.at?.slice(5,16);
 show('status',!log.ok?'Log unavailable':log.loading?'Changing area':log.zone?'Last seen · '+log.zone:'Waiting for area');
 show('stamp',seen||'No log entry');
 show('follow',auto?'◆ Follow game':'Resume tracking');
 show('profile','Profile '+profile);show('mapSkin',document.body.classList.contains('vaal')?'Atlas':'Vaal');
 const target=next?routes.indexOf(next):-1;
 $('forward').disabled=unmapped||target<0;
 $('forward').onclick=()=>choose(target);
 $('back').disabled=unmapped||current===0||r.side;
 if($('map').open)drawMap();
 show('act',unmapped?'Campaign guide':'Act '+r.act+'  /  Levels '+r.range);
 show('zone',unmapped?(!log.ok?'Log unavailable':log.loading?'Changing area':log.zone||'Choose a zone'):auto?log.zone:r.name);
 show('task',unmapped?'Use Route to select a campaign zone. Follow game will reconnect when a known area appears.':r.task);
 show('time',log.level??'—');
 show('tier',log.className||'Await level-up');
 show('state',raw.level?'Last level':log.level?'Saved level':'Last level');
 show('label',unmapped?'Manual tracking':r.bonus?(likely(r.name)?'Reward likely collected':done.has(r.name)?'Reward confirmed':'Reward to check'):resume?'Last campaign area':'Route suggestion');
 show('bonus',unmapped?'Browse route':r.bonus||next?.name||(r.side?'Return to campaign':'Endgame'));
 show('after',unmapped?'Open Bonuses to review permanent upgrades by act.':r.bonus?'Then return to the route · '+(next?.name||'Endgame'):resume?'Use your waypoint or a connecting zone to return.':r.side?'Choose Route to pick up the main story.':next?.task||'Open the Atlas to begin mapping.');
 show('mark',importedKey(r.name)?'✓ Character bonus':likely(r.name)?'≈ Likely · Undo':done.has(r.name)?'✓ Confirmed · Undo':r.bonus?'Confirm reward':'Mark objective done');
 $('mark').disabled=unmapped||importedKey(r.name);
 $('mark').style.visibility=unmapped?'hidden':'visible';
 const rewards=routes.filter(x=>x.bonus&&x.act===r.act);
 const count=rewards.filter(x=>verified(x.name)).length;
 show('count',unmapped?'Manual guide':'Act '+r.act+' · '+count+'/'+rewards.length+' confirmed');
 $('advance').style.strokeDasharray=(unmapped?0:100*count/rewards.length)+' 100';
 for(const id of ['zone','bonus','task','after']){
   const el=$(id);el.style.fontSize='';
   const parent=el.parentElement;
   if(parent.scrollHeight>parent.clientHeight+2)el.style.fontSize=id==='zone'||id==='bonus'?'4.5cqh':'3.1cqh';
 }
}
function skin(isVaal){
 document.body.classList.toggle('vaal',isVaal);
 $('atlas').setAttribute('aria-pressed',!isVaal);$('vaal').setAttribute('aria-pressed',isVaal);
 scenery(isVaal);$('sigil').innerHTML=isVaal?vaal():atlas();save('theme',isVaal?'vaal':'atlas');render()
}
function choose(i){if(!routes[i])return;auto=false;current=i;render()}
function toggle(r){changeCheck(r.name)}
function list(rewards,act){
 tab=act;show('title',rewards?'Tap a reward to confirm or undo':'Select a zone · suggested order');
 $('tabs').replaceChildren();$('rows').replaceChildren();
 for(let a=1;a<=6;a++){
   const b=document.createElement('button');b.textContent='Act '+a;b.setAttribute('aria-pressed',a===act);
   b.onclick=()=>list(rewards,a);$('tabs').append(b);
 }
 routes.forEach((r,i)=>{
   if(r.act!==act||rewards&&!r.bonus)return;
   const b=document.createElement('button');b.textContent=(likely(r.name)?'≈ ':done.has(r.name)?'✓ ':'◇ ')+r.aliases.join(' / ');
   const hint=document.createElement('small');hint.textContent=r.bonus||'Route';b.append(hint);
   if(rewards&&importedKey(r.name))b.disabled=true; b.setAttribute('aria-pressed',rewards?done.has(r.name):i===current);
   b.onclick=()=>{if(rewards){toggle(r);list(true,tab)}else{choose(i);$('book').close()}};
   $('rows').append(b);
 });
 if(!$('book').open)$('book').showModal();
}
$('profile').onclick=()=>{profile=String(+profile%5+1);save('profile',profile);done=loadChecks(profile);render()};
$('mapSkin').onclick=()=>skin(!document.body.classList.contains('vaal'));$('atlas').onclick=()=>skin(false);$('vaal').onclick=()=>skin(true);
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('follow').onclick=()=>{auto=true;render()};
$('back').onclick=()=>choose(current-1);
$('browse').onclick=()=>list(false,routes[current].act);$('rewards').onclick=()=>list(true,routes[current].act);
$('mark').onclick=()=>toggle(routes[current]);$('close').onclick=()=>$('book').close();
let frameTime=0;
function likely(key){return inferred.has(key)&&!manual.has(key)&&!importedKey(key)}
let iconReport=null;
// Project saved zone pins into the new capture. Only the fresh pixels can
// supply evidence. The saved image may belong to another character.
function scanSkulls(base,frame,act,offset){
 const source=toSurface(base.source),hit=offset||offsetOf(source,frame);
 const h=950,w=Math.round(frame.width*h/frame.height);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');g.drawImage(frame,0,0,w,h);
 const p=g.getImageData(0,0,w,h).data;
 const fit=Math.min(2560/source.width,720/source.height)*source.height/h;
 const points=base.pins.map(([x,y])=>[
   Math.round((x-900)*2560/1800/fit+source.width*h/source.height/2-hit.x*h/96),
   Math.round((y-260)*720/520/fit+h/2-hit.y*h/96)
 ]);
 const zones=routes.filter(r=>r.act===act&&!r.side);
 const green=(x,y)=>p[4*(x+y*w)+1];
 function crossed(x,y){
   if(green(x,y)>50||green(x,y-15)<84||green(x,y+9)<60)return false;
   let pale=0,jaw=0;
   for(let j=-18;j<=-10;j+=4)for(let i=-6;i<=6;i+=3){
     const k=4*(x+i+(y+j)*w);
     if(p[k+1]>82&&p[k+1]<175&&Math.abs(p[k]-p[k+2])<26)pale++;
   }
   if(pale<12)return false;
   for(const d of [-1,1]){
     let dark=0;
     for(let i=-10;i<=10;i+=2)if(green(x+i,y+i*d)<55)dark++;
     if(dark<9)return false;
   }
   for(let j=7;j<=12;j+=2)for(let i=-4;i<=4;i+=2)if(green(x+i,y+j)>60)jaw++;
   return jaw>=10;
 }
 const found=[];
 for(const [i,[a,b]] of points.entries()){
   const name=zones[i]?.name;
   if(bosses[name]?.length!==1||a<25||b<25||a>=w-25||b>=h-25)continue;
   // Require an unlocked blue waypoint near the calibrated position.
   let blue=0;
   for(let y=b-23;y<=b+23;y+=2)for(let x=a-23;x<=a+23;x+=2){
     const k=4*(x+y*w);
     if(p[k+2]>165&&p[k+2]-p[k]>60&&p[k+1]>90)blue++;
   }
   if(blue<24)continue;
   search:for(let y=Math.max(24,b-125);y<Math.min(h-24,b+126);y++)
     for(let x=Math.max(24,a-125);x<Math.min(w-24,a+126);x++){
       if(!crossed(x,y))continue;
       const distance=Math.hypot(x-a,y-b);
       if(distance<43||distance>125||points.some(([u,v],j)=>j!==i&&Math.hypot(x-u,y-v)<distance+22))continue;
       found.push('skull:'+name);break search;
     }
 }
 return found;
}
function alignedAct(maps,frame,act){
 const matches=[];
 for(const [id,base] of Object.entries(maps)){
   if((act&&+id!==act)||!base.source||!base.pins)continue;
   try{
     const source=toSurface(base.source);
     matches.push({act:+id,base:{...base,source},offset:offsetOf(source,frame)})
   }catch{}
 }
 return matches.length===1?matches[0]:null;
}
async function scanProgress(meta){
 const owner=evidenceOwner;
 if(!owner||!meta?.world||document.hidden)return;
 if(meta.owner&&meta.owner!==owner)return;
 const key=JSON.stringify([owner,meta.at,Object.values(artwork).map(a=>a.key)]);
 if(lastScan===key)return;
 lastScan=key;
 const zones=[...(meta.cleared||[])];
 let act=meta.act,message=act===1?'Act I scan':'Save map in Artwork for skull scans';
 try{
   if(meta.act===1){
     const res=await fetch('/sync/frame?v='+meta.at,{cache:'no-store'});
     if(!res.ok)throw Error();
     const bitmap=await createImageBitmap(await res.blob());
     try{zones.push(...actOneIcons(bitmap))}finally{bitmap.close()}
   }
   if(act?artwork[act]?.source:Object.keys(artwork).length){
     const frame=await snappedFrame(meta);
     const match=alignedAct(artwork,frame,act);
     if(match){
       act=match.act;
       zones.push(...scanSkulls(match.base,frame,act,match.offset));
       message='Map aligned';
     }else message='Map unaligned · Sync at saved zoom';
   }
 }catch{message='Frame unavailable';setTimeout(()=>{if(lastScan===key)lastScan=''},15000)}
   if(lastScan!==key||evidenceOwner!==owner||raw.sync?.latest?.at!==meta.at)return;
   const skulls=new Set(zones.filter(z=>!z.includes('|')&&!z.startsWith('reward:')).map(z=>z.replace(/^skull:/,'')));
   const scanned=skulls.size||message==='Map aligned';
   iconReport={owner,act,at:meta.at,text:scanned?message+' · '+skulls.size+' crossed skull'+(skulls.size===1?'':'s'):message};
   const merged=[...new Set([...mapEvidence,...zones])];
   if(merged.length!==mapEvidence.length){
     mapEvidence=merged;save('icons-'+owner,JSON.stringify(merged));render();
   }
 syncUI();
}
let frameURL,frameRequest,failedAt=0,shownMap=false,returnToWorld=false,requestedStop=null;
function mapTools(on){
 $('worldTools').hidden=!on;
 $('frameBox').setAttribute('aria-expanded',String(on));
}
const tapMap=()=>{if(frameURL)mapTools($('worldTools').hidden)};
$('frameBox').onclick=e=>{
 if(e.target.closest('#worldPins button'))return;
 if(e.target===$('frame')&&placing>=0){placeWorldPoint(e);return}
 if(!$('waypoint').hidden){dismissWorld();return}
 const img=$('frame'),rect=img.getBoundingClientRect();
 if(e.target===img&&raw.sync?.latest?.world&&!$('frameBox').classList.contains('zoom')){
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   if(y<.063&&x>.916){$('mapProgress').click();return}
   if(y<.058&&x>.615&&x<.653){$('syncClose').click();return}
 }
 tapMap();
};
$('frameBox').onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();tapMap()}
};
function releaseFrame(){
 $('worldPins').hidden=$('worldHUD').hidden=$('waypoint').hidden=true;
 chart=null;worldSelection=placing=-1;worldPanel='';
 frameRequest?.abort();frameRequest=null;
 if(frameURL)URL.revokeObjectURL(frameURL);
 frameURL=null;shownMap=false;$('frame').removeAttribute('src');
}
async function loadFrame(at){
 frameRequest?.abort();
 const request=frameRequest=new AbortController();
 try{
   const res=await fetch('/sync/frame?v='+at,{signal:request.signal,cache:'no-store'});
   if(!res.ok)throw Error();
   const blob=await res.blob();
   if(request!==frameRequest)return;
   if(blob.type!=='image/jpeg')throw Error();
   const url=URL.createObjectURL(blob);
   const image=new Image();
   try{
     await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url});
   }catch{URL.revokeObjectURL(url);throw Error()}
   if(request!==frameRequest){URL.revokeObjectURL(url);return}
   if(frameURL)URL.revokeObjectURL(frameURL);
   failedAt=0;frameURL=url;$('frame').src=url;$('frame').hidden=false;
   const map=raw.sync?.latest;
   if(map?.world||map?.zones?.length){
     if(!shownMap||map.manual)mapTools(false);
     prepareWorld(image,map);
     if(requestedStop!==null){
       const requested=chart.list.indexOf(routes[requestedStop]);
       requestedStop=null;
       if(requested>=0)selectWorld(requested);else showStops('places');
     }
     shownMap=true;
   }else{shownMap=false;chart=null;drawWorld();mapTools(true)}
 }catch{
   if(request===frameRequest){
     failedAt=at;$('frame').hidden=true;$('emptyFrame').hidden=false;mapTools(true);
     show('emptyFrame','Could not load the capture. Tap Sync Map to retry.');
   }
 }
}
function openCapture(){
 if($('syncPanel').open)return;
 mapTools(true);
 if(document.querySelector('dialog[open]'))$('syncPanel').showModal();
 else $('syncPanel').open=true;
 if(frameTime&&!frameRequest)loadFrame(frameTime);
}
$('syncPanel').addEventListener('close',()=>{if(!$('syncPanel').open)releaseFrame()});
let capturingUntil=0;
const snaps=document.querySelectorAll('.snap');
function zoomFrame(on){
 const box=$('frameBox');
 box.classList.toggle('zoom',on);
 show('zoomFrame',on?'Fill width':'Fit map');
 box.scrollTo(0,0);
 if(chart){sizeWorld();drawWorld(true)}
 if(frameURL)mapTools(false)
}
$('zoomFrame').onclick=()=>zoomFrame(!$('frameBox').classList.contains('zoom'));
for(const button of snaps)button.onclick=async()=>{
 if(button.id!=='quickSync')openCapture();
 if(!raw.sync){show('scanState','Server unavailable');return}
 capturingUntil=Date.now()+12000;syncUI();
 try{
   const res=await fetch('/sync/capture',{method:'POST'});
   if(!res.ok)throw Error();
 }catch{capturingUntil=0;show('quickScan','Capture unavailable');show('scanState','Capture unavailable');for(const b of snaps)b.disabled=false}
};
const captureMessages={
 waiting:['Waiting for PoE2','Keep the game visible. Tap Sync Map to capture it from this screen.'],
 captured:['Window captured','Check that the world map is visible in this capture.'],
 watching:['Looking for a map','Open the World screen and keep the act heading visible.'],
 blank:['No usable frame','Try borderless windowed mode.'],
 error:['Capture unavailable','Pause and resume to retry. Windows English OCR is required.'],
 paused:['Auto capture paused','Tap Sync Map for a single capture.'],
 matched:['Map detected','Select a location below to compare it with the checklist.']
};
let progressAct=1;
function syncUI(){
 const sync=raw.sync;
 if(!sync)show('quickScan','Capture unavailable');
 if($('artDialog').open)$('artSync').disabled=!sync?.latest?.world;
 if(!sync)return;
 const meta=sync.latest;
 scanProgress(meta);updateTerrain(meta);
 const [headline,hint]=captureMessages[sync.status]||captureMessages.error;
 show('syncOpen','Capture');
 show('scanState',headline);show('syncToggle',sync.active?'Pause auto':'Resume auto');
 if((meta?.manual&&frameTime!==meta.at)||(!sync.active&&!sync.busy&&['waiting','error','blank'].includes(sync.status)))capturingUntil=0;
 const busy=Date.now()<capturingUntil;
 for(const b of snaps)b.disabled=busy;
 if(busy)show('scanState','Capturing PoE2…');
 else if(capturingUntil){show('scanState','No new capture');capturingUntil=0}
 else if(meta?.manual&&sync.status!=='matched')show('scanState','Last window capture');
 show('scanHint',(meta?(meta.act?'Act '+meta.act+' · ':'')+new Date(meta.at).toLocaleTimeString()+' · ':'')+(meta?.manual&&!meta.act?'No zones verified. Open the world map and tap Sync Map to refresh.':hint));
 if(meta?.world&&!busy){
   show('scanState',sync.status==='matched'?'World map synced':'Saved world map');
   const here=locate();
   const next=here>=0?nextStep(here,done,log,true).target:null;
   const guidance=here<0?'Open Route guide for your next stop.':
     'Last logged · '+routes[here].name+(next?' → '+next.name:'');
   const report=iconReport?.owner===evidenceOwner&&iconReport.at===meta.at?iconReport.text:guidance;
   show('scanHint',(meta.act?'Act '+meta.act+' · ':'')+new Date(meta.at).toLocaleTimeString()+' · '+(!evidenceOwner?'Select character history in Evidence to match icons.':report));
 }
 const progress=$('mapProgress');
 const result=meta&&iconReport?.owner===evidenceOwner&&iconReport.at===meta.at?iconReport:null;
 progressAct=meta?.act||result?.act||routes[locate()]?.act||routes[current]?.act||1;
 show('quickScan',busy?'Capturing…':result?(result.act?'Act '+romans[result.act-1]+' · ':'')+result.text:
   meta?.world&&!evidenceOwner?'Choose character in Evidence':$('scanState').textContent);
 progress.hidden=false;
 {
   const all=routes.filter(r=>r.act===progressAct).flatMap(objectives);
   const summary=kind=>{const a=all.filter(o=>o.kind===kind);return a.filter(o=>done.has(o.key)).length+'/'+a.length};
   progress.textContent='Act '+progressAct+' · Bosses '+summary('Boss')+' · Rewards '+summary('Reward')+' · '+all.filter(o=>likely(o.key)).length+' likely ›';
 }
 $('zoomFrame').disabled=!meta;
 $('frame').hidden=!meta||!frameURL||failedAt===meta.at;
 $('emptyFrame').hidden=!$('frame').hidden;
 if(!meta){
   mapTools(true);
   if(frameTime){frameTime=0;zoomFrame(false);releaseFrame();$('scanZones').replaceChildren()}
   show('emptyFrame','Open the world map in PoE2 and tap Sync Map below.');
 }else if(frameTime!==meta.at){
   frameTime=meta.at;
   if($('syncPanel').open)loadFrame(meta.at);
   $('scanZones').replaceChildren();
   for(const i of meta.zones){
     const r=routes[i];if(!r)continue;
     const b=document.createElement('button');b.textContent=r.name;
     b.onclick=()=>{
       $('syncPanel').close();if($('sources').open)$('sources').close();
       if(!$('map').open)openPlanner();
       selected=i;pinned=true;inspecting=true;mapAct=r.act;drawMap()
     };
     $('scanZones').append(b)
   }

 }

}
$('syncOpen').onclick=$('syncAlt').onclick=()=>{syncUI();openCapture()};
$('syncClose').onclick=()=>$('syncPanel').close();
$('mapProgress').onclick=()=>{
 returnToWorld=true;
 $('syncPanel').close();if($('sources').open)$('sources').close();
 if(!$('map').open)openPlanner();
 $('mapTabs').children[progressAct-1].click();filter='Progress';reviewList();$('audit').showModal();
};
$('syncToggle').onclick=async()=>{
 try{
   const res=await fetch('/sync/'+(raw.sync?.active?'off':'on'),{method:'POST'});
   if(!res.ok)throw Error();
   if(raw.sync.active){releaseFrame();$('frame').hidden=true}
   last='';
 }catch{show('scanState','Control unavailable · open the local browser dashboard')}
};

let first=true;
async function poll(){
 try{raw=await (await fetch('/status',{signal:AbortSignal.timeout(2500)})).json()}catch{raw={ok:false}}
 // Capture timestamps change while the World map is open. They do not change campaign progress.
 const {sync,...campaign}=raw;
 const key=JSON.stringify(campaign);if(last!==key){render();last=key}
 if(first&&location.hash==='#stats')openPace();
 if(first&&location.hash==='#build')openBuild();
 if(first&&['/map','/widget','/'].includes(location.pathname)&&!$('map').open&&startView()!=='dashboard')openPlanner();
 first=false;syncUI();
 setTimeout(poll,1000);
}
let mapAct=1,selected=0,pinned=false;
let inspecting=false,routeGoal=null;
function locate(){
 const live=log.ok&&!log.loading?lookup(log.zone||''):-1;
 return live;
}
function lastCampaignStop(arrivals){
 let latest='',index=-1;
 for(const [name,at] of Object.entries(arrivals||{})){
   const i=lookup(name);
   if(i>=0&&!routes[i].side&&at>latest){index=i;latest=at}
 }
 return index;
}
// The map is painted locally. Its terrain and points of interest never depend on a capture.
const layouts=[
 null,
 [[821,126],[887,226],[722,206],[589,276],[1082,151],[1284,82],[1310,194],[1513,278],[1610,144],[1683,240],[1233,406],[1063,310],[753,389],[534,401],[336,321],[407,218]],
 [[194,303],[397,216],[547,101],[560,302],[378,410],[721,227],[987,165],[860,334],[1099,303],[1275,163],[1224,425],[1409,345],[1487,182],[1618,265],[1675,388],[1450,442]],
 [[161,351],[304,226],[470,122],[606,237],[478,369],[733,391],[923,324],[776,191],[979,139],[1141,242],[1329,118],[1348,294],[1216,418],[1455,396],[1610,319],[1665,167],[1480,95],[1717,426]],
 [[247,235],[442,115],[609,235],[446,377],[777,401],[853,235],[1068,148],[1144,305],[1295,416],[1494,356],[1378,214],[1566,103],[1686,259]],
 [[220,363],[343,237],[510,124],[659,225],[532,344],[728,417],[900,306],[1057,175],[1245,96],[1368,236],[1189,367],[1398,425],[1577,343],[1684,217],[1554,108],[1104,451],[924,166],[748,111]],
 [[212,249],[575,255],[431,107],[745,396],[804,152],[1102,259],[1357,386],[1481,174],[1660,285]]
];
let painted;
function landscape(act,vaal){
 const key=act+':'+vaal;
 if(painted?.key===key)return painted.canvas;
 const canvas=document.createElement('canvas'),w=canvas.width=2160,h=canvas.height=624;
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),places=layouts[act];
 let seed=act*4673;
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 const table=Float32Array.from({length:65536},rng);
 function noise(x,y){
   const ix=Math.floor(x),iy=Math.floor(y),i=(ix+iy*256)&65535;
   let a=x-ix,b=y-iy;a*=a*(3-2*a);b*=b*(3-2*b);
   return (table[i]*(1-a)+table[(i+1)&65535]*a)*(1-b)+(table[(i+256)&65535]*(1-a)+table[(i+257)&65535]*a)*b;
 }
 const img=ctx.createImageData(w,h),z=new Float32Array(w*h),grove=new Float32Array(w*h);
 const base=[[0],[78,70,55],[139,100,64],[59,80,62],[110,95,65],[93,79,71],[81,66,81]][act];
 const desert=act===2,isles=act===4;
 const ridges=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,u=x/165,v=y/145;
   const a=noise(u,v),b=noise(2.9*u,3*v),c=noise(8*u,8*v),d=noise(21*u,21*v),e=noise(49*u,48*v);
   const f=.44*a+.24*b+.16*c+.1*d+.06*e;
   const land=act===1?Math.min(1,(x+y*.08)/620):1;
   const coast=isles?.55:desert?.26:act===1?.45-.17*land:.335;
   const ht=desert?f*.8+.08:isles?f-.61:f-coast;
   z[i]=ht;
   const ridge=1-Math.abs(2*noise(u*.77+.33*b+.12*c,v*.85+.4*c)-1);
   let value=Math.max(0,ht)*(f+.38*ridge**4+.11*c+.035*d+.022*e+.014*rng());
   if(desert){
     const dunes=Math.abs(Math.sin(x*.039+y*.019+3.8*a+1.8*b+.27*c));
     const beds=Math.max(0,Math.min(1,(noise(u*.65,v*.63)-.36)*3.5));
     const canyon=Math.abs(noise(u*.79+.08*b,v*.58+.06*c)-.42);
     const cliff=Math.min(1,canyon*11);
     value=(value*(1-beds*.79)+beds*dunes*.085)*(.32+.68*cliff)+Math.floor(8*cliff)*.014+.014*e;
   }
   ridges[i]=value;
   grove[i]=Math.min(1,Math.max(0,(noise(u*.87+e*.15,v+c*.2)*.67+b*.21+d*.12-.29)*3));
 }
 for(let i=0;i<z.length;i++){
   const ground=z[i],relief=ridges[i],rock=Math.max(0,Math.min(1,(relief-.24)*5));
   const gradient=(relief-(ridges[i-w-2]??relief))*9.2;
   const light=(desert?.78+Math.min(.3,relief)-.17*grove[i]:.79)+Math.max(-.68,Math.min(1.46,gradient))+.19*rng();
   const shore=Math.exp(-Math.abs(ground)*96);
   const pool=ground<0;
   const v=pool?1+ground*1.6:light*(1-.35*grove[i]);
   const dust=(rng()-.5)*12;
   for(let k=0;k<3;k++){
     const color=pool?[26,43,51][k]:(base[k]*(1-rock)+(desert?[81,61,50]:[116,112,104])[k]*rock);
     img.data[i*4+k]=color*v+shore*(pool?44:32)+dust;
   }
   img.data[i*4+3]=255;
 }
 ctx.putImageData(img,0,0);
 ctx.scale(1.2,1.2);
 function poly(p,fill,stroke,width=1){
   ctx.beginPath();for(let i=0;i<p.length;i++)ctx[i?'lineTo':'moveTo'](...p[i]);
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function wash(x,y,rx,ry,color){
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
   const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 function river(points,thick){
   const p=[];
   for(let j=1;j<points.length;j++){
     const [x,y]=points[j-1],[u,v]=points[j],n=Math.round(Math.hypot(u-x,v-y)/2);
     for(let k=0;k<n;k++){
       const t=k/n,l=Math.sin(Math.PI*t);
       p.push([x+(u-x)*t+l*23*(noise(k/22,j)-.5)+rng()*2,y+(v-y)*t+l*35*(noise(k/26,j+15)-.5)+rng()*2]);
     }
   }
   for(const [color,s] of [['#0d0b09a8',thick+7],['#aa906352',thick+3],['#0e1922',thick],['#263941',thick*.72],['#46555980',1]])poly(p,null,color,s);
 }
 if(act===1){
   wash(543,351,432,230,'#9e5435f2');wash(1280,90,200,185,'#702420bf');
   wash(1500,300,257,186,'#584c45');
   river([[32,219],[240,198],[320,250],[493,168],[738,120],[861,155],[1067,61],[1230,-9]],9);
   river([[535,548],[659,430],[702,325],[850,267],[861,155]],5);
 }else if(desert){
   river([[912,569],[860,440],[1118,330],[1072,273],[1192,199],[1295,222],[1461,164],[1629,89],[1731,-30]],10);
   river([[1503,186],[1589,240],[1799,235]],4)
 }else if(!isles)river([[-25,414],[221,333],[500,299],[810,219],[1123,278],[1433,157],[1653,176],[1840,127]],11);
 // The canopy consists of overlapping tufts with directional highlights and shadows.
 const trees=[];
 for(const tone of [[92,94,65],[107,86,54],[70,84,66],[118,104,74],[69,66,56],[108,64,37]]){
   for(let j=0;j<4;j++){
     const sprite=document.createElement('canvas');sprite.width=38;sprite.height=48;
     const c=sprite.getContext('2d');
     c.fillStyle='#060706b0';c.beginPath();c.ellipse(22,37,12,6,-.32,0,Math.PI*2);c.fill();
     c.fillStyle='#110e09';c.fillRect(17,27,2,11);
     for(let k=0;k<145;k++){
       const angle=rng()*6.283,r=Math.sqrt(rng()),dy=Math.sin(angle)*r,dx=Math.cos(angle)*r*(j===0?.74+dy*.53:1);
       const x=17+dx*11,y=21+dy*15;
       const l=Math.max(.12,.58-dx*.61-dy*.39+rng()*.54-.54*r);
       c.fillStyle='rgb('+tone.map(t=>Math.floor(l*t))+')';
       c.beginPath();c.arc(x,y,1+rng()*2.7,0,6.284);c.fill();
     }
     trees.push(sprite)
   }
 }
 for(let y=0;y<553;y+=5)for(let x=-5;x<1815;x+=7){
   const X=x+rng()*8,Y=y+rng()*5;
   const i=Math.floor(Y*1.2)*w+Math.floor(X*1.2);
   if(!(z[i]>.02)||ridges[i]>.43||desert||act===5||rng()>.92*grove[i])continue;
   if(act===1&&(Math.hypot((X-522)/280,(Y-335)/146)<.96+rng()*.12||Math.hypot((X-1510)/210,(Y-261)/106)<.96))continue;
   const s=(.23+rng()*.53)*(act===3?1.22:1);
   const tone=act===1&&X>1140&&X<1410&&Y<180?5:Math.min(4,Math.floor((noise(X/124,Y/132)*.5+noise(X/27,Y/30)*.14+rng()*.36)*5));
   ctx.drawImage(trees[tone*4+Math.floor(rng()*4)],X-s*18,Y-s*38,38*s,48*s);
 }
 // Cut-stone towers, roofs, warm windows and fortified settlements in oblique projection.
 function house(x,y,s,tower){
   ctx.save();ctx.translate(x,y);ctx.scale(s,s);
   const top=tower?-18:-6;
   poly([[-6,0],[6,-4],[23,1],[6,6]],'#09070688');
   poly([[-6,-2],[0,1],[0,top],[-6,top-3]],'#93806a','#29201b',.6);
   poly([[0,1],[6,-2],[6,top-3],[0,top]],'#37302e','#140f0e',.7);
   poly([[-7,top-3],[0,top],[0,top-(tower?14:8)]],'#746357','#1c1614',.6);
   poly([[7,top-3],[0,top],[0,top-(tower?14:8)]],'#231f21','#1c1614',.6);
   ctx.fillStyle=rng()<.23?'#fab653':'#201913';ctx.fillRect(-4,top+1,1.6,2.4);
   if(tower){ctx.fillStyle='#201813';ctx.fillRect(-1,top-18,1,6);ctx.fillRect(-3,top-17,5,1)}
   ctx.restore();
 }
 function settlement(x,y,r,keep){
   wash(x,y,r*1.6,r,'#30241df7');
   const n=keep?8:6;
   for(let k=0;k<n;k++){
     const a=k*Math.PI*2/n,b=(k+1)*Math.PI*2/n;
     const X=x+r*Math.cos(a),Y=y+r*.49*Math.sin(a),u=x+r*Math.cos(b),v=y+r*.49*Math.sin(b);
     poly([[X,Y],[X,Y-6],[u,v-6],[u,v]],'#3b312d','#1d1816',1);
     poly([[X,Y-6],[u,v-6]],null,'#b5a188',1.6);
     house(X,Y,keep?.9:.5,keep);
   }
   const homes=Array.from({length:Math.floor(r*.84)},()=>[x+(rng()+rng()-1)*r,y+(rng()+rng()-1)*r*.45]).sort((a,b)=>a[1]-b[1]);
   for(const [a,b] of homes)house(a,b,.52+rng()*.66,keep&&rng()<.13);
   if(keep)for(let j=-2;j<=2;j++)house(x+j*11,y-7+rng()*10,.68+rng()*.67+(.35-.11*Math.abs(j)),true)
 }
 if(act===1){
   for(let j=0;j<92;j++){
     const x=400+rng()*319,y=296+rng()*132;
     ctx.save();ctx.translate(x,y);ctx.rotate(-.38);ctx.strokeStyle='#39221885';ctx.lineWidth=1;
     for(let n=0;n<6;n++)ctx.strokeRect(n*3,0,3,13+rng()*5);ctx.restore();
   }
   settlement(378,259,91,true);settlement(552,388,61,false);settlement(865,220,44,false);
   settlement(1508,254,85,true);settlement(1603,178,34,false);settlement(1676,268,42,false);
   for(let j=0;j<120;j++){const x=1410+rng()*246,y=216+rng()*95;ctx.fillStyle='#857768';ctx.fillRect(x,y,2,7);ctx.fillRect(x-2,y+2,6,1)}
   for(let i=0;i<55;i++)house(518+rng()*220,331+rng()*101,.5+rng()*.4,false)
 }else if(desert){
   // Wind-carved bluffs, stepped temples and a caravan of canvas tents.
   const mesa=(x,y,s,h)=>{
     const rim=Array.from({length:11},(_,j)=>{
       const a=j*Math.PI*2/11,r=s*(.68+rng()*.44);
       return [x+Math.cos(a)*r,y+Math.sin(a)*r*.5]
     });
     wash(x+s*.42,y,s*1.8,s*.9,'#100905cf');
     for(let j=0;j<5;j++){
       const p=rim[j],q=rim[j+1];
       const color=['#38271e','#251b17','#49372a','#7a5338','#9e7956'][j];
       poly([p,q,[q[0],q[1]-h],[p[0],p[1]-h]],color,'#251a15',.68);
       for(let l=1;l<h;l+=2+rng()*4)poly([[p[0],p[1]-l],[q[0],q[1]-l]],null,'#140f0b60',.87)
     }
     poly(rim.map(([a,b])=>[a,b-h]),'#7e6047','#ab855b',.8);
     for(let j=0;j<s*1.4;j++){
       ctx.fillStyle=rng()<.5?'#291a1177':'#d6a55a66';ctx.fillRect(x+(rng()-.5)*s*1.22,y-h+(rng()-.5)*s*.62,2,1)
     }
   };
   for(let j=0;j<9;j++){
     const cx=[95,285,485,707,845,966,1183,1510,1678][j],cy=[371,194,505,131,321,47,478,357,258][j];
     for(let k=0;k<27;k++){
       const dx=(rng()+rng()-1)*135;
       mesa(cx+dx,cy+.36*dx+k*2.6,5+rng()*25,7+rng()*33)
     }
   }
   function temple(x,y,s){
     ctx.save();ctx.translate(x,y);ctx.scale(s,s);wash(0,0,140,85,'#170f09');
     for(let j=0;j<10;j++){
       const r=85-j*6,v=-j*5;
       poly([[-r,v],[0,v+r*.47],[r,v],[0,v-r*.47]],'#96724e','#251810',1);
       poly([[-r,v],[0,v+r*.47],[0,v+r*.47+6],[-r,v+6]],'#60412a','#302014');
       poly([[r,v],[0,v+r*.47],[0,v+r*.47+6],[r,v+6]],'#271e17','#180e0a');
     }
     for(let j=0;j<9;j++)house(-54+j*16,40-j*3,.82,true);
     ctx.restore()
   }
   temple(1281,178,.98);temple(1218,450,.75);
   settlement(1105,302,48,false);settlement(1510,200,44,true);
   settlement(1621,390,50,true);settlement(725,208,38,true);
   for(let n=0;n<52;n++){
     const x=403+(rng()+rng()-1)*90,y=208+(rng()+rng()-1)*47;
     poly([[x-9,y],[x+15,y+3],[x+2,y-7]],'#36271c');
     poly([[x-9,y],[x,y-12],[x+3,y+2]],'#d3b281','#4d3424');
     poly([[x+8,y],[x,y-12],[x+3,y+2]],'#783d29','#462b16')
   }
 }else{
   for(let i=0;i<places.length;i++){
     const [x,y]=places[i];if(isles)wash(x,y,170,95,'#7d7547');
     if(i%3===1||act===5||i===places.length-1)settlement(x,y,(act===5?59:34)+rng()*33,i%2===1);
   }
 }
 // Engraved compass rose.
 ctx.save();ctx.translate(104,119);ctx.rotate(-.22);
 for(let j=0;j<64;j++){
   ctx.rotate(Math.PI/32);
   poly([[0,48],[0,j%4?52:56]],null,'#b89d7188',1);
   if(j%4)continue;
   const len=j%16===0?81:j%8===0?60:34;
   poly([[0,0],[-6,-17],[0,-len]],'#9a805c','#261c15');
   poly([[0,0],[6,-17],[0,-len]],'#30251e','#ad9470',.55)
 }
 for(const r of [5,13,24,26,43,46,54]){
   ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.lineWidth=1;ctx.strokeStyle='#bf9967aa';ctx.stroke()
 }
 ctx.restore();
 // Grain unifies the painted relief, forests, and stonework.
 const final=ctx.getImageData(0,0,w,h),p=final.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(x+y*w)*4,edge=Math.min(1,x/120,(w-x)/120,y/67,(h-y)/82);
   const light=(.37+.63*edge)*(.62+.32*rng()+.19*noise(x/43,y/43)),grain=(rng()-.5)*21;
   p[i]=(p[i]*light+grain)*(vaal?1.19:1);p[i+1]=(p[i+1]*light+grain)*(vaal?.72:.98);p[i+2]=(p[i+2]*light+grain+3)*(vaal?.65:1);
 }
 ctx.putImageData(final,0,0);
 painted={key,canvas};return canvas;
}
function marker(r,here,confirmed){
 const town=/Encampment|Caravan|Kingsmarch|Hideaway|Refuge/.test(r.name);
 const icon=town?'<path d="M3 15L16 3 29 15H25V27H19V18H13V27H7V15Z" fill="#ffe5a5"/>':
 '<g fill="#e1f9ff">'+[0,120,240].map(a=>'<path transform="rotate('+a+' 16 16)" d="M16 16C15 10 21 5 27 11C19 -3 2 10 16 16Z"/>').join('')+'<circle cx="16" cy="16" r="3.2" fill="white"/></g>';
 const badges=objectives(r).map(o=>{
   const state=likely(o.key)?'likely':done.has(o.key)?'taken':'open';
   return '<span class="seal '+state+' '+o.kind+'">'+(o.kind==='Boss'?skullIcon:bonusIcon)+'</span>'
 }).join('');
 const player='<svg class="player" viewBox="0 0 24 34"><path fill="#afea62" stroke="#f7ffc8" stroke-width="1.6" d="M7 10C3-2 21-2 17 10L22 15V31L12 25L2 31V15Z"/></svg>';
 return '<span class="medal '+(bosses[r.name]?'boss ':'')+(town?'town':'')+'"><svg class="portal" viewBox="0 0 32 32">'+icon+'</svg>'+(here?'<i></i>'+player:'')+'</span><span class="seals">'+badges+'</span><span class="caption">'+r.name+'</span>';
}
function earlier(here){
 if(here<0)here=lastCampaignStop(log.arrivals);
 if(here<0)return [];
 const last=Math.max(...(log.visited||[]),routes[here].side?-1:here);
 return routes.flatMap((r,i)=>i<last&&i!==here&&!r.side?
   objectives(r).filter(o=>!done.has(o.key)).map(o=>({...o,i,r})):[]);
}
function confirmItem(o){changeCheck(o.key)}
function itemButton(o){
 const b=document.createElement('button');
 b.textContent=(done.has(o.key)?'✓ ':'◇ ')+o.kind+' · '+o.name;
 b.setAttribute('aria-pressed',done.has(o.key));
 if(importedKey(o.key)){b.textContent='✓ Character · '+o.name;b.disabled=true}
 else if(likely(o.key))b.textContent='≈ Likely · '+o.name+' · Undo';
 else if(!done.has(o.key)&&log.encounters?.[o.key])b.textContent='◉ Encountered · '+o.name;
 b.onclick=()=>confirmItem(o);return b;
}
let filter='All';
function reviewList(){
 const items=earlier(locate());
 const progress=routes.flatMap((r,i)=>r.act===mapAct?objectives(r).map(o=>({...o,i,r})):[]);
 const full=filter==='Progress';
 $('audit').querySelector('h3').textContent=full?'Act '+mapAct+' · Progress':'Earlier stops to check';
 $('audit').querySelector('p').textContent=full?'≈ Likely entries are estimates. Confirm or dismiss each one. A boss kill alone does not verify a reward.':'Tap a zone to trace its route. Check kills and rewards separately.';
 const match=(o,k)=>k==='All'||o.kind===k||(k==='No visit'&&!log.visited?.includes(o.i))||(k==='Encountered'&&log.encounters?.[o.key]);
 $('filters').replaceChildren();
 for(const kind of full?['All',1,2,3,4,5,6]:['All','Boss','Reward','No visit','Encountered','Progress']){
   const b=document.createElement('button');
   b.textContent=kind+' · '+items.filter(o=>match(o,kind)).length;
   if(kind==='Progress')b.textContent='Act '+mapAct+' progress';
   if(full)b.textContent=kind==='All'?'Earlier stops':'Act '+kind;
   b.setAttribute('aria-pressed',full?kind===mapAct:filter===kind);
   b.onclick=()=>{
     if(typeof kind==='number'){$('mapTabs').children[kind-1].click();$('pending').scrollTop=0;return}
     filter=kind;reviewList()
   };$('filters').append(b)
 }
 $('pending').replaceChildren();
 for(const o of full?progress:items.filter(o=>match(o,filter))){
   const row=document.createElement('article'),b=document.createElement('button');
   b.textContent='Act '+o.r.act+' · '+o.r.name+((log.visited||[]).includes(o.i)?' · Visited':' · No visit logged')+' ›';
   b.onclick=()=>{
     if(returnToWorld&&raw.sync?.latest?.world&&raw.sync.latest.act===o.r.act){
       requestedStop=o.i;$('audit').close();return;
     }
     returnToWorld=false;selected=o.i;mapAct=o.r.act;pinned=true;inspecting=true;$('audit').close();drawMap()
   };
   if(full&&likely(o.key)){
     b.textContent=o.r.name+' · '+inferred.get(o.key)+' ›';
     const confirm=document.createElement('button');
     confirm.textContent='Confirm';
     confirm.onclick=()=>{manual.add(o.key);save(checkKey(),JSON.stringify([...manual]));render()};
     row.append(b,itemButton(o),confirm);
   }else row.append(b,itemButton(o));
   $('pending').append(row);
 }
 if(!$('pending').children.length)show('pending',locate()<0?'Waiting for a known zone.':'No earlier unchecked stops for this filter.');
}
$('review').onclick=()=>{returnToWorld=false;filter='All';reviewList();$('audit').showModal()};
$('audit').addEventListener('close',()=>{
 if(!returnToWorld)return;
 returnToWorld=false;$('map').close();openCapture();
});
$('exitAudit').onclick=()=>$('audit').close();
function mapLinks(act,n){
 if(act===1)return [[0,1],[1,2],[2,3],[2,4],[4,5],[4,6],[6,7],[7,8],[7,9],[7,10],[10,11],[10,12],[12,13],[13,14],[14,15]];
 if(act===6)return [[0,1],[1,2],[1,3],[1,4],[1,5],[5,6],[6,7],[7,8]];
 // Branch off optional stops so a route preview doesn't require visiting each side objective.
 const branches={2:[4,7],3:[3,6,12],5:[8]}[act]||[];
 return Array.from({length:Math.max(0,n-1)},(_,i)=>[branches.includes(i)?i-1:i,i+1]);
}
// Each address opens its intended layout, independent of the last iCUE page.
const standaloneMap=startView()==='map';
let overview=!standaloneMap;
$('overviewToggle').onclick=()=>{
 overview=!overview;panned=false;drawMap()
};
$('quickProfile').onclick=()=>$('profile').click();
$('quickAtlas').onclick=()=>skin(false);
$('quickVaal').onclick=()=>skin(true);
$('quickStats').onclick=()=>openPace();
$('quickFull').onclick=()=>$('full').click();
function previewArea(i){
 if(!routes[i])return;
 routeGoal=null;pinned=true;inspecting=true;selected=i;mapAct=routes[i].act;
 $('hero').hidden=true;panned=false;drawMap()
}
function drawOverview(here,target,unchecked){
 const area=routes[here],items=objectivesByZone.filter(o=>o.r.act===mapAct&&!o.r.side);
 const r=routes[selected],isVaal=document.body.classList.contains('vaal');
 show('quickProfile','Profile '+profile);
 $('quickAtlas').setAttribute('aria-pressed',!isVaal);
 $('quickVaal').setAttribute('aria-pressed',isVaal);
 const previous=routes.findLastIndex((x,i)=>i<selected&&!x.side);
 const next=!pinned&&target?routes.indexOf(target):routes.findIndex((x,i)=>i>selected&&!x.side);
 $('quickPrev').disabled=previous<0;$('quickNext').disabled=next<0;
 $('quickPrev').onclick=()=>previewArea(previous);
 $('quickNext').onclick=()=>previewArea(next);
 if(!r.bonus&&!r.side&&objectives(r).length<2){
   const mark=worldButton(done.has(r.name)?'✓ Objective done · Undo':'Mark objective done',()=>toggle(r));
   mark.setAttribute('aria-pressed',done.has(r.name));$('checklist').append(mark);
 }
 if(target&&target!==routes[selected]&&objectives(routes[selected]).length<2){
   show('prize','Next stop   ›   '+target.name);
   if(!objectives(routes[selected]).length){
     const hint=document.createElement('p');hint.textContent=target.task;$('prize').append(hint);
   }
 }
 const locationLabel=!log.ok?'Log unavailable':log.loading?'Changing area':log.zone?'Last seen · '+log.zone:'Waiting for area';
 show('liveLine',[log.className,log.level?'Lv. '+log.level:'',locationLabel].filter(Boolean).join('   ◆   '));
 drawOverviewStats();
 show('actStatus','Act '+romans[mapAct-1]+'   ◆   '+$('realm').textContent);
 $('checkTotals').replaceChildren(...['Boss','Reward'].map(kind=>{
   const group=items.filter(o=>o.kind===kind),confirmed=group.filter(o=>verified(o.key)).length;
   const b=worldButton((kind==='Boss'?'Bosses':'Rewards')+'   '+confirmed+'/'+group.length,()=>{
     filter='Progress';reviewList();$('audit').showModal()
   });
   const bar=document.createElement('progress');bar.max=group.length||1;bar.value=confirmed;b.append(bar);return b;
 }));
 const stops=$('quickStops'),heading=document.createElement('small'),scroll=stops.scrollTop;
 const likelyItems=items.filter(o=>likely(o.key));
 heading.textContent='Earlier checks · '+unchecked.length+'     /     Likely · '+likelyItems.length;
 stops.replaceChildren(heading);
 const rows=[...unchecked].sort((a,b)=>Number(b.kind==='Reward')-Number(a.kind==='Reward')||b.i-a.i);
 for(const o of [...rows,...likelyItems.map(o=>({...o,i:o.index}))]){
   const b=worldButton((likely(o.key)?'≈ ':o.kind==='Reward'?'◇ ':'⚔ ')+o.name,()=>navigateObjective({...o,r:routes[o.i],index:o.i}));
   b.title=routes[o.i].name;stops.append(b);
 }
 if(!rows.length&&!likelyItems.length)stops.append(document.createTextNode(area?'No earlier checks in this act':'Waiting for game history'));
 stops.scrollTop=stops.dataset.act===String(mapAct)?scroll:0;stops.dataset.act=mapAct;
}
function drawOverviewStats(){
 show('nextLine',['Area level '+(log.areaLevel||'—'),'Session '+clockText(),'Deaths '+(log.displayName?log.deaths??0:'—'),'Route seen '+Math.round(chapter.filter(seenZone).length/chapter.length*100)+'%'].join('     ◆     '));
}
function drawMap(){
 const position=locate();
 const here=routes[position]?.side&&lookup(log.field||'')>=0?lookup(log.field):position;
 if(routeGoal&&(routeGoal.owner!==checkKey()||routeGoal.index!==selected||!pinned||verified(routeGoal.key))){
   if(routeGoal.index===selected&&pinned){pinned=false;inspecting=false}
   routeGoal=null
 }
 if(!pinned&&here>=0){mapAct=routes[here].act;selected=here}
 const recent=!pinned&&here<0?lastCampaignStop(log.arrivals):-1;
 if(recent>=0){selected=recent;mapAct=routes[recent].act}
 const list=routes.filter(r=>r.act===mapAct&&!r.side);
 const checks=earlier(here);
 if(!$('hero').hidden)drawHero();
 const gaps=new Set(checks.map(o=>o.i));
 
 if($('audit').open)reviewList();
 
 const start=here>=0?here:recent;
 const step=start>=0?nextStep(start,done,log,here>=0):{};
 const priority=o=>o.kind==='Reward'&&!/bench|map piece$/i.test(o.name)?0:o.kind==='Boss'?1:2;
 const detour=!pinned&&step.target?.act!==mapAct?checks.filter(o=>o.r.act===mapAct).sort((a,b)=>priority(a)-priority(b)||b.i-a.i)[0]:null;
 const target=routeGoal||pinned&&selected!==here?routes[selected]:detour?.r||step.target;
 $('map').classList.toggle('inspect',inspecting);
 $('map').classList.toggle('allNames',namesOn);
 $('map').classList.toggle('showMissed',missedOn&&(!artwork[mapAct]||artLayer==='guide'));
 show('review','Quests · '+checks.length);
 show('actRoman','Act '+romans[mapAct-1]);
 const unchecked=checks.filter(o=>o.r.act===mapAct);
 const kills=unchecked.filter(o=>o.kind==='Boss').length;
 show('unresolved',kills+' '+(kills===1?'boss':'bosses')+'  ·  '+(unchecked.length-kills)+' rewards to check');
 const net=$('network');
 const links=mapLinks(mapAct,list.length);
 const side=[here,selected].find(i=>routes[i]?.side&&routes[i].act===mapAct);
 const art=artwork[mapAct];
 const map=$('map');
 map.classList.toggle('gameArt',!!art);
 const compact=overview&&(!art||artLayer!=='original');
 map.classList.toggle('overview',compact);
 $('overviewToggle').hidden=!!art&&artLayer==='original';
 $('overviewToggle').setAttribute('aria-pressed',compact);
 show('overviewToggle',compact?'Expand map':'Overview');
 map.classList.toggle('sideTools',!compact&&!!art&&(art.canvas.dataset.rails==='yes'||artLayer==='original'));
 map.classList.toggle('fitOriginal',!!art&&art.canvas.dataset.rails!=='yes'&&artLayer==='original');
 map.dataset.layer=art?artLayer:'guide';
 $('artLayers').hidden=!art;
 for(const button of $('artLayers').children)button.setAttribute('aria-pressed',button.id.toLowerCase()==='art'+artLayer);
 $('focusMap').disabled=!!art&&artLayer==='original';
 const points=(art?.pins||layouts[mapAct]).map(([x,y])=>[x,y]);
 if(side!=null&&!art)points.forEach(p=>p[1]=p[1]*.82+12);
 const local=list.indexOf(routes[here]),to=list.indexOf(target);
 // On another act, preview travel from its hub, without moving the live character marker.
 const from=recent>=0?list.indexOf(routes[recent]):local<0&&pinned?[0,1,1,1,0,1,1][mapAct]:local;
 const trail=log.town&&local>=0&&to>=0&&from!==to&&(!pinned||log.visited?.includes(routes.indexOf(target)))?[from,to]:pathTo(links,from,to);
 if(trail.length===2&&!links.some(([a,b])=>a===from&&b===to||a===to&&b===from))links.push([from,to]);
 const dest=target&&('Act '+target.act+' · '+target.name);
 const trailNames=trail.slice(1).map(i=>list[i].name);
 show('routeHint',!target?'Suggested route · Not to scale':trailNames.length?
   (local<0?'Preview · '+list[from].name+' › ':pinned&&selected!==here?'Preview · ':detour?'Detour · ':step.resume?'Return · ':'Next · ')+(local<0?target.name:trailNames.length<=2?trailNames.join(' › '):trailNames[0]+' › … › '+target.name):
   (here<0?'Preview · ':from<0||to<0?'Travel · ':'Next · ')+dest);
 if(routeGoal){
   const label=selected===here?'Here · ':local<0?'Act '+mapAct+' preview · ':'Heading to ';
   show('routeHint',label+target.name+' · '+routeGoal.name)
 }
 show('locate',routeGoal?'End route':'Follow');
 net.replaceChildren(art?.canvas||landscape(mapAct,document.body.classList.contains('vaal')));
 decorateMap(net,list,points,local,to);
 $('county').querySelector('em').textContent=art?.live?'Live stitch':art?'Local artwork':'Campaign chart';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 1800 520');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('class','trails');
 svg.innerHTML=links.map(([a,b],k)=>{
   const hot=trail.some((n,j)=>j>0&&((n===a&&trail[j-1]===b)||(n===b&&trail[j-1]===a)));
   const reverse=hot&&trail.indexOf(a)>trail.indexOf(b);
   const [x,y]=points[a],[u,v]=points[b];
   const bend=mapAct===1&&a===7&&b===8?-.10:(k%2?1:-1)*.18,dx=u-x,dy=v-y;
   const line='M'+x+' '+y+' C'+[x+dx*.34-dy*bend,y+dy*.34+dx*bend,u-dx*.32+dy*bend,v-dy*.32-dx*bend,u,v].join(' ');
   if(!hot&&art&&artLayer!=='guide')return '';
   if(!hot)return path(line,'#d1b584',1,'opacity=".12" stroke-dasharray="2 6"');
   const c='#ffc252';
   return path(line,'#130e08',13)+path(line,c,12,'class="shine"')+path(line,c,6)+path(line,'#fffde4',3.8,'class="stream'+(reverse?' reverse':'')+'"')+
     '<path d="'+line+'" stroke="transparent" fill="none" marker-end="none" class="routeSegment" data-from="'+(reverse?b:a)+'" data-to="'+(reverse?a:b)+'"/>';
 }).join('');
 net.append(svg);
 for(const segment of svg.querySelectorAll('.routeSegment')){
   const length=segment.getTotalLength(),p=segment.getPointAtLength(length*.5),q=segment.getPointAtLength(length*.5+1);
   const angle=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+(segment.previousElementSibling.classList.contains('reverse')?180:0);
   const arrow=document.createElementNS(svg.namespaceURI,'path');
   arrow.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+angle+')');
   arrow.setAttribute('d','M-10 -10L13 0 -10 10 -5 0Z');
   arrow.setAttribute('fill','white');arrow.setAttribute('stroke','#291b0a');arrow.setAttribute('stroke-width','2');
   svg.append(arrow);
 }
 function node(r,x,y){
   const i=routes.indexOf(r),b=document.createElement('button');
   b.style.left=x+'%';b.style.top=y+'%';
   b.classList.toggle('here',i===here);
   b.classList.toggle('unseen',!seenZone(r)&&i!==here);
   b.classList.toggle('trial',/Trial of/.test(r.name));
   b.setAttribute('aria-pressed',i===selected);
   const tasks=objectives(r);
   const cleared=tasks.length?tasks.every(o=>verified(o.key)):verified(r.name);
   b.innerHTML=marker(r,i===here,cleared);
   if(y>75)b.classList.add('upperLabel');
   b.classList.toggle('cleared',cleared);
   b.classList.toggle('check',gaps.has(i));
   if(r===target&&i!==here)b.classList.add('destination');
   b.setAttribute('aria-label',r.name+(i===here?', last known location':'')+(r.bonus?', reward':''));
   if(i===here)b.setAttribute('aria-current','location');
   b.onclick=()=>{if(blockTap)return;$('hero').hidden=true;selected=i;pinned=i!==here;inspecting=true;drawMap()};
   net.append(b);
 }
 list.forEach((r,i)=>node(r,points[i][0]/18,points[i][1]/5.2));
 if(side!=null)node(routes[side],50,79);
 const r=routes[selected];
 const selectedX=points[list.indexOf(r)]?.[0]??900;
 const leftObstructions=trail.filter(i=>points[i][0]<550).length;
 const rightObstructions=trail.filter(i=>points[i][0]>1250).length;
 $('detail').classList.toggle('west',selectedX>1250||(selectedX>=550&&
   (rightObstructions>leftObstructions||rightObstructions===leftObstructions&&selectedX>900)));
 $('checklist').replaceChildren(...objectives(r).map(o=>{
   const b=itemButton(o);
   if(routeGoal?.key===o.key){
     b.classList.add('goalCheck');
     if(likely(o.key)){
       b.textContent='≈ '+o.name+' · Confirm';
       b.onclick=()=>{manual.add(o.key);save(checkKey(),JSON.stringify([...manual]));render()}
     }
   }
   return b
 }));fieldGuide(r);
 $('detail').classList.toggle('dense',objectives(r).length>=2);
 show('where',selected===here?'◆ Last seen · Act '+mapAct:recent>=0?'Last campaign stop · Act '+mapAct:here<0?'No location · Preview':'Act '+mapAct+' · Preview');
 show('realm',['','Ogham','Vastiri','Vaal Jungle','Karui Isles','Oriath','Dreamlands'][mapAct]);show('place',r.name);show('directions',r.task);show('prize','');
 $('mapTabs').replaceChildren();
 for(let a=1;a<=6;a++){
   const b=document.createElement('button');b.textContent=romans[a-1];b.setAttribute('aria-label','Act '+a);b.setAttribute('aria-pressed',a===mapAct);
   b.onclick=()=>{mapAct=a;selected=routes[here]?.act===a?here:routes.findIndex(r=>r.act===a);pinned=here!==selected;inspecting=false;drawMap()};
   b.classList.toggle('hasMap',!!artwork[a]);
   b.title='Act '+a+(artwork[a]?' · Game artwork':' · Campaign chart · Add your map under Artwork');
   $('mapTabs').append(b)
 }
 $('locate').disabled=here<0&&!routeGoal&&!pinned;
 if(compact)drawOverview(here,target,unchecked);
}
// The same image-space coordinate system is used for touch, drawing, fitting and scrolling.
let chart=null,worldSelection=-1,placing=-1,worldPanel='',focusKey='';
const oghamPoints=[[884,70],[907,209],[854,145],[733,259],[1136,2],[1285,-72],[1297,102],[1367,393],[1479,324],[1491,391],[1177,583],[999,415],[769,566],[600,545],[386,448],[447,408]];
const skullIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 2C1 2 0 15 7 17L8 21H10V18H11V21H13V18H14V21H16L17 17C24 15 23 2 12 2ZM5 9Q4 16 10 13L10 11ZM19 9L14 11V13Q20 16 19 9M12 13L10 16H14Z"/></svg>';
const bonusIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0L15 8 23 12 15 15 12 24 9 15 1 12 9 8Z"/></svg>';
function worldButton(text,action){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b;
}
function prepareWorld(image,meta){
 const act=meta.act||routes[locate()]?.act||1;
 const origin={};
 if(act===1&&meta.world)actOneIcons(image,origin);
 const list=routes.filter(r=>r.act===act&&!r.side);
 if(chart?.act!==act){worldSelection=placing=-1;worldPanel='';focusKey=''}
 chart={act,list,origin,ratio:image.naturalWidth/image.naturalHeight,defaults:!!origin.score};
 chart.points=list.map((r,i)=>{
   if(origin.score)return [oghamPoints[i][0]+origin.dx,oghamPoints[i][1]+origin.dy];
   return null;
 });
 // User-adjusted pins follow the registered map as it pans.
 let pins={};
 try{pins=JSON.parse(read('pins-'+act)||'{}')}catch{}
 for(const [name,p] of Object.entries(pins)){
   const i=list.findIndex(r=>r.name===name);
   if(i>=0&&p.relative===!!origin.score&&Array.isArray(p.xy))chart.points[i]=[p.xy[0]+(origin.dx||0),p.xy[1]+(origin.dy||0)];
 }
 sizeWorld();drawWorld(true);
}
function sizeWorld(){
 if(!chart)return;
 const box=$('frameBox'),layer=$('worldPins'),fit=box.classList.contains('zoom');
 const width=fit?Math.min(box.clientWidth,box.clientHeight*chart.ratio):box.clientWidth;
 const height=width/chart.ratio;
 Object.assign(layer.style,{width:width+'px',height:height+'px',left:((box.clientWidth-width)/2)+'px',top:Math.max(0,(box.clientHeight-height)/2)+'px'});
}
new ResizeObserver(()=>{sizeWorld();if(chart)drawWorld(true)}).observe($('frameBox'));
function setWorldPoint(i,xy){
 const key='pins-'+chart.act;
 let pins={};try{pins=JSON.parse(read(key)||'{}')}catch{}
 const name=chart.list[i].name,origin=chart.origin;
 if(xy){
   pins[name]={relative:!!origin.score,xy:[xy[0]-(origin.dx||0),xy[1]-(origin.dy||0)]};
   chart.points[i]=xy;
 }else{
   delete pins[name];chart.points[i]=origin.score?[oghamPoints[i][0]+origin.dx,oghamPoints[i][1]+origin.dy]:null;
 }
 save(key,JSON.stringify(pins));placing=-1;selectWorld(i);
}
function placeWorldPoint(e){
 const rect=$('worldPins').getBoundingClientRect();
 const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
 if(x>=0&&x<=1&&y>=0&&y<=1)setWorldPoint(placing,[x*1680,y*945]);
}
function selectWorld(i){
 worldSelection=i;worldPanel='place';placing=-1;mapTools(false);drawWorld(true);
}
function dismissWorld(){
 worldSelection=placing=-1;worldPanel='';drawWorld(true)
}
function showStops(mode){
 worldPanel=mode;worldSelection=placing=-1;mapTools(false);drawWorld()
}
$('wpClose').onclick=dismissWorld;
$('travelMenu').onclick=()=>{dismissWorld();mapTools(true)};
$('gapsBtn').onclick=()=>showStops('gaps');
function drawWorld(refocus=false){
 const layer=$('worldPins'),hud=$('worldHUD'),card=$('waypoint');
 if(!chart||!$('syncPanel').open){layer.hidden=hud.hidden=card.hidden=true;return}
 const {act,list,points}=chart;
 layer.hidden=hud.hidden=false;
 let live=locate();
 if(routes[live]?.side)live=lookup(log.field||'');
 const from=list.indexOf(routes[live]);
 const step=live>=0?nextStep(live,done,log,true):{};
 const next=step.target;
 const gaps=earlier(live).filter(o=>o.r.act===act);
 const valid=i=>points[i]&&points[i][0]>10&&points[i][0]<1670&&points[i][1]>40&&points[i][1]<900;
 const detour=from>=0&&list.indexOf(next)<0&&worldSelection<0?
   gaps.filter(o=>valid(list.indexOf(o.r))).sort((a,b)=>{
     const priority=o=>o.kind==='Reward'&&!/bench|map piece$/i.test(o.name)?0:o.kind==='Boss'?1:2;
     return priority(a)-priority(b)||b.i-a.i;
   })[0]:null;
 const target=worldSelection>=0?worldSelection:list.indexOf(detour?.r||next);
 const destination=list[target]||next;
 const missing=i=>gaps.filter(o=>o.r===list[i]);
 const bCount=gaps.filter(o=>o.kind==='Boss').length;
 const rCount=gaps.length-bCount;
 $('gapsBtn').innerHTML=skullIcon+bCount+(bCount===1?' boss ':' bosses ')+bonusIcon+rCount+(rCount===1?' reward ':' rewards ')+'<span>to check</span>';
 $('traceBtn').textContent=placing>=0?'Tap the location for '+list[placing].name+' · Cancel':
   (worldSelection>=0?'Preview':detour?'Check detour':from<0?'Act '+act:step.resume?'Return':'Next')+'   ❖   '+(destination?.name||'Locations');
 $('traceBtn').onclick=()=>{
   if(placing>=0||worldSelection>=0)dismissWorld();
   else if(target>=0)selectWorld(target);else showStops('places')
 };
 layer.replaceChildren();
 const useWaypoint=log.town&&from>=0&&target!==from&&(step.resume&&worldSelection<0||log.visited?.includes(routes.indexOf(list[target])));
 const trail=from>=0&&target>=0?(useWaypoint?[from,target]:pathTo(mapLinks(act,list.length),from,target)):[];
 const visibleTrail=trail.filter(valid);
 if(valid(from)&&valid(target)&&from!==target){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 1680 945');svg.setAttribute('preserveAspectRatio','none');
   svg.setAttribute('class',useWaypoint?'goldRoad warp':'goldRoad');svg.setAttribute('aria-hidden','true');
   let d='M'+points[from].join(' ');
   for(let j=1;j<visibleTrail.length;j++){
     const [x,y]=points[visibleTrail[j-1]],[u,v]=points[visibleTrail[j]];
     const dx=u-x,dy=v-y,bend=(j%2?1:-1)*Math.min(.32,46/Math.hypot(dx,dy));
     d+=' C'+[x+dx*.36+dy*bend,y+dy*.36-dx*bend,x+dx*.72-dy*bend*.35,y+dy*.72+dx*bend*.35,u,v].join(' ');
   }
   svg.innerHTML=['shadow','glow','gold','spark'].map(s=>'<path class="'+s+'" d="'+d+'"/>').join('');
   layer.append(svg);
   const p=svg.firstChild;
   for(let j=0;j<Math.min(10,Math.max(1,Math.floor(p.getTotalLength()/85)));j++){
     const n=Math.max(1,Math.min(10,Math.floor(p.getTotalLength()/85))),at=p.getTotalLength()*(j+.5)/n;
     const a=p.getPointAtLength(at),q=p.getPointAtLength(at+1);
     const arrow=document.createElementNS(svg.namespaceURI,'path');
     arrow.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(q.y-a.y,q.x-a.x)*180/Math.PI+')');
     arrow.setAttribute('d','M-7 -8 L10 0 -7 8 -3 0Z');arrow.setAttribute('fill','#fff8bd');arrow.setAttribute('stroke','#5e3004');arrow.setAttribute('stroke-width','1.2');
     svg.append(arrow)
   }
 }
 for(let i=0;i<list.length;i++){
   if(!valid(i))continue;
   const r=list[i],here=i===from,to=i===target&&i!==from;
   const [x,y]=points[i],pin=worldButton('',()=>selectWorld(i)),tasks=here?objectives(r).filter(o=>!done.has(o.key)):missing(i);
   pin.className='wpPin'+(here?' origin':'')+(to?' goal':'')+(chart.defaults?'':' placed');
   pin.style.left=x/16.8+'%';pin.style.top=y/9.45+'%';
   pin.setAttribute('aria-label',r.name+(here?' · Last logged':'')+(to?' · Destination':'')+' · '+tasks.length+' to check');
   const badges=tasks.some(o=>o.kind==='Boss')?'<i class="danger">'+skullIcon+'</i>':'';
   const rewards=tasks.some(o=>o.kind==='Reward')?'<i class="prize">'+bonusIcon+'</i>':'';
   pin.innerHTML='<span class="ring"></span><span class="badges">'+badges+rewards+'</span><span class="wpName">'+r.name+'</span>';
   layer.append(pin);
 }
 const key=act+':'+from+':'+target;
 if((refocus||focusKey!==key)&&placing<0){
   focusKey=key;
   const aim=valid(target)?target:from;
   if(valid(aim)){
     const y=points[aim][1],center=valid(from)&&Math.abs(points[from][1]-y)<325?(points[from][1]+y)/2:y;
     $('frameBox').scrollTop=Math.max(0,center/945*layer.clientHeight-$('frameBox').clientHeight*.45);
   }
 }
 card.hidden=!worldPanel;
 if(card.hidden)return;
 const items=$('wpItems'),actions=$('wpActions'),top=items.scrollTop;
 items.replaceChildren();actions.replaceChildren();
 card.classList.toggle('west',target>=0&&valid(target)&&points[target][0]>1010);
 if(worldPanel==='place'){
   const r=list[worldSelection];show('wpTitle',r.name);
   show('wpInfo',(!valid(worldSelection)?'Pin this stop on the visible map to trace it. ':useWaypoint?'Return via waypoint. ':'')+r.task);
   for(const o of objectives(r)){
     const b=itemButton(o);b.classList.add(o.kind.toLowerCase());items.append(b);
   }
   if(!items.children.length)items.textContent='No tracked boss or permanent reward here.';
   const place=worldButton(valid(worldSelection)?'Move pin':'Place pin',()=>{
     placing=worldSelection;worldPanel='';drawWorld()
   });
   actions.append(place,worldButton('All areas',()=>showStops('places')),worldButton('Follow',dismissWorld));
 }else{
   const check=worldPanel==='gaps';
   show('wpTitle',check?'Earlier stops':'Act '+act+' · Locations');
   show('wpInfo',check?'Unverified objectives. Tap a stop to trace the route and check it.':'Choose a destination. Place or move a pin by tapping its position on the map.');
   list.forEach((r,i)=>{
     const tasks=missing(i);if(check&&!tasks.length)return;
     const b=worldButton('',()=>selectWorld(i));b.textContent=r.name+(check?'   ·   '+tasks.map(o=>o.name).join(' / '):valid(i)?'   ›':'   ·   Place pin');items.append(b)
   });
   if(!items.children.length)items.textContent='No earlier unchecked stops for this act.';
   actions.append(worldButton(check?'All areas':'To check',()=>showStops(check?'places':'gaps')),worldButton('Progress',()=>$('mapProgress').click()),worldButton('Follow',dismissWorld));
 }
 items.scrollTop=top;
}
const romans=['I','II','III','IV','V','VI'];
let namesOn=false,missedOn=false;
$('names').onclick=()=>{if(artwork[mapAct]&&artLayer!=='guide'){artLayer='guide';namesOn=false;save('artLayer',artLayer)}namesOn=!namesOn;$('names').setAttribute('aria-pressed',namesOn);drawMap()};
$('gaps').onclick=()=>{if(artwork[mapAct]&&artLayer!=='guide'){artLayer='guide';missedOn=false;save('artLayer',artLayer)}missedOn=!missedOn;$('gaps').setAttribute('aria-pressed',missedOn);drawMap()};
$('fold').onclick=()=>{inspecting=false;drawMap()};
$('network').onclick=e=>{if(!e.target.closest('button')&&inspecting){inspecting=false;drawMap()}};
// Fragment links also work in the existing iCUE widget, without restarting the helper.
function startView({pathname,hash}=location){
 if(['#vaal','#atlas','#dashboard'].includes(hash))return 'dashboard';
 return hash==='#map'||pathname==='/map'?'map':'overview'
}
function dashboard(){
 $('map').close();$('hero').hidden=true
}
function dashboardMap(){
 if(routeGoal&&routeGoal.owner===checkKey()&&!verified(routeGoal.key)){
   selected=routeGoal.index;pinned=true;inspecting=false;mapAct=routes[selected].act;
   $('map').open=true;drawMap()
 }else openPlanner()
}
function linkedTheme(){
 return location.hash==='#vaal'||(location.hash!=='#atlas'&&read('theme')==='vaal')
}
window.addEventListener('hashchange',()=>{
 if(!['/map','/widget','/'].includes(location.pathname))return;
 $('buildView').hidden=true;
 if(location.hash==='#stats'){openPace();return}
 if(location.hash==='#build'){$('pace').hidden=true;openBuild();return}
 $('pace').hidden=true;
 if(location.hash==='#vaal'||location.hash==='#atlas')skin(linkedTheme());
 if(startView()==='dashboard')dashboard();
 else{
   overview=startView()==='overview';
   if(overview&&artLayer==='original')artLayer='route';
   dashboardMap()
 }
});
$('openMap').onclick=dashboardMap;
$('goGuide').onclick=()=>{
 
 $('syncPanel').close();$('sources').close();if(!$('map').open)openPlanner();
};
function openPlanner(){inspecting=false;pinned=!auto;selected=current;mapAct=routes[current].act;if(!$('map').open)$('map').open=true;drawMap()}
$('guideMap').onclick=()=>{
 openPlanner();inspecting=true;drawMap();
};
$('locate').onclick=()=>{auto=true;routeGoal=null;panned=false;pinned=false;inspecting=false;render()};
$('toDashboard').onclick=$('hideMap').onclick=dashboard;
$('view').onclick=()=>{dashboard();choose(selected)};
let artLayer=['original','route','guide'].includes(read('artLayer'))?read('artLayer'):'route';
if(!standaloneMap&&artLayer==='original')artLayer='route';
function setLayer(layer){
 artLayer=layer;save('artLayer',layer);panned=false;
 if(layer!=='guide'){
  missedOn=namesOn=false;
  $('names').setAttribute('aria-pressed',false);$('gaps').setAttribute('aria-pressed',false)
 }
 if(layer==='original'){inspecting=false;$('hero').hidden=true}
 drawMap()
}
$('artOriginal').onclick=()=>setLayer('original');
$('artRoute').onclick=()=>setLayer('route');
$('artGuide').onclick=()=>setLayer('guide');
const artwork={},artDialog=$('artDialog'),preview=$('artPreview'),zone=$('artZone');
let draft,revision=0;
function mountTerrain(image){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.width=2560;canvas.height=720;
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,s=Math.min(2560/w,720/h);
 const dw=Math.round(w*s),dh=Math.round(h*s);
 const x=Math.round((2560-dw)/2),y=Math.round((720-dh)/2);
 canvas.dataset.rails=x>=350?'yes':'no';
 c.fillStyle='#0c0a09';c.fillRect(0,0,2560,720);
 c.imageSmoothingQuality='high';
 c.drawImage(image,x,y,dw,dh);
 return canvas
}
async function refreshArt(){
 const id=++revision;
 const info=await (await fetch('/art/list')).json();
 const changes=await Promise.all(info.map(async(item,a)=>{
  if(!a)return;
  const key=JSON.stringify(item);
  if(!item||artwork[a]?.key===key)return;
  let canvas=artwork[a]?.canvas,source=artwork[a]?.source;
  if(artwork[a]?.version!==item.version){
   const im=new Image();im.src='/art/'+a+'?v='+item.version;await im.decode();source=im;canvas=mountTerrain(im)
  }
  return {...item,canvas,key,source}
 }));
 if(id!==revision)return;
 const prev=artwork[mapAct];
 info.forEach((item,a)=>{if(!item)delete artwork[a];else if(changes[a])artwork[a]=changes[a]});
 if($('map').open&&(prev!==artwork[mapAct]||changes.some(Boolean)))drawMap()
}
function paintArt(){
 const c=preview.getContext('2d');
 c.fillStyle='#18130e';c.fillRect(0,0,2560,720);
 const active=!!draft.canvas;
 $('pinUndo').disabled=!draft.undo.length;
 zone.disabled=$('artNext').disabled=$('artSave').disabled=!active;
 $('artClear').disabled=!artwork[draft.act];
 c.textAlign='center';c.textBaseline='middle';c.font='40px Georgia';
 if(!active){
  c.fillStyle='#f6dcab';c.fillText('Choose your map image or load a synced World map for this act.',1280,360);return
 }
 c.drawImage(draft.canvas,0,0);
 draft.pins.forEach(([x,y],i)=>{
  const on=i===zone.selectedIndex;
  c.beginPath();c.arc(x*2560/1800,y*720/520,on?33:23,0,Math.PI*2);
  c.lineWidth=4;c.strokeStyle=on?'white':'#ecb967';c.fillStyle=on?'#d78e20':'#170f09';
  c.fill();c.stroke();c.fillStyle='white';c.font='bold 28px Georgia';c.fillText(i+1,x*2560/1800,y*720/520)
 })
}
$('artOpen').onclick=()=>{
 const act=mapAct,art=artwork[act];
 draft={act,undo:[],canvas:art?.canvas,source:art?.source,image:art?.image,version:art?.version,pins:structuredClone(art?.pins||layouts[act])};
 show('artTitle','Act '+romans[act-1]+' · Artwork');
 zone.replaceChildren(...routes.filter(r=>r.act===act&&!r.side).map((r,i)=>new Option((i+1)+' · '+r.name,i)));
 show('artNote',art?'Select a waypoint and tap its position. Saving shares this act across local widgets.':'No game artwork saved for this act. Sync its World map or choose your own image.');
 $('artSync').disabled=!raw.sync?.latest?.world;
 showLive();
 if(art?.live)show('artNote','Live stitched preview · Save locally to keep it.');
 if(liveEnabled(act)&&terrainMessages.has(act))show('artNote',terrainMessages.get(act));
 paintArt();artDialog.showModal()
};
zone.onchange=paintArt;
$('artNext').onclick=()=>{zone.selectedIndex=(zone.selectedIndex+1)%zone.length;paintArt()};
preview.onclick=e=>{
 if(!draft.canvas)return;
 const rect=preview.getBoundingClientRect();
 draft.undo.push([zone.selectedIndex,draft.pins[zone.selectedIndex]]);
 if(draft.undo.length>50)draft.undo.shift();
 draft.pins[zone.selectedIndex]=[Math.max(48,Math.min(1752,(e.clientX-rect.left)*1800/rect.width)),Math.max(60,Math.min(440,(e.clientY-rect.top)*520/rect.height))];
 paintArt()
};
$('pinUndo').onclick=()=>{
 const prev=draft.undo.pop();if(!prev)return;
 zone.selectedIndex=prev[0];draft.pins[prev[0]]=prev[1];paintArt()
};
$('artFile').onclick=()=>$('artInput').click();
$('artClose').onclick=()=>artDialog.close();
artDialog.onclose=()=>{draft=null};
async function importTerrain(file,sync){
 const d=draft;
 try{
  if(sync){
   const meta=raw.sync?.latest;
   if(!meta?.world||meta.act&&meta.act!==d.act)throw Error('Sync the World map for this act first.');
   const response=await fetch('/sync/frame?v='+meta.at);
   if(!response.ok)throw Error('Sync a fresh World map first.');
   file=await response.blob()
  }
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose JPEG, PNG or WebP.');
  const url=URL.createObjectURL(file),im=new Image();
  try{im.src=url;await im.decode()}finally{URL.revokeObjectURL(url)}
  if(d!==draft)return;
  const crop=document.createElement('canvas'),w=im.naturalWidth,h=im.naturalHeight;
  const [x,y,u,v]=sync?[w/60,h*46/540,w*928/960,h*380/540]:[0,0,w,h];
  const scale=Math.min(1,4096/u,2160/v);
  crop.width=u*scale;crop.height=v*scale;crop.getContext('2d').drawImage(im,x,y,u,v,0,0,crop.width,crop.height);
  const picture=new Image();picture.src=crop.toDataURL('image/jpeg',.94);await picture.decode();
  if(d!==draft)return;
  d.undo=[];d.source=d.image=crop;d.canvas=mountTerrain(picture);
  if(sync&&d.act===1){
   const origin={};actOneIcons(im,origin);
   if(origin.score){
    const fit=Math.min(2560/u,720/v);
    d.pins=d.pins.map((p,i)=>{
     const [a,b]=oghamPoints[i];
     const px=900+((a+origin.dx)*w/1680-x-u/2)*fit*1800/2560,py=260+((b+origin.dy)*h/945-y-v/2)*fit*520/720;
     return px>48&&px<1752&&py>58&&py<445?[px,py]:p
    })
   }
  }
  const aligned=snapBlue(d.canvas,d.pins);d.pins=aligned.pins;
  show('artNote',aligned.count+' nearby pins matched. Check positions and visible UI before saving.');
  paintArt()
 }catch(e){show('artNote',e.message)}
}
$('artInput').onchange=e=>{const file=e.target.files[0];if(file)importTerrain(file,false);e.target.value=''};
$('artSync').onclick=()=>importTerrain(null,true);
async function storeTerrain(remove){
 const d=draft,url='/art/'+d.act;
 const send=async body=>{const response=await fetch(url,{method:'POST',body});if(!response.ok)throw Error('Could not save artwork. Reopen Artwork and retry.')};
 $('artSave').disabled=$('artClear').disabled=true;
 try{
  if(d.image&&!remove){
   const blob=await new Promise(resolve=>d.image.toBlob(resolve,'image/jpeg',.94));
   if(!blob)throw Error('Invalid image.');
   await send(blob);d.version=(await (await fetch('/art/list')).json())[d.act].version
  }
  await send(JSON.stringify({version:d.version,pins:d.pins,remove}));
  terrainMessages.delete(d.act);
  await refreshArt();if(d===draft)artDialog.close()
 }catch(e){if(d===draft){show('artNote',e.message);paintArt()}}
}
$('artSave').onclick=()=>storeTerrain(false);
$('artClear').onclick=()=>{if(confirm('Remove this act’s local background and waypoint adjustments?'))storeTerrain(true)};
if(location.protocol==='http:'){
 const checkArt=()=>refreshArt().catch(()=>{});
 checkArt();setInterval(checkArt,10000)
}
const verified=k=>manual.has(k)||importedKey(k);
const seenZone=r=>log.visited?.includes(routes.indexOf(r))||log.arrivals?.[r.name]||objectives(r).some(o=>verified(o.key));
const chapter=routes.filter(r=>!r.side),rewards=routes.filter(r=>r.bonus);
const groups=['All','Points','Resistance','Life & mana','Spirit','Charm','Ascendancy','Other'];
function group(r){
 const i=[/points/i,/resistance/i,/life|mana/i,/spirit/i,/charm/i,/ascendancy/i].findIndex(rx=>rx.test(r.bonus));
 return groups[i<0?7:i+1]
}
let category='All',ledgerAct=0,ledgerKind='Reward',ledgerStatus='All';
const objectivesByZone=routes.flatMap((r,index)=>objectives(r).map(o=>({...o,r,index})));
function filterButtons(id,options,current,action){
 $(id).replaceChildren(...options.map(([v,text])=>{
  const b=worldButton(text,()=>{action(v);$('entries').scrollTop=0;drawLedger()});
  b.setAttribute('aria-pressed',v===current);return b
 }))
}
function drawLedger(){
 const items=$('entries'),scroll=items.scrollTop,isBoss=ledgerKind==='Boss';
 show('ledgerTitle',isBoss?'Campaign bosses':'Campaign bonuses');
 show('switchLedger',isBoss?'Bonuses':'Bosses');
 const scoped=objectivesByZone.filter(o=>o.kind===ledgerKind&&(!ledgerAct||ledgerAct===o.r.act));
 const points=scoped.filter(o=>verified(o.key)&&group(o.r)==='Points').length*2;
 const confirmed=scoped.filter(o=>verified(o.key)).length;
 const likelyCount=scoped.filter(o=>likely(o.key)).length;
 show('totals',confirmed+' / '+scoped.length+' confirmed · '+likelyCount+' likely'+(isBoss?'':' · '+points+' weapon set points'));
 filterButtons('actFilters',[[0,'All acts'],...romans.map((s,i)=>[i+1,s])],ledgerAct,v=>ledgerAct=v);
 filterButtons('statusFilters',['All','Unchecked','Likely','Confirmed'].map(s=>[s,s]),ledgerStatus,v=>ledgerStatus=v);
 const choices=isBoss?['All','Encountered','Visited','No visit']:groups;
 filterButtons('categories',choices.map(s=>[s,s]),category,v=>category=v);
 const matches=o=>{
   const status=verified(o.key)?'Confirmed':likely(o.key)?'Likely':'Unchecked';
   if(ledgerStatus!=='All'&&status!==ledgerStatus)return false;
   if(category==='All')return true;
   if(!isBoss)return group(o.r)===category;
   if(category==='Encountered')return !!log.encounters?.[o.key];
   const visited=log.visited?.includes(o.index)||!!log.arrivals?.[o.r.name]||locate()===o.index;
   return category==='Visited'?visited:!visited
 };
 items.replaceChildren();
 for(const o of scoped.filter(matches)){
  const {r,key,index,name}=o;
  const row=document.createElement('article'),zone=document.createElement('strong');
  zone.textContent=romans[r.act-1]+'   ·   '+r.name;
  const value=document.createElement('span');value.textContent=name;
  const evidence=importedKey(key)?'Character import':manual.has(key)?'Checked manually':likely(key)?inferred.get(key):log.encounters?.[key]?'Encounter logged':null;
  if(evidence){
   const note=document.createElement('small');note.textContent=evidence;value.append(note)
  }
  const check=worldButton(importedKey(key)?'✓ Imported':verified(key)?'✓ Confirmed':likely(key)?'≈ Likely · confirm':'◇ Confirm',()=>{
    if(!likely(key))return changeCheck(key);
    manual.add(key);save(checkKey(),JSON.stringify([...manual]));render()
  });
  check.disabled=!!importedKey(key);check.className=verified(key)?'earned':'';
  row.append(zone,value,check,worldButton('Take me there ›',()=>{
   $('ledger').close();navigateObjective(o)
  }));items.append(row)
 }
 if(!items.children.length)show('entries','No matching objectives. Choose another act or filter.');
 items.scrollTop=scroll
}
function openLedger(kind){
 ledgerKind=kind;category=ledgerStatus='All';ledgerAct=0;
 drawLedger();$('ledger').showModal();$('entries').scrollTop=0
}
$('switchLedger').onclick=()=>{
 ledgerKind=ledgerKind==='Reward'?'Boss':'Reward';category='All';$('entries').scrollTop=0;drawLedger()
};
$('atlasBonus').onclick=$('heroBonus').onclick=()=>openLedger('Reward');
$('heroBoss').onclick=()=>openLedger('Boss');
$('ledgerClose').onclick=()=>$('ledger').close();
function clockText(){
 if(!log.sessionStart||!log.ok)return '—';
 const elapsed=Math.floor((Date.now()-Date.parse(log.sessionStart.replaceAll('/','-').replace(' ','T')))/60000);
 return elapsed>=0?Math.floor(elapsed/60)+'h '+elapsed%60+'m':'—'
}
function drawHero(){
 const i=locate(),r=routes[i],next=r&&nextStep(i,done,log,true).target;
 show('heroName',log.displayName||connected?.name||'Profile '+profile);
 show('heroClass',[log.className||'Awaiting level-up',log.level?'Level '+log.level:'',log.loading?'Travelling':log.zone||'Awaiting area'].filter(Boolean).join(' · '));
 const remaining=k=>routes.flatMap(objectives).filter(o=>o.kind===k&&!verified(o.key)).length;
 const visited=chapter.filter(seenZone).length;
 $('heroStats').replaceChildren(...[
 ['Act range',r?.range||'—'],['Area level',log.areaLevel||'—'],['Session from log',clockText()],['Deaths logged',log.displayName?log.deaths??0:'—'],
 ['Route seen',Math.round(visited/chapter.length*100)+'%'],['Bosses to verify',remaining('Boss')],['Rewards to verify',remaining('Reward')],['Likely clears',Array.from(inferred.keys()).filter(likely).length]
 ].map(([label,value])=>{const cell=document.createElement('div'),v=document.createElement('strong');v.textContent=value;cell.append(label,v);return cell}));
 show('heroNext',next?'Next · '+next.name+' — '+next.task:r?.task||'Follow a campaign area to see the next stop.')
}
$('heroOpen').onclick=()=>{$('hero').hidden=!$('hero').hidden;inspecting=false;drawMap()};
$('heroClose').onclick=()=>{$('hero').hidden=true};
setInterval(()=>{if($('map').open){if(!$('hero').hidden)drawHero();if(overview)drawOverviewStats()}},30000);
const tactics={
 'Kabala':'Physical defence · When the bone cage rises, find the open exit before the blast.',
 'Azarian':'Fire resistance · Keep the fight near the centre. Breaking the corner pots leaves burning ground.',
 'Zalmarath':'Fire resistance · For the sweeping beam, take cover behind the obstruction in the centre.',
 'Tor Gul':'Fire and chaos resistance · Watch the head slam and move off the burning floor.',
 'Iktab & Ekbab':'Fire and lightning resistance · Move off the sigils and avoid lingering on shocked ground.',
 'Rudja':'Fire resistance · Watch for the wind-up and move out of the blast. Physical hits are also a threat.',
 'Count Geonor':'Cold resistance · In the mist, keep moving and dodge the charge after his voice line.',
 'Jamanra':'Lightning resistance · Sidestep the slam. At the Dreadnought, shelter behind Asala during the sandstorm.',
 'Doryani':'Elemental resistances · Move clear of the mechanical slam and leave room for adds.',
 'Tavakai':'Fire, cold and lightning resistance · Watch for overlapping ancestral hazards in later phases.',
 'Beira':'Cold resistance · Move away from the spreading ice.',
 'Balbala':'Chaos resistance · Find her in the poison cloud to stop it spreading.',
 'The Executioner':'Physical defence · Move sideways when the heavy slam winds up.',
 'Rathbreaker':'Physical defence · Leave space to dodge the charge and watch the edge of the arena.',
 'Blackjaw':'Fire resistance · Wait for the slam sequence to finish before moving in.'
};
function fieldGuide(r){
 const box=$('fieldNotes');box.replaceChildren();
 for(const boss of bosses[r.name]||[]){
  const p=document.createElement('p');
  p.textContent=boss+' · '+(tactics[boss]||'General preparation · Check elemental resistances and save a dodge for telegraphed attacks.');
  box.append(p)
 }
}
let focusOn=read('focus')==='1',fogOn=read('fog')!=='0',effectsOn=read('effects')!=='0';
let drag,blockTap=false,panned=false,cameraKey='',cx=0,cy=0,scale=1;
const bound=(n,min,max)=>Math.min(max,Math.max(min,n));
function moveCamera(){
 const limit=50*(scale-1);
 cx=bound(cx,-limit,limit);cy=bound(cy,-limit,limit);
 $('network').style.transform='translate('+cx+'%,'+cy+'%) scale('+scale+')'
}
function decorateMap(net,list,points,local,to){
 const map=$('map');
 map.classList.toggle('quiet',!effectsOn);
 for(const [id,state] of [['focusMap',focusOn],['fog',fogOn],['effects',effectsOn]])$(id).setAttribute('aria-pressed',state);
 const key=[mapAct,local,to,focusOn,map.dataset.layer].join('/');
 if(cameraKey!==key)panned=false;
 if(cameraKey.split('/')[0]!==String(mapAct)&&effectsOn&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
   $('atlasGrid').animate([{opacity:.52},{opacity:1}],{duration:380});
 cameraKey=key;
 if(!panned){
  const a=points[local]||points[to],b=points[to]||a;
  scale=focusOn&&map.dataset.layer!=='original'&&a?Math.min(1.55,1140/(Math.abs(a[0]-b[0])||1),290/(Math.abs(a[1]-b[1])||1)):1;
  scale=Math.max(1,scale);
  cx=a?(50-(a[0]+b[0])/36)*scale:0;cy=a?(50-(a[1]+b[1])/10.4)*scale:0;
  moveCamera()
 }
 if(fogOn&&!artwork[mapAct]){
  const mist=document.createElement('canvas');mist.width=900;mist.height=260;
  const c=mist.getContext('2d');c.fillStyle='rgba(5,8,15,.38)';c.fillRect(0,0,900,260);
  c.globalCompositeOperation='destination-out';
  list.forEach((r,i)=>{
   if(i!==to&&i!==local&&!seenZone(r))return;
   const [x,y]=points[i].map(v=>v/2),g=c.createRadialGradient(x,y,18,x,y,118);
   g.addColorStop(0,'black');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-118,y-118,236,236)
  });
  mist.className='mapMist';net.append(mist)
 }
}
$('focusMap').onclick=()=>{focusOn=!focusOn;save('focus',+focusOn);drawMap()};
$('fog').onclick=()=>{fogOn=!fogOn;save('fog',+fogOn);drawMap()};
$('effects').onclick=()=>{effectsOn=!effectsOn;save('effects',+effectsOn);drawMap()};
const grid=$('atlasGrid');
grid.onpointerdown=e=>{
 if(scale<=1||!e.isPrimary)return;
 drag={x:e.clientX,y:e.clientY,cx,cy,id:e.pointerId}
};
grid.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!blockTap&&Math.hypot(dx,dy)<9)return;
 grid.setPointerCapture(e.pointerId);blockTap=panned=true;grid.classList.add('dragging');
 const box=grid.getBoundingClientRect();
 cx=drag.cx+dx*100/box.width;cy=drag.cy+dy*100/box.height;moveCamera()
};
grid.onpointerup=grid.onpointercancel=()=>{drag=null;grid.classList.remove('dragging');setTimeout(()=>blockTap=false,80)};

// Match terrain by translation at a fixed height, independent of capture resolution.
// Reject weak or ambiguous matches, including nearly uniform areas.
function sampleTerrain(source){
 const c=document.createElement('canvas');c.height=96;c.width=Math.round(source.width/source.height*96);
 if(c.width<85||c.width>530)throw Error('Use an uncropped World map at the same zoom.');
 const g=c.getContext('2d');g.drawImage(source,0,0,c.width,96);
 const data=g.getImageData(0,0,c.width,96).data;
 return {w:c.width,y:Uint8Array.from({length:c.width*96},(_,i)=>data[i*4+1])}
}
function offsetOf(left,right){
 const a=sampleTerrain(left),b=sampleTerrain(right),min=Math.ceil(Math.min(a.w,b.w)*.38);
 const candidates=[];
 for(let x=min-b.w;x<=a.w-min;x++)for(let y=-6;y<=6;y++){
  let n=0,d=0,sum=0,sq=0;
  for(let j=9;j<87;j+=5)for(let i=Math.max(4,-x+4);i<Math.min(b.w,a.w-x)-4;i+=5){
   const u=a.y[(j+y)*a.w+i+x],v=b.y[j*b.w+i];
   n++;d+=Math.min(Math.abs(u-v),42);sum+=u;sq+=u*u
  }
  if(n>100&&sq/n-(sum/n)**2>65)candidates.push({x,y,error:d/n})
 }
 candidates.sort((a,b)=>a.error-b.error);
 const hit=candidates[0],other=hit&&candidates.find(p=>Math.abs(p.x-hit.x)>4||Math.abs(p.y-hit.y)>3);
 if(!hit||hit.error>10||!other||hit.error>other.error*.67)throw Error('No reliable overlap. Pan sideways with at least half the terrain still visible at the same zoom.');
 return hit
}
function toSurface(source){
 if(source instanceof HTMLCanvasElement)return source;
 const c=document.createElement('canvas');c.width=source.naturalWidth;c.height=source.naturalHeight;
 c.getContext('2d').drawImage(source,0,0);return c
}
function mergeTerrain(left,right,pins){
 const hit=offsetOf(left,right),h=Math.min(1080,left.height),s=h/96;
 const x=Math.round(hit.x*s),y=Math.round(hit.y*s),ox=Math.max(-x,0);
 const w=Math.round(left.width*h/left.height),v=Math.round(right.width*h/right.height);
 const c=document.createElement('canvas');c.height=h;c.width=Math.max(w,x+v)+ox;
 if(c.width>5300||c.width/h>5.4)throw Error('Map is already wide enough. Save this view first.');
 const g=c.getContext('2d');
 g.drawImage(left,ox,0,w,h);
 g.drawImage(right,ox+x,y,v,h);
 if(y!==0)g.drawImage(right,0,y>0?0:right.height-1,right.width,1,ox+x,y>0?0:h+y,v,Math.abs(y));
 const fit=width=>Math.min(2560/width,720/h);
 const old=fit(w),now=fit(c.width);
 return {image:c,pins:pins.map(([a,b])=>[
   bound(900+((a-900)*2560/1800/old+ox+w/2-c.width/2)*now*1800/2560,48,1752),
   bound(260+(b-260)*now/old,60,440)
 ])}
}
function snapBlue(canvas,pins){
 const c=document.createElement('canvas');c.width=1280;c.height=360;
 const g=c.getContext('2d');g.drawImage(canvas,0,0,1280,360);
 const p=g.getImageData(0,0,1280,360).data;
 const blue=(x,y)=>{const k=(y*1280+x)*4;return p[k+2]>150&&p[k+2]-p[k]>56&&p[k+1]>85};
 const hits=[];
 for(let y=16;y<344;y++)for(let x=16;x<1264;x++){
  if(!blue(x,y)&&!(blue(x-3,y)&&blue(x+3,y)))continue;
  let best=0;
  for(const r of [3,4,6,8]){
   let n=0;
   for(const [u,v] of [[r,0],[-r,0],[0,r],[0,-r],[r-1,r-1],[1-r,1-r],[1-r,r-1],[r-1,1-r]])if(blue(x+u,y+v))n++;
   best=Math.max(best,n)
  }
  if(best<6)continue;
  let hit=hits.find(h=>Math.hypot(h.x-x,h.y-y)<16);
  if(!hit)hits.push({x,y,n:1});
  else{hit.x+=(x-hit.x)/++hit.n;hit.y+=(y-hit.y)/hit.n}
 }
 const refined=pins.map(p=>p.slice()),used=new Set();
 let count=0;
 for(const h of hits.filter(h=>h.n>=4&&h.n<570)){
  const nearest=pins.map(([a,b],i)=>({i,d:Math.hypot(a*1280/1800-h.x,b*360/520-h.y)})).sort((a,b)=>a.d-b.d);
  const {i,d}=nearest[0];
  if(d>37||nearest[1].d<d+15||used.has(i))continue;
  used.add(i);count++;
  refined[i]=[h.x*1800/1280,h.y*520/360]
 }
 return {pins:refined,count}
}
async function snappedFrame(meta){
 const response=await fetch('/sync/frame?v='+meta.at);
 if(!response.ok)throw Error('Sync a fresh map first.');
 const bitmap=await createImageBitmap(await response.blob());
 try{
  const c=document.createElement('canvas'),w=bitmap.width,h=bitmap.height;
  c.width=Math.round(w*928/960);c.height=Math.round(h*380/540);
  c.getContext('2d').drawImage(bitmap,w/60,h*46/540,c.width,c.height,0,0,c.width,c.height);
  return c
 }finally{bitmap.close()}
}
function joined(base,frame){
 const {image,pins}=mergeTerrain(toSurface(base.source),frame,base.pins||layouts[base.act]);
 const canvas=mountTerrain(image);
 return {...snapBlue(canvas,pins),canvas,source:image,image}
}
let lastTerrain=0,processing=false;
const terrainMessages=new Map();
const liveEnabled=a=>read('live-art-'+a)==='1';
function showLive(){
 $('liveArt').setAttribute('aria-pressed',liveEnabled(draft.act));
 show('liveArt',liveEnabled(draft.act)?'Auto on':'Auto off')
}
$('liveArt').onclick=()=>{
 save('live-art-'+draft.act,liveEnabled(draft.act)?0:1);
 lastTerrain=0;terrainMessages.delete(draft.act);
 showLive();show('artNote',liveEnabled(draft.act)?'Matching World maps will update this act in memory. Save locally to keep changes.':'Automatic stitching paused.')
};
$('joinArt').onclick=async()=>{
 const meta=raw.sync?.latest,d=draft;
 try{
  if(!d.source||!meta?.world)throw Error('Load a base image and sync a second overlapping view.');
  if(meta.act&&meta.act!==d.act)throw Error('Choose the matching act first.');
  const result=joined(d,await snappedFrame(meta));
  if(d!==draft)return;
  d.undo=[];Object.assign(d,result);paintArt();show('artNote','Stitched · '+result.count+' blue pins matched. Check the preview before saving.')
 }catch(e){show('artNote',e.message)}
};
async function updateTerrain(meta){
 if(!meta?.world||processing||document.hidden||artDialog.open)return;
 // If OCR misses the act tab, require the same terrain match before updating the visible act.
 const act=meta.act||mapAct,base=artwork[act];
 const captureKey=act+'-'+base?.version+'-'+meta.at;
 if(!liveEnabled(act)||!base?.source||lastTerrain===captureKey||meta.owner&&meta.owner!==evidenceOwner)return;
 processing=true;lastTerrain=captureKey;
 try{
  const frame=await snappedFrame(meta);
  if(raw.sync?.latest?.at!==meta.at||artDialog.open||artwork[act]!==base||!liveEnabled(act)||meta.owner&&meta.owner!==evidenceOwner)return;
  const result=joined({...base,act},frame);
  artwork[act]={...base,...result,live:true};
  terrainMessages.set(act,'Live preview · '+result.count+' nearby pins matched. Save locally to keep it.');
  if(mapAct===act&&$('map').open)drawMap()
 }catch(error){
  terrainMessages.set(act,'Kept previous map. '+error.message)
 }
 finally{processing=false}
}
function drawTotals(){
 const stats=permanentStats(verified,ledgerAct);
 show('sumScope',(ledgerAct?'Act '+romans[ledgerAct-1]:'All acts')+' · Confirmed rewards only');
 $('sumStats').replaceChildren(...stats.map(s=>{
  const b=worldButton('',()=>{
   $('sumPanel').close();ledgerKind='Reward';category=s.category;ledgerStatus='All';$('entries').scrollTop=0;drawLedger()
  });
  const label=document.createElement('span'),value=document.createElement('strong'),meter=document.createElement('i');
  label.textContent=s.label;value.textContent='+'+s.value+s.suffix+' / '+s.max+s.suffix;
  meter.style.setProperty('--pct',s.value/s.max*100+'%');b.append(label,value,meter);return b
 }));
 const n=connected?.unresolved?.length||0;
 show('sumNote','Tap a stat to review sources. Choice effects and likely rewards are excluded.'+(n?' '+n+' unassigned import entries in Evidence.':''))
}
$('sumOpen').onclick=()=>{drawTotals();$('sumPanel').showModal()};
$('sumClose').onclick=()=>$('sumPanel').close();
function navigateObjective(o){
 if(artLayer==='original'&&artwork[o.r.act])artLayer='route';
 $('hero').hidden=true;mapAct=o.r.act;selected=o.index;pinned=true;inspecting=true;
 routeGoal=verified(o.key)?null:{owner:checkKey(),index:o.index,key:o.key,name:o.name};
 drawMap()
}
function drawJourney(){
 const index=locate(),r=routes[index],step=r?nextStep(index,done,log,true):{};
 const suggestions=$('suggestions');suggestions.replaceChildren();
 show('journeyLocation',r?'Act '+romans[r.act-1]+' · '+log.zone:'Waiting for a campaign area');
 show('autoFight','Auto encounter · '+(autoFight?'On':'Off'));
 $('autoFight').setAttribute('aria-pressed',autoFight);
 const add=(title,place,reason,action)=>{
  const row=worldButton('',action);
  const tag=document.createElement('small'),name=document.createElement('strong'),task=document.createElement('span');
  tag.textContent=title;name.textContent=place.name;task.textContent=reason;
  row.append(tag,name,task);suggestions.append(row)
 };
 if(step.target)add(step.resume?'Return to field':'Next on route',step.target,step.target.task,()=>{
  $('journey').close();$('hero').hidden=true;routeGoal=null;
  mapAct=step.target.act;selected=routes.indexOf(step.target);pinned=true;inspecting=true;drawMap()
 });
 for(const {r:place,i,rank} of suggestedRewards(index,done,log).slice(0,3)){
  add(['Check here','Visited · check reward','Earlier · no visit logged'][rank]+' · '+romans[place.act-1],place,place.bonus,()=>{
   $('journey').close();navigateObjective({r:place,index:i,key:place.name,name:place.bonus})
  })
 }
 if(!suggestions.children.length)show('suggestions',r?'No further campaign stops to suggest.':'Enter an area to get live suggestions. You can still preview a boss.');
 const preview=previewBosses()[0];
 show('previewHint',preview?'Preview · '+preview.name+' in '+fightPlace(preview):'No boss listed');
 $('previewFight').disabled=!preview
}
$('planOpen').onclick=()=>{drawJourney();$('journey').showModal()};
$('closeJourney').onclick=()=>$('journey').close();
$('autoFight').onclick=()=>{autoFight=!autoFight;save('autoFight',+autoFight);drawJourney()};
let autoFight=read('autoFight')!=='0',battle=null,previousSignals=null,signalOwner='',mutedBoss='';
const bossRows=objectivesByZone.filter(o=>o.kind==='Boss');
function previewBosses(){
 const preferred=routes[selected]?.act===mapAct?selected:locate();
 return bossRows.filter(o=>o.r.act===mapAct).sort((a,b)=>Number(b.index===preferred)-Number(a.index===preferred)||Math.abs(a.index-preferred)-Math.abs(b.index-preferred))
}
function logTime(stamp){
 return Date.parse((stamp||'').replaceAll('/','-').replace(' ','T'))
}
function endFight(mute=false){
 if(mute&&battle?.live)mutedBoss=battle.o.key;
 battle=null;$('fight').hidden=true
}
function fightPlace(o){
 return ({Rudja:'Mawdun Mine',Azarian:'Buried Shrines','Iktab & Ekbab':'Bone Pits'})[o.name]||o.r.name
}
function openFight(o,live,stamp){
 const t=live?logTime(stamp):Date.now();
 battle={o,live,start:t,last:t,deaths:log.deaths||0,owner:checkKey(),zone:log.zone};
 const tip=o.name==='Jamanra'&&o.r.name==='Halani Gates'?'Lightning and fire resistance · Leave space to sidestep. Call Asala at the gate.':tactics[o.name],parts=tip?.split(' · ');
 show('fightMode',live?'◆ Encounter detected':'◇ Encounter preview');
 show('fightArea','Act '+romans[o.r.act-1]+' · '+(live?log.zone:fightPlace(o)));
 show('fightName',o.name);
 show('fightDefence',parts?.[0]||'General preparation');
 show('fightTip',parts?.[1]||'Check your resistances and keep space to dodge. Specific damage types are unverified.');
 show('fightReward',o.r.bonus||'Campaign progress');
 show('fightTask',o.r.task);
 $('fightDone').hidden=!live;$('fightNext').hidden=live;
 show('fightExit',!$('buildView').hidden?'Back to build ×':!$('pace').hidden?'Back to stats ×':$('map').open?'Back to map ×':'Back to guide ×');
 $('fight').hidden=false;tickFight()
}
function tickFight(){
 if(!battle)return;
 const {start,last,live,deaths}=battle;
 if(live&&Date.now()-last>180000){endFight();return}
 const secs=Math.max(0,Math.floor((Date.now()-start)/1000));
 const losses=log.displayName?Math.max(0,(log.deaths||0)-deaths):null;
 show('fightClock',live?String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')+'  ·  '+(losses===null?'Deaths unknown':losses+' '+(losses===1?'death':'deaths')+' logged'):'Preview · no timer');
 show('fightStatus',live?'Timed from dialogue · Kill and reward tracked separately':'Preview only · Progress stays unchanged')
}
function checkEncounter(){
 const owner=checkKey(),signals=raw.encounters||{};
 if(!raw.ok){previousSignals=null;endFight();return}
 const prior=signalOwner===owner?previousSignals:null;
 if(signalOwner!==owner||log.loading)mutedBoss='';
 previousSignals={...signals};signalOwner=owner;
 if(battle&&(battle.owner!==owner||battle.live&&(battle.zone!==log.zone||log.loading||verified(battle.o.key))))endFight();
 if(!prior||log.loading||!autoFight)return;
 const now=Date.now(),place=locate();
 const killTime=o=>Math.max(0,...(raw.notifications||[]).filter(n=>n.zone===o.r.name&&n.kill===o.name).map(n=>logTime(n.at)||0));
 if(battle?.live&&killTime(battle.o)>=battle.start)endFight();
 if(battle?.live)tickFight();
 if(document.hidden||document.querySelector('dialog:modal')||$('syncPanel').open)return;
 const fresh=bossRows.filter(o=>{
  const stamp=signals[o.key],t=logTime(stamp);
  return o.index===place&&o.key!==mutedBoss&&!verified(o.key)&&stamp&&prior[o.key]!==stamp&&
    t>=now-20000&&t<=now+2000&&t>killTime(o)
 }).sort((a,b)=>signals[b.key].localeCompare(signals[a.key]))[0];
 if(!fresh)return;
 if(battle?.live&&battle.o.key===fresh.key)battle.last=logTime(signals[fresh.key]);
 else openFight(fresh,true,signals[fresh.key])
}
$('previewFight').onclick=()=>{$('journey').close();openFight(previewBosses()[0],false)};
$('fightNext').onclick=()=>{const list=previewBosses();openFight(list[(list.indexOf(battle.o)+1)%list.length],false)};
$('fightExit').onclick=()=>endFight(true);
$('fightDone').onclick=()=>{
 if(!battle?.live||battle.owner!==checkKey())return;
 const key=battle.o.key;endFight(true);manual.add(key);ignored.delete(key);
 if(evidenceOwner)save('ignore-'+evidenceOwner,JSON.stringify([...ignored]));
 save(checkKey(),JSON.stringify([...manual]));render()
};
setInterval(tickFight,1000);

let highlightLevel=null,paceSession='';
function elapsedText(ms){
 if(!Number.isFinite(ms)||ms<0)return '—';
 const seconds=Math.floor(ms/1000),pad=x=>String(x).padStart(2,'0');
 return (seconds>=3600?Math.floor(seconds/3600)+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60)
}
function tickPace(){
 if($('pace').hidden)return;
 const since=stamp=>stamp?elapsedText(Date.now()-logTime(stamp)):'—';
 show('paceTime',since(raw.levelAt));
 show('paceSession',since(raw.sessionStart));
 const live=$('paceActive');
 if(live)live.textContent=live.dataset.prefix+since(live.dataset.start)
}
function drawPace(){
 const session=checkKey()+'-'+raw.sessionStart;
 if(session!==paceSession){highlightLevel=null;paceSession=session}
 const {rows,rate}=levelingPace(raw.levelUps);
 show('paceTitle',[raw.displayName||connected?.name||'Profile '+profile,log.className,log.level?'Level '+log.level:null].filter(Boolean).join('  ·  '));
 show('paceLabel',raw.level?'Time since level '+raw.level:'Awaiting level-up');
 show('paceZone',raw.loading?'Travelling':raw.zone||'No area recorded');
 show('paceRate',rate?rate.toFixed(2)+' levels / hour':'Need two level-ups');
 show('paceNote',!raw.ok?'Game log unavailable': 'Elapsed time includes breaks. Rate uses full levels. * Partial act · first logged area was not the start.');
 show('paceTheme',document.body.classList.contains('vaal')?'Atlas':'Vaal');
 $('paceNumbers').replaceChildren(...[
  ['Session','—','paceSession'],['Deaths',raw.displayName?raw.deaths??0:'—'],['Area level',raw.areaLevel??'—'],['Level-ups',raw.levelUps?.length??0]
 ].map(([label,value,id])=>{
  const box=document.createElement('div'),v=document.createElement('b');
  if(id)v.id=id;v.textContent=value;box.append(label,v);return box
 }));
 const recent=rows.slice(-10),max=Math.max(1,...recent.map(row=>row.duration));
 const current=recent.find(x=>x.at===highlightLevel)||recent.at(-1);
 const bars=$('paceBars');
 bars.replaceChildren(...recent.map(row=>{
  const b=worldButton('',()=>{highlightLevel=row.at;drawPace()});
  const fill=document.createElement('i'),label=document.createElement('span');
  fill.style.height=(row.duration/max*80)+'%';label.textContent=row.level;b.append(fill,label);
  b.setAttribute('aria-pressed',row===current);b.setAttribute('aria-label','Level '+row.level+' in '+elapsedText(row.duration));return b
 }));
 if(!current)bars.textContent='Your first full level interval will appear here.';
 show('paceReadout',current?'Level '+(current.level-1)+' → '+current.level+'   ·   '+elapsedText(current.duration)+'   ·   '+(current.zone||'Unknown area')+'   ·   '+current.deaths+' '+(current.deaths===1?'death':'deaths'):'Tap a bar to inspect that level.');
 const acts=raw.actEntries||{},latest=Math.max(0,...Object.keys(acts).map(Number));
 $('paceRows').replaceChildren(...romans.map((roman,i)=>{
  const a=i+1,row=document.createElement('div'),duration=document.createElement('b'),start=acts[a],end=acts[a+1];
  const label=document.createElement('span');label.textContent='Act '+roman;
  duration.textContent=start&&end?elapsedText(logTime(end.at)-logTime(start.at)):'—';
  const partial=start&&start.zone!==chapter.find(r=>r.act===a)?.name?'* ':'';
  if(a===latest&&start){duration.id='paceActive';duration.dataset.start=start.at;duration.dataset.prefix=partial}
  else if(start&&end)duration.textContent=partial+duration.textContent;
  row.append(label,duration);return row
 }));
 tickPace()
}
function openPace(){
 $('pace').hidden=false;highlightLevel=null;drawPace()
}
$('levelStats').onclick=$('heroPace').onclick=$('timer').onclick=openPace;
$('timer').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openPace()}};
$('paceClose').onclick=()=>$('pace').hidden=true;
$('paceTheme').onclick=()=>skin(!document.body.classList.contains('vaal'));
setInterval(tickPace,1000);

let buildData,buildSlot='',buildSelection=null,buildBusy=false,buildFetch=0,buildDraft='';
const slotForGuide=()=>profile+'/'+(raw.characterKey||evidenceKey()||'guest');
function drawBuild(){
 if($('buildView').hidden)return;
 const slot=slotForGuide();
 if(buildSlot!==slot){
  buildSlot=slot;buildData=null;buildSelection=null;
  if($('buildEditor').open)show('buildFeedback','Profile changed. Export your draft or cancel and reopen.');
  show('buildName','Build guide');show('buildStatus','Loading profile '+profile);
  for(const id of ['buildSteps','buildTasks','buildUpcoming','buildNotice'])$(id).replaceChildren();
  $('buildEdit').disabled=true;loadBuild();return
 }
 if(!buildData)return;
 const {name,items}=EdgeBuild.parse(buildData.text),checks=new Set(buildData.checked);
 const levels=[...new Set(items.map(x=>x.level))],live=log.level||0;
 const level=buildSelection??live;
 const due=items.filter(x=>x.level<=level),remaining=due.filter(x=>!checks.has(x.id));
 const upcoming=items.filter(x=>x.level>level&&!checks.has(x.id));
 show('buildName',name);
 show('buildStatus','Profile '+profile+' · '+(log.displayName||connected?.name||'Unidentified')+' · '+(live?'Level '+live:'Level unknown'));
 show('buildCurrent',buildSelection?'Level '+level+' plan':live?'Due now · '+remaining.length:'Choose a milestone');
 show('buildNotice',(buildSelection?'Preview · ':'')+checks.size+' / '+items.length+' checked · '+(slot.endsWith('/guest')?'Guest checks stay separate until a character is identified.':'Guide shared by profile. Checks saved per character.'));
 show('buildTheme',document.body.classList.contains('vaal')?'Atlas':'Vaal');
 $('buildFollow').setAttribute('aria-pressed',!buildSelection);
 $('buildEdit').disabled=false;
 const steps=$('buildSteps'),old=steps.scrollTop;
 steps.replaceChildren(...levels.map(n=>{
  const group=items.filter(x=>x.level===n),count=group.filter(x=>checks.has(x.id)).length;
  const b=worldButton('Level '+n+'   ·   '+count+'/'+group.length,()=>{buildSelection=n;drawBuild()});
  b.setAttribute('aria-pressed',n===(buildSelection??levels.filter(x=>x<=live).at(-1)));return b
 }));
 steps.scrollTop=old;
 const activeStep=steps.querySelector('[aria-pressed=true]');
 if(activeStep&&steps.dataset.selected!==activeStep.textContent.split('·')[0]){
  steps.dataset.selected=activeStep.textContent.split('·')[0];
  activeStep.scrollIntoView({block:'nearest'})
 }
 function goal(x,future){
  const b=worldButton('',()=>{
   if(future){buildSelection=x.level;drawBuild();return}
   saveBuild({id:x.id,done:!checks.has(x.id)})
  });
  const tag=document.createElement('small'),note=document.createElement('span');
  tag.textContent=(future?'› ':checks.has(x.id)?'✓ ':'◇ ')+x.level+' · '+x.kind;note.textContent=x.note;
  b.append(tag,note);if(!future)b.setAttribute('aria-pressed',checks.has(x.id));return b
 }
 const active=buildSelection?items.filter(x=>x.level===level):[...remaining.sort((a,b)=>b.level-a.level),...due.filter(x=>checks.has(x.id))];
 $('buildTasks').replaceChildren(...active.map(x=>goal(x,false)));
 $('buildUpcoming').replaceChildren(...upcoming.map(x=>goal(x,true)));
 if(!active.length)show('buildTasks',live?'No goals due at this level.':'Select a level on the left until a level-up is logged.');
 if(!upcoming.length)show('buildUpcoming','No later goals in this guide.')
}
async function loadBuild(){
 if(buildBusy||$('buildEditor').open||$('buildView').hidden)return;
 const slot=buildSlot,id=++buildFetch;
 try{
  const res=await fetch('/build/'+slot,{signal:AbortSignal.timeout(4000)});
  if(!res.ok)throw Error();
  const data=await res.json();EdgeBuild.parse(data.text);
  if(slot!==buildSlot||id!==buildFetch||$('buildEditor').open)return;
  if(JSON.stringify(data)!==JSON.stringify(buildData)||$('buildEdit').disabled){buildData=data;drawBuild()}
 }catch{
  if(slot===buildSlot&&id===buildFetch){$('buildEdit').disabled=true;show('buildStatus','Build helper unavailable · Restart Exile EDGE')}
 }
}
async function saveBuild(change){
 if(buildBusy||!buildData||slotForGuide()!==buildSlot)return;
 const editor=$('buildEditor').open,slot=buildSlot;
 if(editor&&slot!==buildDraft)return;
 buildBusy=true;buildFetch++;
 $('buildSave').disabled=$('buildCancel').disabled=true;
 try{
  const res=await fetch('/build/'+slot,{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...change,version:buildData.version}),signal:AbortSignal.timeout(5000)});
  if(res.status===409)throw Error('Guide changed elsewhere. Export your draft or reload before editing.');
  if(!res.ok)throw Error('Save failed. Check the local helper.');
  const data=await res.json();
  if(slot!==buildSlot)return;
  buildData=data;
  if(editor){$('buildEditor').close();buildSelection=null}
  drawBuild()
 }catch(e){show(editor?'buildFeedback':'buildNotice',e.message)}
 finally{buildBusy=false;$('buildSave').disabled=$('buildCancel').disabled=false}
}
function openBuild(){
 $('buildView').hidden=false;buildSelection=null;buildSlot='';drawBuild()
}
$('buildOpen').onclick=$('mapBuild').onclick=openBuild;
$('buildClose').onclick=()=>$('buildView').hidden=true;
$('buildFollow').onclick=()=>{buildSelection=null;drawBuild()};
$('buildTheme').onclick=()=>skin(!document.body.classList.contains('vaal'));
$('buildEdit').onclick=()=>{
 buildDraft=buildSlot;show('editSlot','Profile '+profile+' · Shared with local widgets');
 $('buildText').value=buildData.text;show('buildFeedback','Changing a goal clears its check for this profile.');
 $('buildEditor').showModal()
};
$('buildCancel').onclick=()=>$('buildEditor').close();
$('buildEditor').onclose=()=>loadBuild();
$('buildImport').onclick=()=>$('buildFile').click();
$('buildFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 if(file.size>128000)return show('buildFeedback','Choose a smaller guide.');
 try{
  const text=await file.text();const parsed=EdgeBuild.parse(text);
  $('buildText').value=text;show('buildFeedback',parsed.items.length+' goals loaded. Save to replace this guide.')
 }catch(err){show('buildFeedback',err.message)}
};
$('buildExport').onclick=()=>{
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([$('buildText').value],{type:'text/plain'}));
 link.download='Exile-EDGE-Profile-'+profile+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
};
$('buildSave').onclick=()=>{
 try{const text=$('buildText').value.trim();EdgeBuild.parse(text);saveBuild({text})}
 catch(err){show('buildFeedback',err.message)}
};
setInterval(loadBuild,5000);

skin(linkedTheme());poll();
})();

