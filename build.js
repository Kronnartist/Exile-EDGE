// Plain-text build guides are data only. Shared by the widget and local helper.
(()=>{
const starter=`Campaign starter
1 | Gem | Choose your main skill and a movement option.
2 | Passive | Pick your first route on the passive tree.
5 | Gear | Check your flasks and replace low-level equipment.
10 | Gem | Review supports for your main skill.
15 | Gear | Check cold resistance before leaving Ogham.
16 | Passive | Plan your first Ascendancy choice.
20 | Gem | Check attribute requirements before upgrading gems.
20 | Gear | Review lightning resistance before the desert bosses.
20 | Passive | Check unspent points and the next major passive.
25 | Gear | Compare life and resistance rolls on new drops.
30 | Gem | Review Spirit costs and active buffs.
35 | Passive | Check your path to the next defensive passive.
40 | Gear | Review all three elemental resistances.
45 | Gem | Revisit your single-target and clearing skills.
50 | Passive | Review upcoming attribute requirements.
55 | Gear | Recheck your defences after changing equipment.
60 | Gem | Review supports before starting endgame.`;
function parse(text){
 if(typeof text!=='string'||text.length>32000)throw Error('Use a text guide of up to 32,000 characters.');
 const lines=text.trim().split(/\r?\n/),name=lines.shift().trim();
 if(!name||name.length>64||name.includes('|'))throw Error('Start with a guide title of 1–64 characters.');
 const items=[],ids=new Set();
 lines.forEach((line,i)=>{
  if(!line.trim())return;
  const fields=line.split('|').map(s=>s.trim()),[level,category,note]=fields;
  const kind=['Gem','Gear','Passive'].find(k=>k.toLowerCase()===category?.toLowerCase());
  if(fields.length!==3||!/^([1-9]\d?|100)$/.test(level)||!kind||!note||note.length>180)
   throw Error('Line '+(i+2)+' needs a level (1–100), Gem, Gear or Passive, and a note up to 180 characters separated by |.');
  const id=[level,kind,note].join('|');
  if(ids.has(id))throw Error('Duplicate objective on line '+(i+2)+'.');
  ids.add(id);items.push({level:+level,kind,note,id})
 });
 if(!items.length||items.length>150)throw Error('Include between 1 and 150 objectives.');
 return {name,items:items.sort((a,b)=>a.level-b.level)}
}
const api={starter,parse};
if(typeof module!=='undefined')module.exports=api;
else window.EdgeBuild=api
})();
