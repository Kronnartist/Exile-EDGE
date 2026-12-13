const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
function gameLog(){
 if(process.env.POE2_LOG)return process.env.POE2_LOG;
 const bases=[process.env['ProgramFiles(x86)'],process.env.ProgramFiles].filter(Boolean);
 const folders=bases.flatMap(b=>[path.join(b,'Steam'),path.join(b,'Grinding Gear Games')]);
 for(const drive of 'CDEFGHIJKLMNOPQRSTUVWXYZ')folders.push(drive+':/SteamLibrary');
 const candidates=folders.map(f=>path.join(f,...(/Games$/.test(f)?[]:['steamapps','common']),'Path of Exile 2','logs','Client.txt'));
 return candidates.find(f=>fs.existsSync(f))||candidates[0]
}
const file=gameLog();
const maxRead=4194304;
const keyOf=name=>require('node:crypto').createHash('sha256').update(name).digest('hex');
function archive(s){
 if(!s.identity)return;
 s.history??={};
 s.history[keyOf(s.identity)]={level:s.level,className:s.className,levelAt:s.levelAt,
  visited:s.visited||[],arrivals:s.arrivals||{},encounters:s.encounters||{},notifications:s.notifications||[]};
}
function parse(state,line){
 const m=line.match(/^(\d{4}\/\d\d\/\d\d \d\d:\d\d:\d\d) .*?\[(?:INFO|DEBUG) Client (\d+)\] (.*)$/);
 if(!m)return;
 const [,at,pid,msg]=m;
 const area=msg.match(/^Generating level (\d+) area "([^"]+)"/);
 if(area){
   if(state.pid!==pid || area[2]==='G1_1'){
     archive(state);
     for(const k of ['level','levelAt','className','previous','field','visited','arrivals','priorField','encounters','notifications','identity'])delete state[k];
   }
   if(state.pid!==pid||area[2]==='G1_1'){
     state.sessionStart=at;state.deaths=0;delete state.displayName;
     state.levelUps=[];state.actEntries={};
   }
   state.pid=pid;state.loading=true;state.areaLevel=+area[1];
   state.town=/town/i.test(area[2]);
   state.side=area[2].startsWith('Conquerors_');
   return;
 }
 const scene=msg.match(/^\[SCENE\] Set Source \[([^\]]+)\]$/);
 if(scene&&state.loading&&pid===state.pid&&!/^(?:\(.*\)|Act \d+|Atlas)$/i.test(scene[1])){
   state.zone=scene[1];state.at=at;state.loading=false;
   const {routes,lookup}=require('./route.js'),place=routes[lookup(state.zone)];
   if(place){
     state.arrivals??={};state.arrivals[place.name]=at;
     if(!place.side){
       state.actEntries??={};
       const highest=Math.max(0,...Object.keys(state.actEntries).map(Number));
       if(place.act>highest)state.actEntries[place.act]={at,zone:place.name,deaths:state.deaths||0};
     }
   }
   if(!state.town)state.previous=state.zone;
   if(!state.side&&!state.town){
     if(state.field!==state.zone)state.priorField=state.field;
     state.field=state.zone;
     const index=require('./route.js').lookup(state.zone);
     if(index>=0){
       state.visited??=[];
       if(!state.visited.includes(index))state.visited.push(index);
     }
   }
 }
 if(pid===state.pid)require('./route.js').logEvidence(state,msg,at);
 const level=msg.match(/^: [^:]+ \(([\p{L} ']+)\) is now level (\d+)\.?$/u);
 if(level&&(!state.pid||state.pid===pid)){
   const identity=msg.slice(2,msg.lastIndexOf(' (')).trim().toLowerCase();
   if(state.identity&&state.identity!==identity){
     archive(state);
     delete state.encounters;delete state.notifications;delete state.visited;delete state.priorField;delete state.arrivals;
   }
   if(state.identity!==identity){
     const prior=state.history?.[keyOf(identity)];
     if(prior&&prior.level<=+level[2]){
       state.visited=[...new Set([...prior.visited,...state.visited||[]])];
       state.encounters={...prior.encounters,...state.encounters};
       state.arrivals={...prior.arrivals,...state.arrivals};
       state.notifications=[...prior.notifications,...state.notifications||[]].slice(-60);
     }
   }
   if(state.identity&&state.identity!==identity){
     state.sessionStart=at;state.deaths=0;state.levelUps=[];state.actEntries={}
   }
   state.levelUps??=[];
   if(state.levelUps.at(-1)?.level!==+level[2]){
     state.levelUps.push({level:+level[2],at,zone:state.loading?null:state.zone,deaths:state.deaths||0});
     if(state.levelUps.length>100)state.levelUps.shift()
   }
   state.displayName=msg.slice(2,msg.lastIndexOf(' (')).trim();
   state.identity=identity;
   state.level=+level[2];state.className=level[1];state.levelAt=at;
 }
 const death=msg.match(/^: (.+?) has been slain[.!]?$/);
 if(state.pid===pid&&state.identity&&death?.[1].toLowerCase()===state.identity)state.deaths=(state.deaths||0)+1;
}
function reader(filename){
 let state={},offset=0,tail=Buffer.alloc(0),identity,mtime;
 return function read(){
  try{
   const stat=fs.statSync(filename),key=stat.ino+':'+stat.birthtimeMs;
   if(stat.size<offset||identity!==key||(stat.size===offset&&mtime!==stat.mtimeMs)){
     identity=key;offset=Math.max(0,stat.size-maxRead);tail=Buffer.alloc(0);state={};
   }
   mtime=stat.mtimeMs;
   if(stat.size>offset){
     const fd=fs.openSync(filename,'r');
     try{
       const buf=Buffer.alloc(Math.min(maxRead,stat.size-offset));
       const size=fs.readSync(fd,buf,0,buf.length,offset);
       const data=Buffer.concat([tail,buf.subarray(0,size)]);
       const end=data.lastIndexOf(10)+1;
       tail=Buffer.from(data.subarray(Math.max(end,data.length-16384)));
       for(const line of data.toString('utf8',0,end).split(/\r?\n/))parse(state,line);
       offset+=size;
     }finally{fs.closeSync(fd)}
   }
   const {pid,identity:character,...visible}=state;
   if(character){
     visible.characterKey=keyOf(character);
   }
   return {...visible,ok:true};
  }catch{identity=null;return {ok:false}}
 };
}
module.exports=parse;
module.exports.reader=reader;
if(require.main===module){
 const read=reader(file);
 let state=read();
 const sync=require('./sync.cjs').create(!process.argv.includes('--paused'),()=>state.characterKey||null);
 setInterval(()=>{state=read()},1000);
 const builds=require('./build.cjs')(path.join(__dirname,'Builds'));
 const assets={'/build.js':'build.js','/map':'campaign.html','/':'campaign.html','/widget':'campaign.html','/exile.js':'exile.js','/route.js':'route.js','/campaign.js':'campaign.js','/campaign.css':'campaign.css','/demo':'index.html'};
 http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.url.startsWith('/art/')||req.url.startsWith('/build/')){
   const host='127.0.0.1:8792';
   res.setHeader('Cross-Origin-Resource-Policy','same-origin');
   res.setHeader('X-Content-Type-Options','nosniff');
   if(req.headers.host!==host||req.headers['sec-fetch-site']!=='same-origin'){
    res.writeHead(403);return res.end()
   }
   if(req.url.startsWith('/build/'))return builds(req,res,host);
   return require('./art.cjs')(req,res,host)
  }
  if(req.url.startsWith('/sync/')){
    const host='127.0.0.1:8792';
    if(req.headers.host!==host||req.headers['sec-fetch-site']!=='same-origin'){res.writeHead(403);return res.end()}
    if(/^\/sync\/frame(?:\?v=\d+)?$/.test(req.url)&&req.method==='GET'&&sync.image()){
      if(req.url.includes('?')&&req.url.split('=')[1]!==String(sync.info().latest.at)){res.writeHead(409);return res.end()}
      res.setHeader('Cross-Origin-Resource-Policy','same-origin');
      res.setHeader('Content-Type','image/jpeg');return res.end(sync.image())
    }
    if(req.method==='POST'&&req.headers.origin==='http://'+host&&req.url==='/sync/capture'){
      res.writeHead(sync.capture()?202:409);return res.end()
    }
    if(req.method==='POST'&&req.headers.origin==='http://'+host&&['/sync/on','/sync/off'].includes(req.url)){
      sync.set(req.url==='/sync/on');res.writeHead(204);return res.end()
    }
    res.writeHead(404);return res.end()
  }
  if(req.method!=='GET'||req.headers.host!=='127.0.0.1:8792'){res.writeHead(403);return res.end()}
  if(req.url==='/status'){
   if(req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403);return res.end()}
   if(req.headers['sec-fetch-site']==='same-origin')sync.touch();
   const displayName=req.headers['sec-fetch-site']==='same-origin'?state.displayName:undefined;
   res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({...state,displayName,sync:sync.info()}))
  }
  if(!Object.hasOwn(assets,req.url)){res.writeHead(404);return res.end()}
  const asset=assets[req.url];
  res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css'})[asset.split('.').pop()]+'; charset=utf-8');
  res.end(fs.readFileSync(path.join(__dirname,asset)))
 }).listen(8792,'127.0.0.1',()=>console.log('Exile EDGE http://127.0.0.1:8792/'));
}

