const $=id=>document.getElementById(id), many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,c,w=1,more='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+more+'/>';
const circle=(x,y,r,c,w=1,fill='none',attrs='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" '+attrs+'/>';
const group=(a,s)=>'<g transform="'+a+'">'+s+'</g>';
let seed=5;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const gold='#dfb66d',ice='#82eeff',red='#ff451e';
function scenery(v){
 seed=436;
 let bg='<defs><radialGradient id="spark"><stop stop-color="white"/><stop offset=".15" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient></defs>';
 if(!v){
 bg+=many(16,i=>circle(1280,369,280+i*65,'#7aacdb2b'))+many(36,i=>group('rotate('+i*10+' 1280 369)',path('M1280 369V-1100','#8acfff16')));
 bg+='<g opacity="0.4">'+many(11,i=>{
 let x=rand()*2500,y=rand()*720;
 return many(7,j=>{const dx=x+rand()*240-120,dy=y+rand()*150-75;const s=path('M'+x+' '+y+'L'+dx+' '+dy,'#7bc8ed42')+circle(dx,dy,2,'#b6f9ff',1,'#8bf6ff');x=dx;y=dy;return s});
 });
 }else{
 bg+=many(2,i=>group(i?'translate(2560 0) scale(-1 1)':'',many(6,j=>group('translate('+(j*166-50)+' 100)',many(5,k=>group('translate(0 '+k*108+')',path('M0 0H162V106H0Z M13 13H149V93H13Z M34 30H128V76H34Z','#ba63292e',3)))))));
 }
 bg+=many(v?620:1600,i=>{const x=rand()*2560,y=rand()*720,r=rand();return r>.964?circle(x,y,rand()*6+2,'none',0,'url(#spark)'):circle(x,y,r*1.35,'none',0,v?'#ff652a84':'#beeeff83')});
 if(!v)bg+='</g>'; bg+=many(4,i=>group('translate('+(i%2?2560:0)+' '+(i>1?720:0)+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')',path('M12 87V12H87 M15 65L65 15H105 M15 15L40 40 15 57Z M21 21L71 21 21 71Z',gold,2)));
 $('sky').innerHTML=bg;
}
function atlas(){
 const ring=(r,c,w=1)=>circle(500,270,r,c,w);
 return '<defs><radialGradient id="blue"><stop stop-color="#07162c"/><stop offset=".82" stop-color="#061225"/><stop offset="1" stop-color="#113964"/></radialGradient></defs>'+
 many(2,i=>group(i?'translate(1000 0) scale(-1 1)':'',path('M8 270H256M70 250L160 270 70 290 120 270Z M110 270 210 220 251 112 117 190 160 270 222 353 252 419','#84c2d68c')+[[70,250],[210,220],[251,112],[117,190],[160,270],[222,353],[252,419]].map(([x,y])=>circle(x,y,6,gold,1,'#081424')+circle(x,y,2,ice,1,ice)).join('')))+
 ring(251,'#b3935b')+ring(232,'#98794a')+ring(216,ice)+
 '<g class="spin">'+many(120,i=>group('rotate('+i*3+' 500 270)',path('M500 21V'+(i%5?27:38),gold,i%5?1:2)))+
 many(12,i=>group('rotate('+i*30+' 500 270)',path('M500 24 624 485 284 146 716 146 376 485Z','#83d8ff30')+path('M500 13 507 32 500 50 493 32Z',gold,1.3,'style="fill:#132e49"')+circle(500,32,3,'none',0,ice)))+'</g>'+
 ring(193,gold)+circle(500,270,167,'#9acbd4',2,'url(#blue)')+ring(156,'#8a723e')+
 circle(500,270,180,'#304d66',7)+circle(500,270,180,ice,7,'none','id="advance" pathLength="100" transform="rotate(-90 500 270)" style="filter:drop-shadow(0 0 6px #0cf)"')+
 many(4,i=>group('rotate('+i*90+' 500 270)',path('M500 7 511 49 500 78 489 49Z',gold,2,'style="fill:#122440"')+path('M500 17 505 47 500 62 495 47Z',ice,1,'style="fill:#92eaff"')))+path('M482 144 500 120 518 144 500 138Z',gold,1.6);
}
function vaal(){
 const steps='M500 17H550V47H594V80H644V114H680V159H719V205H758V335H719V381H680V426H644V460H594V493H550V523H450V493H406V460H356V426H320V381H281V335H242V205H281V159H320V114H356V80H406V47H450V17Z';
 return many(2,i=>group(i?'translate(1000 0) scale(-1 1)':'',many(4,j=>group('translate('+(j*37)+' 0)',path('M10 270 140 135H174L275 35 M10 270 140 405H174L275 505',j===1?red:'#98432b',j===1?4:1)))+many(5,j=>group('translate('+(83+j*27)+' 270) rotate(45)',path('M-9 -9H9V9H-9Z',gold,2,'style="fill:#60120a"')))))+
 many(4,i=>group('translate(500 270) scale('+(1-i*.053)+') translate(-500 -270)',path(steps,i%2?gold:'#8a3c1f',i%2?2:6,'style="fill:#210904"')))+
 path('M500 55 716 270 500 485 284 270Z',red,5,'style="fill:#100402;filter:drop-shadow(0 0 10px red)"')+
 path('M500 55 716 270 500 485 284 270Z','#ffe092',5,'id="advance" pathLength="100"')+
 many(4,i=>group('rotate('+i*90+' 500 270)',many(7,j=>group('translate('+(342+j*42)+' '+(212-Math.min(j,6-j)*42)+')',path(j%2?'M0 0V19L11 8 0 -3 -11 8':'M-8 0 0 12 8 0 M0 12V21',gold,2)))))+
 path('M343 178H657L726 270 657 362H343L274 270Z','#b7743a',2,'style="fill:#150504"')+
 many(2,i=>group('translate(500 '+(i?449:91)+')',path('M0 -51 31 0 0 51 -31 0Z',gold,3,'style="fill:#670803"')+path('M0 -35 18 0 0 35 -18 0Z','#ffbd69',2,'class="pulse" style="fill:#ff3215;filter:drop-shadow(0 0 7px #ff2509)"')+path('M0 -35V35L18 0Z','#ff7650',1,'style="fill:#960400"')));
}
let v=false, leveling=true, paused=false, elapsed=0, start=performance.now(),xp=74,maps=27,loot=12.6,div=8,lv=42,run=258;
const names=['Crimson Shore','Sunken Spire','Ashen Gate'];
const left=document.querySelector('.left'),right=document.querySelector('.right');
const saved=[left.innerHTML,right.innerHTML];
const pad=n=>String(n).padStart(2,'0');
function clock(s,h=false){return (h?pad(Math.floor(s/3600))+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
function chart(){
 const nums=[12,21,19,30,25,32,47,42,50,35,29,39,60,52,43,54,58,67,54,46,52,84,70,74,81,62,68,86,95,83,88,98];
 const pts=nums.map((a,i)=>[i*700/31,124-(leveling?a:Math.floor(a/20)*20)]);
 $('chart').innerHTML=many(4,i=>path('M0 '+(i*40+6)+'H700','#ae9b7655'))+(v?pts.map(([x,y])=>'<rect x="'+x+'" y="'+y+'" width="13" height="'+(132-y)+'" fill="url(#hot)"/>').join(''):'<polygon fill="url(#hot)" opacity=".42" points="0,132 '+pts.join(' ')+' 700,132"/>'+path('M'+pts.join('L'),ice,3)+circle(700,26,5,'white',2,ice))+'<defs><linearGradient id="hot" x2="0" y2="1"><stop stop-color="var(--glow)"/><stop offset="1" stop-color="var(--wash)" stop-opacity=".12"/></linearGradient></defs>';
}
function update(){
 const t=Math.floor(elapsed+(paused?0:(performance.now()-start)/1000));
 $('session').textContent=clock(9258+t,true);
 $('state').textContent=paused?'Paused':leveling?'Level '+lv:'Map time';
 $('time').textContent=leveling?xp+'%':clock(run+t);
 $('tier').textContent=leveling?'Next level · '+(lv+1):'Tier 16';
 $('advance').style.strokeDasharray=(leveling?xp:Math.min(100,(run+t)/342*100))+' 100';
 if(leveling){
 $('level').textContent=lv;
 $('pct').textContent=((100-xp)*24).toLocaleString()+'k XP left';
 $('remain').textContent=clock(Math.round((100-xp)*18));
 $('bar').style.width=xp+'%';
 }else{
 $('maps').textContent=maps;$('profit').textContent=loot.toFixed(2);$('div').textContent=pad(div);
 $('per').textContent=(loot*3600/(9258+t)).toFixed(2);
 left.querySelector('h2').textContent=names[maps%3];left.querySelector('article small').textContent='Map '+(maps+1)+' / In progress';
 }
}
const checks=[true,false,false];
function mode(){
 left.innerHTML=leveling?'<div class="heading">Act III &nbsp; / &nbsp; Campaign</div><article><div><h2>Jungle Ruins</h2><small>Ranger &nbsp; / &nbsp; Deadeye</small></div><div id="level"></div></article><div><article><label>Level progress</label><label id="pct" class="accent"></label></article><div class="xp"><div id="bar"></div></div></div><div id="tasks" class="flex"></div>':saved[0];
 right.innerHTML=leveling?'<div class="heading">Experience</div><article><div><span id="profit" class="number accent">4.80</span><span id="coins"> M XP/h</span></div><div class="stat"><label>To level</label><span id="remain" class="number"></span></div></article><div><svg id="chart" viewBox="0 0 700 132" preserveAspectRatio="none"></svg><article><small>XP rate · 60 min</small><small>Now</small></article></div><article class="stats"><div class="stat"><label>Zones</label><span class="number">14</span></div><div class="stat"><label>Levels</label><span class="number">+'+(lv-37)+'</span></div><div class="stat"><label>Deaths</label><span class="number">02</span></div></article>':saved[1];
 if(leveling)['Waypoint','Boss','Reward'].forEach((n,i)=>{
 const b=document.createElement('button');b.style.cssText='padding:0 1cqh;letter-spacing:.05em;border:1px solid var(--line);flex:1;font-size:2.35cqh';
 function render(){b.textContent=(checks[i]?'✓ ':'◇ ')+n;b.style.color=checks[i]?'var(--glow)':'var(--gold)'}
 b.onclick=()=>{checks[i]=!checks[i];render()};render();$('tasks').append(b);
 });
 $('drop').textContent=leveling?'+ 5% XP':'+ 1 Divine';
 $('next').textContent=leveling?'Mapping ›':'Leveling ›';
 $('mapNext').hidden=leveling;
 chart();update();
}
function theme(isVaal){
 v=isVaal;document.body.classList.toggle('vaal',v);
 $('atlas').setAttribute('aria-pressed',!v);$('vaal').setAttribute('aria-pressed',v);
 $('brand').textContent=v?'◈   Vaal Sanctuary   ◈':'✦   Celestial Atlas   ✦';
 scenery(v);$('sigil').innerHTML=v?vaal():atlas();chart();update();
}
if(!$('follow')){$('atlas').onclick=()=>theme(false);$('vaal').onclick=()=>theme(true);
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('pause').onclick=()=>{if(!paused)elapsed+=(performance.now()-start)/1000;else start=performance.now();paused=!paused;$('pause').textContent=paused?'Resume':'Pause';update()};
$('next').onclick=()=>{leveling=!leveling;mode()};
$('drop').onclick=()=>{if(leveling){xp+=5;if(xp>=100){lv++;xp-=100;mode()}}else{loot++;div++}update()};
$('mapNext').onclick=()=>{maps++;run=-Math.floor(elapsed+(paused?0:(performance.now()-start)/1000));update()};
const params=new URLSearchParams(location.search);
leveling=params.get('mode')!=='mapping';
sigil.innerHTML=atlas();mode();theme(params.get('theme')==='vaal');setInterval(update,1000);
}

