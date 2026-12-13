const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const html=fs.readFileSync('campaign.html','utf8').replace('<script src="campaign.js">','<script>window.fetch=async()=>({json:async()=>({ok:true,zone:"Freythorn",level:11,className:"Duelist"})})</script><script src="campaign.js">');
const file='campaign-test.tmp.html';
async function exercise(){
 const errors=[],click=id=>document.getElementById(id).click();
 let total=0;
 for(const [pathname,hash,expected] of [['/widget','','overview'],['/map','','map'],['/','','overview'],['/widget','#map','map'],['/map','#vaal','dashboard'],['/widget','#atlas','dashboard']]){
   if(window.testStartView({pathname,hash})!==expected)errors.push('start view '+pathname+hash);
 }
 const previous=window.fetch;
 const testLog={ok:true,zone:'Freythorn',level:11,className:'Duelist',sync:{status:'matched',active:true,latest:{at:123,act:1,zones:[2,10,11]}}};
 const jpg=await fetchFixture();
 function fetchFixture(){
   const canvas=document.createElement('canvas');
   canvas.width=1680;canvas.height=945;
   const g=canvas.getContext('2d');g.fillStyle='#238bff';
   for(const [x,y] of [[511,356],[600,545],[769,566],[999,415],[1177,583],[1367,393],[854,145],[1297,102]]){
     g.beginPath();g.arc(x,y+90,12,0,Math.PI*2);g.fill();
   }
   return new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg'));
 }
 window.fetch=async()=>({ok:true,blob:async()=>jpg,json:async()=>testLog});
 click('syncAlt');
 await new Promise(resolve=>setTimeout(resolve,1100));
 for(let i=0;i<100&&!$('frame').naturalWidth;i++)await new Promise(resolve=>setTimeout(resolve,25));
 if(!$('syncPanel').open||$('scanZones').children.length!==3)errors.push('missing screenshot panel');
 if($('syncPanel').matches(':modal')||!$('frame').src.startsWith('blob:'))errors.push('capture focus or image regression');
 if(!$('worldTools').hidden||Math.abs($('frame').clientWidth-$('screen').clientWidth)>2||$('frameBox').scrollHeight<1.9*$('frameBox').clientHeight)errors.push('full width map');
 click('frameBox');if($('worldTools').hidden)errors.push('tap controls');
 click('zoomFrame');if(!$('worldTools').hidden||$('frame').clientHeight!==$('frameBox').clientHeight)errors.push('fit');
 click('frameBox');click('zoomFrame');click('frameBox');
 $('scanZones').children[2].click();
 if(!$('map').open||$('place').textContent!=='Freythorn'||!$('count').textContent.includes('0/6'))errors.push('scan altered evidence');
 click('hideMap');click('follow');click('openMap');if(!$('map').open||$('syncPanel').open)errors.push('wrong map');click('hideMap');
 let requests=0;
 window.fetch=async(url,opts)=>{
   if(url==='/sync/capture'&&opts?.method==='POST')requests++;
   return {ok:true,blob:async()=>jpg,json:async()=>testLog};
 };
 for(const parent of ['bottomTools','scanSide']){
   if(parent==='legend')click('guideMap');
   const button=$(parent).querySelector('.snap'),rect=button.getBoundingClientRect();
   if(!rect.width||rect.bottom>innerHeight||document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)!==button)errors.push('blocked '+parent);
   button.click();
   testLog.sync={active:true,status:'captured',latest:{at:124+requests,manual:true,act:null,zones:[]}};
   await new Promise(resolve=>setTimeout(resolve,1050));
   if(!$('syncPanel').open||$('scanZones').children.length||$('scanHint').textContent.includes('null'))errors.push('manual window');
   click('zoomFrame');if(!$('frameBox').classList.contains('zoom'))errors.push('zoom');
   click('zoomFrame');
   if(parent==='scanSide')click('syncClose');
   else if($('worldTools').hidden)click('frameBox');
 }
 if(requests!==2)errors.push('capture requests');
 click('hideMap');
 testLog.sync={status:'paused',active:false};
 await new Promise(resolve=>setTimeout(resolve,1100));
 if($('frame').hasAttribute('src')||$('scanZones').children.length)errors.push('stale frame');
 click('syncAlt');
 testLog.characterKey='fixture';testLog.visited=[10,11,12];
 localStorage.setItem('ee-icons-fixture',JSON.stringify(['Freythorn']));
 testLog.sync={active:true,status:'matched',latest:{world:true,act:1,at:222,zones:[]}};
 await new Promise(resolve=>setTimeout(resolve,1050));
 if(!$('mapProgress').textContent.includes('Bosses 1/14 · Rewards 0/6'))errors.push('icon evidence');
 for(let i=0;i<70&&!$('worldPins').querySelector('.goal');i++)await new Promise(resolve=>setTimeout(resolve,20));
 if(!$('worldPins').querySelector('.goldRoad .spark')||!$('worldPins').querySelector('.goal')?.textContent.includes('Ogham Farmlands'))errors.push('world path');
 $('worldPins').querySelector('.goal')?.click();
 if($('wpTitle').textContent!=='Ogham Farmlands'||!$('wpItems').textContent.includes('weapon set'))errors.push('world waypoint');
 click('gapsBtn');if(!$('wpItems').textContent.includes('Crowbell'))errors.push('world review');
 click('wpClose');
 click('mapProgress');
 for(let a=6;a>=1;a--){
   $('filters').children[a].click();
   const expected=routes.filter(r=>r.act===a).flatMap(objectives);
   if($('pending').children.length!==expected.length||!$('audit').querySelector('h3').textContent.startsWith('Act '+a+' ·'))errors.push('act progress '+a);
   if($('filters').scrollWidth>$('filters').clientWidth+2)errors.push('act tab overflow');
 }
 if(!$('pending').textContent.includes('Likely · King in the Mists'))errors.push('missing inferred progress');
 $('pending').querySelector('article:has(button:nth-child(3)) button:nth-child(2)')?.click();
 if(!localStorage.getItem('ee-ignore-fixture')?.includes('King in the Mists'))errors.push('dismiss');
 window.dispatchEvent(new StorageEvent('storage',{key:'ee-ignore-fixture'}));
 if($('pending').textContent.includes('Likely · King in the Mists'))errors.push('dismiss lost');
 click('exitAudit');await new Promise(resolve=>setTimeout(resolve,100));
 if(!$('syncPanel').open||$('map').open)errors.push('return to game capture');
 click('syncClose');click('follow');
 delete testLog.characterKey;delete testLog.visited;
 testLog.sync={status:'paused',active:false};
 await new Promise(resolve=>setTimeout(resolve,1050));
 window.fetch=previous;
 for(const theme of ['atlas','vaal']){
  click(theme);
  for(let a=1;a<=6;a++){
   const rows=routes.filter(r=>r.act===a);
   for(let i=0;i<rows.length;i++){
    click('browse');$('tabs').children[a-1].click();$('rows').children[i].click();
    total++;
    if($('zone').textContent!==rows[i].name)errors.push('selection '+rows[i].name);
    for(const el of document.querySelectorAll('section,header,footer'))if(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)errors.push([theme,rows[i].name,el.className]);
   }
   click('guideMap');$('mapTabs').children[a-1].click();
   for(let i=0;i<rows.filter(r=>!r.side).length;i++){
     const el=$('network').querySelectorAll('button')[i];el.click();
     if($('place').textContent!==rows[i].name)errors.push('map selection');
     const bounds=$('network').getBoundingClientRect();
     const labels=[...$('network').querySelectorAll('.caption')].filter(e=>getComputedStyle(e).visibility==='visible').map(e=>e.getBoundingClientRect());
     if(labels.some((r,j)=>r.left<bounds.left||r.right>bounds.right||r.bottom>bounds.bottom||labels.slice(j+1).some(q=>q.left<r.right&&r.left<q.right&&q.top<r.bottom&&r.top<q.bottom)))errors.push([theme,a,'label bounds']);
     if(!$('network').querySelector('canvas')||!$('network').querySelector('.trails path'))errors.push('art missing');
     for(const t of [$('detail'),$('map'),$('overviewRail'),$('liveLine'),$('nextLine')])if(t.scrollHeight>t.clientHeight+2||t.scrollWidth>t.clientWidth+2)errors.push([theme,a,t.id,rows[i].name]);
   }
   click('locate');if(!document.querySelector('.here .boss i'))errors.push('marker missing');if($('place').textContent!=='Freythorn')errors.push('locate');
   if(document.querySelectorAll('.stream').length!==2||!$('routeHint').textContent.includes('Hunting Grounds › Ogham Farmlands'))errors.push('automatic route');
   if(a===1){
    click('quickNext');if($('place').textContent!=='Ogham Farmlands')errors.push('widget next');
    click('quickPrev');if($('place').textContent!=='Freythorn')errors.push('widget previous');
    click('locate');click('quickStats');if($('pace').hidden)errors.push('widget stats');
    click('paceClose');click('quickProfile');if(!$('quickProfile').textContent.includes('2'))errors.push('widget profile');
    for(let i=0;i<4;i++)click('quickProfile');
    click('mapSkin');
    if($('place').textContent!=='Freythorn'||document.querySelectorAll('.stream').length!==2||!$('map').open)errors.push('theme lost route');
    click('mapSkin');click('mapEvidence');
    if(!$('sources').open)errors.push('evidence');
    const dt=new DataTransfer();
    dt.items.add(new File([JSON.stringify({name:'Test',passives:{quest_stats:['+10% to Cold Resistance','+30 Spirit']}})],'test.json'));
    $('jsonFile').files=dt.files;await $('jsonFile').onchange({target:$('jsonFile')});
    if(!$('importInfo').textContent.includes('1 unique')||!$('count').textContent.includes('1/6'))errors.push('import '+$('importInfo').textContent);
    click('forget');click('closeSources');
    const items=$('checklist').children;
    if(items.length!==2)errors.push('missing objectives');
    items[0].click();
    if(items[1].getAttribute('aria-pressed')!=='false')errors.push('reward incorrectly marked');
    items[0].click();
    click('review');
    if(!$('pending').textContent.includes('Crowbell'))errors.push('review');
    $('pending').querySelector('button').click();
    if(!$('routeHint').textContent.includes('Preview'))errors.push('detour');
    click('locate');
   }
   click('hideMap');
  }
  click('follow');
  if($('zone').textContent!=='Freythorn'||!$('count').textContent.includes('0/6'))errors.push('tracking');
  click('mark');if(!$('count').textContent.includes('1/6'))errors.push('mark');
  click('profile');if(!$('count').textContent.includes('0/6'))errors.push('profile');
  for(let j=0;j<4;j++)click('profile');
  click('mark');
 }
 click('openMap');click('heroOpen');
 if(!$('hero').textContent.includes('Bosses to verify'))errors.push('character');
 click('heroClose');click('atlasBonus');
 if($('entries').children.length!==35)errors.push('ledger');
 $('entries').children[6].lastElementChild.click();
 if($('ledger').open||!$('place').textContent.includes('Passage'))errors.push('navigate');
 if($('locate').textContent!=='End route'||!$('routeHint').textContent.includes('Barya'))errors.push('missing objective');
 click('fold');
 click('toDashboard');
 if($('map').open)errors.push('dashboard switch');
 click('vaal');click('openMap');
 if(!$('map').open||!document.body.classList.contains('vaal')||!$('routeHint').textContent.includes('Barya'))errors.push('dashboard lost active route');
 const bar=$('widgetBar').getBoundingClientRect();
 if(!bar.width||$('mapHome').getBoundingClientRect().right>=bar.left||bar.right>=$('mapActions').getBoundingClientRect().left)errors.push('dashboard header overlap');
 click('focusMap');
 if(!document.querySelector('.mapMist'))errors.push('fog');
 click('focusMap');
 click('locate');click('heroOpen');click('heroBoss');
 if(!$('ledger').open||$('entries').children.length!==routes.flatMap(objectives).filter(o=>o.kind==='Boss').length)errors.push('boss list');
 for(let a=1;a<=6;a++){
   $('actFilters').children[a].click();
   const count=routes.filter(r=>r.act===a).flatMap(objectives).filter(o=>o.kind==='Boss').length;
   if($('entries').children.length!==count)errors.push('boss count '+a);
   if($('ledger').scrollHeight>$('ledger').clientHeight+1||$('ledger').scrollWidth>$('ledger').clientWidth+1)errors.push('ledger bounds '+a)
 }
 $('actFilters').children[2].click();
 $('statusFilters').children[1].click();
 $('entries').children[0].lastElementChild.click();
 if(!$('checklist').querySelector('.goalCheck'))errors.push('boss highlight');
 $('checklist').querySelector('.goalCheck')?.click();
 if($('locate').textContent!=='Follow'||$('place').textContent!=='Freythorn')errors.push('resume tracking');
 click('atlasBonus');click('switchLedger');$('actFilters').children[2].click();$('statusFilters').children[3].click();
 if(!$('entries').textContent.includes('Rathbreaker'))errors.push('confirmed boss filter');
 click('ledgerClose');
 const fit=id=>{const el=$(id);if(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)errors.push(id+' overflow')};
 click('locate');click('planOpen');fit('journey');
 click('previewFight');fit('fight');
 if($('fight').hidden||!$('fightDone').hidden)errors.push('preview');
 click('fightNext');click('fightExit');click('atlasBonus');click('sumOpen');fit('sumPanel');
 if($('sumStats').children.length!==10)errors.push('bonus totals');
 $('sumStats').firstElementChild.click();
 if($('entries').children.length!==3)errors.push('spirit sources');
 click('ledgerClose');
 const stamp=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19).replaceAll('-','/').replace('T',' ')};
 const tick=()=>new Promise(r=>setTimeout(r,1150));
 const key='Freythorn|King in the Mists';
 Object.assign(testLog,{encounters:{[key]:'2000/01/01 10:10:10'},notifications:[],deaths:2,displayName:'Fixture'});
 window.fetch=async()=>({ok:true,json:async()=>testLog});
 await tick();if(!$('fight').hidden)errors.push('stale encounter');
 testLog.levelUps=[{at:'2026/12/12 10:00:00',level:10,deaths:0},{at:'2026/12/12 10:15:00',level:11,zone:'Freythorn',deaths:1}];
 testLog.actEntries={1:{at:'2026/12/12 10:00:00',zone:'Freythorn'}};
 click('heroOpen');click('heroPace');await tick();fit('pace');fit('paceColumns');
 if($('pace').hidden||!$('paceRate').textContent.includes('4.00')||!$('paceReadout').textContent.includes('15:00'))errors.push('level pace');
 click('paceTheme');fit('pace');click('paceTheme');
 testLog.encounters[key]=stamp();await tick();
 if($('fight').hidden||$('fightDone').hidden||!$('fightName').textContent.includes('Mists'))errors.push('new encounter');
 testLog.deaths++;testLog.encounters[key]=stamp();await tick();
 if(!$('fightClock').textContent.includes('1 death logged'))errors.push('death counter '+$('fightClock').textContent);
 testLog.notifications.push({kill:'King in the Mists',zone:'Freythorn',at:stamp(),label:'Defeated King in the Mists'});await tick();
 if(!$('fight').hidden||!$('count').textContent.includes('0/6'))errors.push('defeat is separate from bonus');
 if($('pace').hidden)errors.push('return to stats');click('paceClose');click('heroClose');
 testLog.zone='Mawdun Mine';testLog.encounters['Mawdun Quarry|Rudja']=stamp();await tick();
 if($('fight').hidden||$('fightName').textContent!=='Rudja')errors.push('mine');
 testLog.zone='Ardura Caravan';await tick();
 if(!$('fight').hidden)errors.push('zone exit');
 let sample={text:EdgeBuild.starter,version:'demo',checked:[]};
 const origFetch=window.fetch;
 window.fetch=async(url,opts)=>{
  if(!url.startsWith('/build/'))return origFetch(url,opts);
  if(opts?.body){
   const update=JSON.parse(opts.body);
   if(update.text)sample={...sample,text:update.text,checked:[]};
   else sample.checked=update.done?[update.id]:[]
  }
  return {ok:true,json:async()=>structuredClone(sample)}
 };
 const settle=()=>new Promise(resolve=>setTimeout(resolve,100));
 click('mapBuild');await settle();fit('buildView');fit('buildGrid');
 if(!$('buildTasks').children.length)errors.push('starter checklist');
 $('buildTasks').firstElementChild.click();await settle();
 if(!$('buildTasks').querySelector('[aria-pressed=true]'))errors.push('build check');
 $('buildSteps').lastElementChild.click();
 if(!$('buildCurrent').textContent.includes('60'))errors.push('preview build');
 click('buildFollow');click('buildEdit');fit('buildEditor');
 $('buildText').value='Bad data';click('buildSave');
 if(!$('buildEditor').open)errors.push('invalid guide accepted');
 $('buildText').value='Test guide\n5 | Gem | Example\n21 | Gear | Upgrade';click('buildSave');await settle();
 if($('buildEditor').open||$('buildName').textContent!=='Test guide'||!$('buildUpcoming').textContent.includes('Upgrade'))errors.push('guide update');
 click('buildTheme');fit('buildView');click('buildClose');
 try{
  const source=document.createElement('canvas');source.width=2320;source.height=950;
  const g=source.getContext('2d');
  for(let y=0;y<950;y+=30)for(let x=0;x<2320;x+=30){
   g.fillStyle='hsl(30 50% '+(10+Math.floor(25*(1+Math.sin(x*y+13*x+y))))+'%)';g.fillRect(x,y,30,30)
  }
  const frame=source.cloneNode(),f=frame.getContext('2d');
  f.drawImage(source,-99,0);f.fillStyle='#10acff';f.fillRect(1049,463,25,25);
  const base={source,pins:[[900,260]]};
  if(matchFixture({2:base},frame,null)?.act!==2||matchFixture({2:base,3:base},frame,null)||matchFixture({2:base},frame,1))errors.push('ambiguous map alignment');
  if(scanFixture(base,frame,2).length)errors.push('empty waypoint');
  f.fillStyle='#787878';f.fillRect(1116,390,28,36);
  if(scanFixture(base,frame,2).length)errors.push('uncrossed icon');
  f.strokeStyle='#171717';f.lineWidth=5;f.beginPath();
  for(const d of [-1,1]){f.moveTo(1118,410-12*d);f.lineTo(1142,410+12*d)}
  f.stroke();
  for(let a=1;a<=6;a++){
    const list=routes.filter(r=>r.act===a&&!r.side),i=list.findIndex(r=>bosses[r.name]?.length===1);
    const pins=list.map((_,j)=>j===i?[900,260]:[150,150]);
    if(scanFixture({source,pins},frame,a).join()!=='skull:'+list[i].name)errors.push('skull act '+a);
  }
  if(scanFixture({source,pins:[[900,260],[970,260]]},frame,2).length)errors.push('ambiguous skull');
  if(scanFixture({source:frame,pins:[[847,260]]},source,2).length)errors.push('saved skull reused');
 }catch(e){errors.push('skull fixture '+e.message)}
 const pic=document.createElement('canvas');pic.width=928;pic.height=380;
 const g=pic.getContext('2d');g.fillStyle='#625031';g.fillRect(0,0,pic.width,pic.height);
 for(let a=1;a<=6;a++){
  window.installTestArt(a,pic);$('mapTabs').children[a-1].click();
  click('artOriginal');
  if(!$('map').classList.contains('sideTools')||getComputedStyle($('network').querySelector('.trails')).display!=='none'||$('network').querySelector('.mapMist'))errors.push('original layer '+a);
  const p=$('network').querySelector('canvas').getContext('2d').getImageData(1000,300,1,1).data;
  if(p[0]!==98||p[1]!==80||p[2]!==49)errors.push('terrain color');
  for(const id of ['mapHome','mapActions','artLayers','mapTabs','mapLeft','legend'])fit(id);
  click('artRoute');$('network').querySelectorAll('button')[3].click();
  if(!$('map').classList.contains('inspect')||!$('network').querySelector('.stream'))errors.push('interactive route '+a);
  click('fold');click('artGuide');
  if(!$('map').classList.contains('overview')||!$('detail').clientWidth||!$('overviewRail').clientWidth||!$('quickSync').clientWidth)errors.push('overview panels');
  click('overviewToggle');
  if($('overviewRail').clientWidth)errors.push('expand map');
  click('overviewToggle');
  if(getComputedStyle($('network').querySelector('.medal')).display==='none')errors.push('guide icons');
 }
 document.body.innerHTML='<pre>'+JSON.stringify({total,errors:[...new Set(errors.map(e=>JSON.stringify(e)))]})+'</pre>';
}
const chart=fs.readFileSync('campaign.js','utf8').replace('skin(linkedTheme());poll();','window.testStartView=startView;window.matchFixture=alignedAct;window.scanFixture=scanSkulls;window.installTestArt=(a,image)=>artwork[a]={canvas:mountTerrain(image)};skin(linkedTheme());poll();');
fs.writeFileSync(file,html.replace('<script src="campaign.js"></script>',()=>'<script>'+chart+'</script>').replace('</body>',`<script>setTimeout(${exercise.toString()},200)</script></body>`));
try{
for(const size of ['2560,720','1707,480']){
const r=require('child_process').spawnSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-gpu','--disable-background-networking','--user-data-dir='+require('os').tmpdir()+'/edge-check-'+Date.now(),'--window-size='+size,'--virtual-time-budget=30000','--dump-dom',require('url').pathToFileURL(path.resolve(file)).href],{encoding:'utf8',windowsHide:true,timeout:45000});
const result=JSON.parse(r.stdout.match(/<pre>(.*?)<\/pre>/)[1]);
console.log(size,result.total,result.errors.slice(0,8));
assert.equal(result.total,require('./route.js').routes.length*2);
if(result.errors.length)process.exitCode=1;
}
}finally{fs.unlinkSync(file)}

