const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const guide=require('./build.js');
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=function buildStore(root){
 return function handle(req,res,host){
  const end=(code,body)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(body))};
  const match=/^\/build\/([1-5])\/(guest|[0-9a-f]{64})$/.exec(req.url);
  if(!match)return end(404);
  const [,profile,owner]=match;
  const file=path.join(root,profile+'.json');
  function load(){
   if(!fs.existsSync(file))return {text:guide.starter,checks:{}};
   return JSON.parse(fs.readFileSync(file,'utf8'))
  }
  const view=data=>({text:data.text,version:digest(data.text),checked:data.checks[owner]||[]});
  if(req.method==='GET'){
   try{return end(200,view(load()))}catch{return end(500)}
  }
  if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return end(403);
  let size=0;const chunks=[];
  req.on('data',b=>{size+=b.length;if(size<=150000)chunks.push(b)});
  req.on('end',()=>{
   if(size>150000)return end(413);
   try{
    const body=JSON.parse(Buffer.concat(chunks)),data=load();
    if(body.version!==digest(data.text))return end(409);
    if(typeof body.text==='string'){
     const parsed=guide.parse(body.text),valid=new Set(parsed.items.map(x=>x.id));
     data.text=body.text;
     for(const key of Object.keys(data.checks))data.checks[key]=data.checks[key].filter(k=>valid.has(k))
    }else{
     if(!guide.parse(data.text).items.some(x=>x.id===body.id)||typeof body.done!=='boolean')return end(400);
     const selected=new Set(data.checks[owner]||[]);
     if(body.done)selected.add(body.id);else selected.delete(body.id);
     data.checks[owner]=[...selected]
    }
    fs.mkdirSync(root,{recursive:true});
    fs.writeFileSync(file+'.tmp',JSON.stringify(data));
    fs.renameSync(file+'.tmp',file);end(200,view(data))
   }catch{end(400)}
  })
 }
}
