const {routes,bosses}=require('./route.js');
const markers=routes.flatMap(r=>(bosses[r.name]||[]).map(name=>({
 act:r.act,key:r.name+'|'+name,label:name.toLowerCase().replace(/^the /,'').replace(/[^a-z0-9]/g,'')
})));
// OCR requires an explicit completion suffix. Ignore reward labels shared by multiple stops.
for(const r of routes.filter(r=>r.bonus)){
 const label=r.bonus.split(' · ')[0].toLowerCase().replace(/[^a-z0-9]/g,'');
 if(label.length>=6)markers.push({act:r.act,key:'reward:'+r.name,label})
}
function worldMatch(ids){
 const [number,indices='']=ids.split(':');
 const act=/^[1-6]$/.test(number)?Number(number):null;
 const cleared=indices.split(',').filter(n=>/^\d+$/.test(n)).map(n=>markers[n])
   .filter(m=>m&&m.act===act&&markers.filter(x=>x.act===act&&x.label===m.label).length===1).map(m=>m.key);
 return {act,zones:[],world:true,cleared:[...new Set(cleared)]};
}
const {spawn}=require('node:child_process');
const path=require('node:path');
const labels=routes.flatMap((r,id)=>r.side?[]:r.aliases.map(alias=>({id,name:alias.toLowerCase().replace(/^the /,'').replace(/[^a-z0-9]/g,'')})));
function recognize(hits){
 const valid=hits.map(n=>labels[n]).filter(Boolean);
 // Avoid treating "Clearfell Encampment" alone as two locations.
 const ids=[...new Set(valid.filter(l=>!valid.some(other=>other.name!==l.name&&other.name.includes(l.name))).map(l=>l.id))];
 for(let act=1;act<=6;act++){
   const zones=ids.filter(i=>routes[i].act===act);
   if(zones.length>=3&&zones.length>ids.length/2)return {act,zones};
 }
 return null;
}
function create(active=true,owner=()=>null){
 let worker,status=active?'waiting':'paused',latest,meta,sequence=0,idle,next,watchdog,seen=false,misses=0;
 let pending=false,busy=false,request,expiry;
 const forget=()=>{clearTimeout(expiry);latest=null;meta=null;seen=false;misses=0};
 function launch(){
   if(!active&&!pending)return;
   const child=worker=spawn(path.join(__dirname,'MapCapture.exe'),[],{windowsHide:true,stdio:['pipe','pipe','ignore']});
   child.stdin.on('error',()=>{});
   child.on('error',()=>{status='error'});
   child.on('exit',()=>{if(worker===child){status='error';worker=null;busy=pending=false}});
   child.stdin.write(labels.map(l=>l.name).join(',')+'|'+markers.map(m=>m.label).join(',')+'\n');
   request=()=>{
     if((!active&&!pending)||worker!==child||busy)return;
     busy=true;
     child.stdin.write(pending?'capture\n':'scan\n');
     pending=false;
     watchdog=setTimeout(()=>{child.kill();status='error'},10000);
   }
   require('readline').createInterface({input:child.stdout,crlfDelay:Infinity}).on('line',line=>{
     if(worker!==child)return;
     clearTimeout(watchdog);busy=false;
     const [code,ids,payload]=line.split(' ');
     const manual=code==='manual'||code==='snapshot';
     const world=code==='world'||code==='snapshot';
     const match=world?worldMatch(ids):
       ((manual||code==='frame')&&ids&&recognize(ids.split(',').map(Number)))||(manual&&{act:null,zones:[]});
     if(match&&payload&&payload.length<12000000){
       const frame=Buffer.from(payload,'base64');
       if(manual||!seen||!meta||match.world!==meta.world||match.act!==meta.act||match.zones.join()!==meta.zones.join()||
          match.cleared?.join()!==meta.cleared?.join()||!latest.equals(frame)){
         latest=frame;
         meta={...match,manual,id:++sequence,at:Date.now(),owner:owner()};
         clearTimeout(expiry);expiry=setTimeout(forget,1800000);
       }
       status=manual&&!world?'captured':'matched';seen=true;misses=0;
     }else{
       status=['waiting','error','blank'].includes(code)?code:'watching';
       if(++misses>=2||status==='waiting')seen=false;
     }
     if(meta&&Date.now()-meta.at>1800000)forget();
     if(!active){
       worker=null;child.stdin.end();
     }else if(pending)request();else next=setTimeout(request,match?3200:1650);
   });
   request();
 }
 function stop(keep=false){
   clearTimeout(next);clearTimeout(watchdog);clearTimeout(idle);
   const old=worker;worker=null;busy=pending=false;old?.kill();if(!keep)forget();status='paused';
 }
 function touch(){
   if(!active&&!meta&&!pending&&!worker)return;
   if(!active&&meta&&Date.now()-meta.at>1800000){stop();return}
   // Embedded dashboards may throttle timers to one poll per minute.
   clearTimeout(idle);idle=setTimeout(()=>stop(true),120000);
   if(!active&&!pending)return;
   if(!worker){status='waiting';launch()}
 }
 function set(on){stop();active=on;touch()}
 process.once('exit',stop);
 function capture(){
   if(!active&&busy)return false;
   pending=true;clearTimeout(next);touch();request();return true;
 }
 return {set,touch,capture,info:()=>({active,status,latest:meta,busy:pending||(!active&&busy)}),image:()=>latest};
}
module.exports={create,recognize,labels,markers,worldMatch};
