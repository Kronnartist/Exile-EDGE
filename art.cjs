const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'Artwork');
const file=a=>path.join(root,'act-'+a+'.jpg');
function info(a){
 const f=file(a),stat=fs.statSync(f,{throwIfNoEntry:false});
 if(!stat)return null;
 const version=String(Math.round(stat.mtimeMs));
 let pins=null;
 try{const data=JSON.parse(fs.readFileSync(f+'.json'));if(data.version===version)pins=data.pins}catch{}
 return {version,pins};
}
module.exports=(req,res,host)=>{
 const end=(n)=>{res.writeHead(n);res.end()};
 const m=/^\/art\/([1-6])(?:\?v=\d+)?$/.exec(req.url);
 if(req.method==='GET'&&req.url==='/art/list'){
  res.setHeader('Content-Type','application/json');
  return res.end(JSON.stringify([null,...[1,2,3,4,5,6].map(info)]))
 }
 if(!m)return end(404);
 const a=m[1],f=file(a);
 if(req.method==='GET'){
  if(!info(a))return end(404);
  res.setHeader('Content-Type','image/jpeg');
  return fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
 }
 if(req.headers.origin!=='http://'+host||req.method!=='POST')return end(403);
 const chunks=[];let size=0;
 req.on('data',b=>{size+=b.length;if(size<=12582912)chunks.push(b)});
 req.on('end',()=>{
  if(size>12582912)return end(413);
  const b=Buffer.concat(chunks);
  try{
   fs.mkdirSync(root,{recursive:true});
   if(req.headers['content-type']==='image/jpeg'){
    if(b[0]!==255||b[1]!==216||b[2]!==255||b.at(-2)!==255||b.at(-1)!==217)return end(400);
    fs.writeFileSync(f+'.tmp',b);fs.renameSync(f+'.tmp',f)
   }else{
    if(size>8192)return end(400);
    const {version,pins,remove}=JSON.parse(b);
    if(!version||version!==info(a)?.version)return end(409);
    if(remove===true){fs.unlinkSync(f);fs.rmSync(f+'.json',{force:true})}
    else {
     if(!Array.isArray(pins)||pins.length!==[0,16,16,18,13,18,9][a]||
      !pins.every(p=>Array.isArray(p)&&p.length===2&&p.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=[1800,520][i])))return end(400);
     fs.writeFileSync(f+'.json',JSON.stringify({version,pins}))
    }
   }
   end(204)
  }catch{end(400)}
 })
}
