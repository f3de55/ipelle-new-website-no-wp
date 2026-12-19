import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

// Ogni master è già un panorama completo. Solo scala uniforme e ritaglio
// interno alla foto: nessun riempimento, copia o allungamento dei bordi.
// Home e grafica mobile interna restano nelle loro versioni approvate.
const dir='assets/banner-v3';
const profiles=JSON.parse(await fs.readFile(`${dir}/profili.json`,'utf8'));
const manifestPath='src/data/ritagli-immagini.json';
const manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));
const sources=[...JSON.parse(await fs.readFile(`${dir}/fonti.json`,'utf8')),...JSON.parse(await fs.readFile(`${dir}/fonti-tablet.json`,'utf8'))];
const previous=JSON.parse(await fs.readFile(`${dir}/inquadrature.json`,'utf8'));
const adjustments=JSON.parse(await fs.readFile(`${dir}/fuochi.json`,'utf8'));
const media={
 899:['tablet','(min-width: 768px) and (max-width: 899px)'],
 1024:['tablet','(min-width: 900px) and (max-width: 1024px)'],
 1279:['desktop','(min-width: 1025px) and (max-width: 1279px)'],
 1599:['desktop','(min-width: 1280px) and (max-width: 1599px)'],
 2199:['desktopLargo','(min-width: 1600px) and (max-width: 2199px)'],
 2999:['desktopXL','(min-width: 2200px) and (max-width: 2999px)'],
 3840:['desktopXL','(min-width: 3000px)'],
};
const output='public/media/banner-v3';await fs.mkdir(output,{recursive:true});
const cache=new Map(),frames=[],updated=new Set();
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
for(const p of profiles){
 const tabletSource=p.width<=1279&&p.master!=='procurement'?sources.find(s=>s.key===p.master+'-tablet'):undefined;
 const source=tabletSource??sources.find(s=>s.key===p.master);assert.ok(source,`Master mancante: ${p.master}`);
 const focus=tabletSource?{x:0.80,y:0.5}:p.width<=1279&&p.master==='procurement'?{x:0.60,y:0.5}:(adjustments[p.master]??{x:0.60,y:0.5});
 const bytes=await fs.readFile(source.file);
 const {width:sw,height:sh}=await sharp(bytes).metadata();
 const W=p.width,H=p.height;
 const scale=Math.max(W/sw,H/sh);
 const rw=Math.max(W,Math.ceil(sw*scale));
 const content=Math.min(1140,W-40),margin=(W-content)/2;
 const targetX=margin+content*(focus.target??0.83);
 const left=Math.round(clamp(focus.x*rw-targetX,0,rw-W));
 const improntaFonte=createHash('sha256').update(bytes).digest('hex');
 const signature=JSON.stringify([improntaFonte,W,H,rw,left,focus.y]);
 const reusable=previous.find(f=>f.key===p.key&&f.width===W&&f.height===H&&f.master===source.file&&f.improntaFonte===improntaFonte&&JSON.stringify(f.fuoco)===JSON.stringify(focus));
 if(!cache.has(signature)&&reusable&&await fs.stat('public'+reusable.asset).catch(()=>false))cache.set(signature,{asset:reusable.asset,geometry:reusable.ritaglio});
 let asset=cache.get(signature),geometry;
 if(!asset){
  // Solo la larghezza: sharp calcola l'altezza proporzionale, senza fit:'fill'.
  const resized=await sharp(bytes).resize({width:rw}).toBuffer();
  const size=await sharp(resized).metadata();
  const top=Math.round(clamp(focus.y*size.height-H/2,0,size.height-H));
  assert.ok(top>=0&&size.width===rw&&size.height>=H&&left+W<=size.width);
  geometry={left,top,width:W,height:H,rw,rh:size.height};
  const result=await sharp(resized).extract({left,top,width:W,height:H}).webp({quality:90}).toBuffer();
  const hash=createHash('sha256').update(result).digest('hex').slice(0,12);
  asset=`/media/banner-v3/${p.master}-${hash}-${W}x${H}.webp`;
  await fs.writeFile('public'+asset,result);cache.set(signature,{asset,geometry});
 }else({asset,geometry}=asset);
 if(!updated.has(p.key)){manifest[p.key]=[];updated.add(p.key);}
 const [dispositivo,condition]=media[W];
 manifest[p.key].push({dispositivo,media:condition,immagini:[{src:asset,larghezza:W,altezza:H}]});
 frames.push({...p,uso:'hero',master:source.file,improntaFonte,asset,scala:scale,ritaglio:geometry,fuoco:focus});
}
await fs.writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(`${dir}/inquadrature.json`,JSON.stringify(frames,null,2)+'\n');
// Eliminare solo esportazioni v3 orfane; i backup v2 restano disponibili.
const used=new Set(frames.map(f=>path.basename(f.asset)));
for(const file of await fs.readdir(output))if(!used.has(file)&&/^[a-z0-9-]+-[a-f0-9]{12}-\d+x\d+\.webp$/.test(file))await fs.unlink(path.join(output,file));
console.log(JSON.stringify({pagine:updated.size,inquadrature:frames.length,file:cache.size,metodo:'scala uniforme + ritaglio, nessuna estensione'}));
