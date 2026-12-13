const parse=require('./server.cjs'),{routes,lookup}=require('./route.js'),assert=require('node:assert/strict');
const state={};
function line(msg){parse(state,'2026/12/12 10:10:00 12 abc [INFO Client 123] '+msg)}
line('Generating level 11 area "G1_12" with seed 10');
line('[SCENE] Set Source [(null)]');
line('[SCENE] Set Source [Freythorn]');
line('[SCENE] Set Source [Act 1]');
line(': Player (Duelist) is now level 11');
assert.equal(state.zone,'Freythorn');assert.equal(state.level,11);
assert.match(routes[lookup(state.zone)].bonus,/Spirit/);
line('Generating level 15 area "G1_town" with seed 1');
line('[SCENE] Set Source [Clearfell Encampment]');
assert.equal(state.previous,'Freythorn');assert.equal(state.town,true);
assert.equal(lookup('The Hunting Grounds'),lookup('Hunting Grounds'));
assert.equal(lookup('unknown'),-1);
for(const [i,r] of routes.entries())for(const a of r.aliases)assert.equal(lookup(a),i);
console.log(routes.length,'routes',routes.filter(r=>r.bonus).length,'reward stops');
const fs=require('fs');
const {nextStep}=require('./route.js');
const {reader}=require('./server.cjs');
const f=require('path').join(require('os').tmpdir(),'edge-'+process.pid+'.log');
const read=reader(f);
const prefix='2026/12/12 10:10:00 12 abc [INFO Client 123] ';
try{
 assert.deepEqual(read(),{ok:false});
 fs.writeFileSync(f,prefix+'Generating level 11 area "G1_12" with seed 10\n'+prefix+'[SCENE] Set Source [(unknown)]\n'+prefix+'[SCENE] Set Source [Frey');
 assert.equal(read().loading,true);
 fs.appendFileSync(f,'thorn]\r\n');
 assert.equal(read().zone,'Freythorn');
 fs.writeFileSync(f,prefix+'Generating level 1 area "G1_1"\n'+prefix+'[SCENE] Set Source [The Riverbank]\n');
 assert.equal(read().zone,'The Riverbank');
}finally{if(fs.existsSync(f))fs.unlinkSync(f)}
const town={town:true,field:'Freythorn'};
assert.equal(nextStep(lookup('Clearfell Encampment'),new Set(),town,true).target.name,'Freythorn');
assert.equal(nextStep(lookup('Grelwood'),new Set(),town,false).target.name,'Red Vale');
assert.equal(nextStep(lookup('Freythorn'),new Set(),{},true).target.name,'Ogham Farmlands');
assert.equal(nextStep(lookup('Ziggurat Refuge'),new Set(),{},true).target,undefined);
const real=process.env.POE2_TEST_LOG||'';
if(fs.existsSync(real)){
 const old={},unknown=new Set();let count=0,matched=0;
 for(const msg of fs.readFileSync(real,'utf8').split(/\r?\n/)){
  const pending=old.loading;
  parse(old,msg);
  if(pending&&!old.loading){
   count++;
   if(lookup(old.zone)>=0)matched++;else unknown.add(old.zone)
  }
 }
 console.log({count,matched,unknown:[...unknown],lastZone:old.zone});
}
const {objectives,pathTo,bosses}=require('./route.js');
assert.deepEqual(pathTo([[7,10],[10,11],[10,12],[12,13]],11,12),[11,10,12]);
assert.deepEqual(pathTo([[0,1]],0,2),[]);
assert.equal(nextStep(lookup('Hunting Grounds'),new Set(),{visited:[lookup('Freythorn')]},true).target.name,'Ogham Farmlands');
assert.equal(nextStep(lookup('Hunting Grounds'),new Set(),{},true).target.name,'Freythorn');
assert.equal(nextStep(lookup('Cemetery of the Eternals'),new Set(),{visited:[8,9]},true).target.name,'Hunting Grounds');
assert.equal(objectives(routes[lookup('Ogham Manor')]).length,3);
for(const key of Object.keys(bosses))assert.notEqual(lookup(key),-1,key);
const {questEvidence,logEvidence}=require('./route.js');
assert.deepEqual(questEvidence({character:{name:'Example',passives:{quest_stats:['+10% to Cold Resistance','+30 Spirit','+10% to Lightning Resistance','+20 to maximum Life']}}}).confirmed,['Clearfell','Ogham Manor']);
assert.throws(()=>questEvidence({name:'Sample',items:[]}));
const event={zone:'Tomb of the Consort'};
logEvidence(event,'Draven, the Eternal Praetor: line','a');
assert.equal(event.encounters,undefined);
logEvidence(event,"Asinia, the Praetor's Consort: line",'b');
assert.equal(event.encounters['Tomb of the Consort|Asinia'],'b');
logEvidence(event,': You have received 2 Weapon Set Passive Skill Points.','c');
assert.equal(event.notifications.length,1);
logEvidence(event,': User: You have received 2 Weapon Set Passive Skill Points.','d');
assert.equal(event.notifications.length,1);
if(fs.existsSync(real)){
 const result=reader(real)();
 assert.ok(result.ok);
 assert.ok(!('identity' in result));
 console.log('History',Object.values(result.history||{}).map(h=>[h.level,Object.keys(h.encounters).length,h.notifications.length]));
}
const {recognize,labels}=require('./sync.cjs');
const hits=s=>labels.flatMap((l,i)=>s.includes(l.name)?[i]:[]);
assert.equal(recognize(hits('clearfellencampment freythorn')),null);
assert.equal(recognize(hits('clearfellencampment freythorn jungle ruins azakbog')),null);
assert.equal(recognize(hits('clearfellencampment freythorn huntinggrounds')).act,1);
assert.equal(recognize([]),null);
const {inferredProgress}=require('./route.js');
for(let act=1;act<=6;act++){
 const {bosses}=require('./route.js');
 const zone=routes.find(r=>r.act===act&&!r.side&&bosses[r.name]?.length===1);
 const signals=['skull:'+zone.name];
 assert.equal(inferredProgress({},signals).size,0);
 const inferred=inferredProgress({visited:[routes.indexOf(zone)]},signals);
 assert.deepEqual([...inferred.keys()],[zone.name+'|'+bosses[zone.name][0]]);
}
assert.equal(inferredProgress({visited:[lookup('Ogham Manor')]},['skull:Ogham Manor']).size,0);
const actual={visited:[0,2,4,5,6,7,8,9,10,11,12,13],encounters:{'Freythorn|King in the Mists':'a','Riverbank|Bloated Miller':'a'},notifications:[]};
assert.equal(inferredProgress(actual).has('Freythorn|King in the Mists'),false);
const skulls=['Freythorn','Hunting Grounds'];
assert.equal(inferredProgress(actual,skulls).has('Freythorn|King in the Mists'),true);
assert.equal(inferredProgress(actual,skulls).has('Freythorn'),false);
const pointNotice={label:'2 Weapon Set Passive Skill Points',zone:'Clearfell Encampment',at:'time1'};
actual.notifications=[pointNotice,pointNotice];
assert.equal(inferredProgress(actual,skulls).has('Ogham Farmlands'),false);
actual.notifications.push({...pointNotice,at:'time2'});
assert.equal(inferredProgress(actual,skulls).has('Ogham Farmlands'),true);
assert.equal(inferredProgress(actual,[]).has('Ogham Farmlands'),false);
assert.equal(inferredProgress({},skulls).size,0);

const {gates,awardZones}=require('./route.js');
const {worldMatch,markers}=require('./sync.cjs');
for(const [zone,later,name=bosses[zone][0]] of gates){
 assert.ok(lookup(later)>=0&&bosses[zone].includes(name),zone);
 const key=zone+'|'+name;
 const evidence={encounters:{[key]:'2026/12/13 12:00:00'},arrivals:{}};
 assert.ok(!inferredProgress(evidence).has(key));
 evidence.arrivals[later]='2026/12/13 11:59:59';
 assert.ok(!inferredProgress(evidence).has(key));
 evidence.arrivals[later]='2026/12/13 12:01:00';
 assert.ok(inferredProgress(evidence).has(key),zone);
}
for(let a=1;a<=6;a++){
 const pair=awardZones[a-1];
 for(const zone of pair){
  const r=routes[lookup(zone)];
  assert.equal(r.act,a);assert.match(r.bonus,/2 weapon set points/);
  const sample={zone};
  logEvidence(sample,': You have received 2 Weapon Set Passive Skill Points.','now');
  assert.deepEqual([...inferredProgress(sample).keys()],[zone]);
 }
 const index=markers.findIndex(m=>m.act===a);
 const {key}=markers[index];
 assert.deepEqual(worldMatch(a+':'+index).cleared,[key]);
 assert.deepEqual(worldMatch((a%6+1)+':'+index).cleared,[]);
 const visited=[lookup(key.split('|')[0])];
 assert.ok(inferredProgress({visited},[key]).has(key));
 assert.ok(!inferredProgress({},[key]).has(key));
}
for(const [zone,label] of [['Spires of Deshar','10% to Lightning Resistance'],['Isle of Kin','10% to Lightning Resistance'],['Azak Bog','30 Spirit'],['Cisterns','5% increased Maximum Life'],['Blighted Crypt','40 Spirit']]){
 const sample={zone};logEvidence(sample,': You have gained '+label+'.','now');
 assert.deepEqual([...inferredProgress(sample).keys()],[zone]);
}
console.log('Verified',gates.length,'progression rules and',awardZones.flat().length,'point rewards across six acts');

const bonusIndex=markers.findIndex(m=>m.key==='reward:Clearfell');
assert.ok(bonusIndex>=0);
const rewardIcons=worldMatch('1:'+bonusIndex).cleared;
assert.ok(inferredProgress({visited:[lookup('Clearfell')]},rewardIcons).has('Clearfell'));
assert.ok(!inferredProgress({},rewardIcons).has('Clearfell'));
const heroState={};
for(const msg of ['Generating level 5 area "G1_5"',': Tester (Ranger) is now level 6',': Other has been slain.',': Tester has been slain.'])parse(heroState,prefix+msg);
assert.equal(heroState.deaths,1);
assert.equal(heroState.displayName,'Tester');


const {permanentStats,suggestedRewards}=require('./route.js');
const statsFor=(names,act)=>Object.fromEntries(permanentStats(k=>names.includes(k),act).map(s=>[s.label,s.value]));
assert.equal(statsFor(['Freythorn','Azak Bog','Blighted Crypt']).Spirit,100);
assert.equal(statsFor(['Freythorn','Azak Bog','Blighted Crypt'],1).Spirit,30);
assert.equal(statsFor(['Spires of Deshar','Isle of Kin'])['Lightning resistance'],20);
assert.equal(statsFor(['Ogham Manor','Cisterns'])['Maximum life'],20);
assert.equal(statsFor(['Ogham Manor','Cisterns'])['Increased life'],5);
assert.equal(statsFor(['Trial of Chaos'])['Ascendancy trials'],1);
assert.equal(statsFor(['Keth','Deshar'])['Weapon set points'],4);
const checks=suggestedRewards(lookup('Keth'),new Set(['Freythorn']),{visited:[lookup('Clearfell')]});
assert.equal(checks[0].r.name,'Keth');assert.equal(checks[1].r.name,'Clearfell');
assert.ok(!checks.some(x=>x.r.name==='Freythorn'||x.r.act>2));
assert.deepEqual(suggestedRewards(-1,new Set(),{}),[]);
console.log('Bonus totals and route priority passed');


const {levelingPace}=require('./route.js');
const run={};
function sessionLine(minute,msg,pid=321){parse(run,'2026/12/13 10:'+minute+':00 10 abc [INFO Client '+pid+'] '+msg)}
sessionLine('01','Generating level 4 area "G1_2"');
sessionLine('01','[SCENE] Set Source [Clearfell]');
sessionLine('02',': Test (Ranger) is now level 4');
sessionLine('04',': Test has been slain.');
sessionLine('12',': Test (Ranger) is now level 5');
sessionLine('12',': Test (Ranger) is now level 5');
sessionLine('15','Generating level 15 area "G2_1"');
sessionLine('15','[SCENE] Set Source [Vastiri Outskirts]');
sessionLine('16','Generating level 4 area "G1_2"');
sessionLine('16','[SCENE] Set Source [Clearfell]');
assert.equal(run.actEntries[1].at,'2026/12/13 10:01:00');
assert.equal(run.actEntries[2].at,'2026/12/13 10:15:00');
const summary=levelingPace(run.levelUps);
assert.equal(summary.rate,6);assert.equal(summary.rows.length,1);assert.equal(summary.rows[0].deaths,1);
sessionLine('17',': Test (Ranger) is now level 7');
assert.equal(levelingPace(run.levelUps).rows.length,1);
sessionLine('18',': Second (Ranger) is now level 12');
assert.equal(run.levelUps.length,1);assert.equal(levelingPace(run.levelUps).rate,null);
assert.deepEqual(run.actEntries,{});
sessionLine('19','Generating level 15 area "G2_1"',654);
assert.equal(run.levelUps.length,0);
console.log('Level timings, act revisits and session boundaries passed');

const build=require('./build.js');
assert.equal(build.parse(build.starter).items.length,17);
assert.throws(()=>build.parse('Test\n101 | Gem | Not a level'));
assert.throws(()=>build.parse('Test\n1 | Gem | One\n1 | Gem | One'));
assert.throws(()=>build.parse('Test\n1 | Unknown | One'));
const buildRoot=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'exile-build-'));
try{
 const store=require('./build.cjs')(buildRoot);
 function request(owner,data,expected=200,profile=1){
  const req=new (require('node:events').EventEmitter)();
  req.url='/build/'+profile+'/'+owner;req.method=data?'POST':'GET';
  req.headers={origin:'http://localhost','content-type':'application/json'};
  let result,status;
  store(req,{writeHead(code){status=code},end(body){if(body)result=JSON.parse(body)}},'localhost');
  if(data){req.emit('data',Buffer.from(JSON.stringify(data)));req.emit('end')}
  assert.equal(status,expected);return result
 }
 const id='a'.repeat(64),base=request(id);
 const text='Custom\n5 | Gem | One\n1 | Gear | Two';
 const saved=request(id,{version:base.version,text});
 assert.equal(request('guest').text,text);
 assert.equal(request('guest',null,200,2).text,base.text);
 request(id,{version:base.version,text},409);
 const first=build.parse(text).items[0].id;
 request(id,{version:saved.version,id:first,done:true});
 assert.deepEqual(request(id).checked,[first]);
 assert.deepEqual(request('guest').checked,[]);
 assert.deepEqual(request(id,{version:saved.version,text:'Custom\n5 | Gem | One'}).checked,[]);
 request('../',null,404);
}finally{
 fs.rmSync(require('node:path').join(buildRoot,'1.json'),{force:true});
 fs.rmdirSync(buildRoot)
}
console.log('Guide validation, character isolation and edit conflicts passed');
