// Đóng gói nhân vật: thay áo, bớt khẩu hình thừa, thu nhỏ ảnh, nén.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {meshopt,prune,textureCompress,dequantize} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const RB='/home/user/rb/',OUT='/home/user/speakben.github.io/nguoi/';fs.mkdirSync(OUT,{recursive:true});
const GIU=/^AA_VI_|Blink|MouthSmile|BrowInnerUp|CheekSquint|BrowOuterUp|MouthDimple|JawOpen|MouthUpperUp|EyeSquint/;
for(const [vao,ra,ao] of [['Sports_Male_02.high.glb','ben','ben_ao.png'],['Female_Adult_01.high.glb','anna','anna_ao.png']]){
  const d=await io.read(RB+vao);
  for(const t of d.getRoot().listTextures()){const n=t.getName();
    let im=sharp(/body_color/.test(n)?fs.readFileSync(ao):Buffer.from(t.getImage()));const c=/head_color|body_color/.test(n)?2048:1024;
    t.setImage(await im.resize(c,c).webp({quality:/normal/.test(n)?80:84,alphaQuality:90}).toBuffer()).setMimeType('image/webp');}
  for(const m of d.getRoot().listMeshes()){const ten=m.getExtras().targetNames;if(!ten)continue;const giu=ten.map(x=>GIU.test(x));
    for(const p of m.listPrimitives()){const ts=p.listTargets();ts.forEach((t,i)=>{if(!giu[i])p.removeTarget(t)})}
    m.setWeights(m.getWeights().filter((_,i)=>giu[i]));m.setExtras({...m.getExtras(),targetNames:ten.filter((_,i)=>giu[i])});}
  for(const n of d.getRoot().listNodes())if(n.getWeights().length)n.setWeights([]);
  await d.transform(prune({keepAttributes:true}));await io.write(OUT+ra+'.glb',d);
  const a=await io.read(RB+`rocketbox-anims-${ra==='ben'?'male':'female'}.glb`);
  for(const x of a.getRoot().listAnimations())if(!['idle_breathe','talk','listen','wave'].includes(x.getName())){x.listChannels().forEach(c=>c.dispose());x.listSamplers().forEach(c=>{c.getInput()?.listParents().length;c.dispose()});x.dispose()}
  await a.transform(prune({keepLeaves:true,keepExtras:true}));await io.write(OUT+ra+'-dong.glb',a);
  console.log(ra,fs.statSync(OUT+ra+'.glb').size,fs.statSync(OUT+ra+'-dong.glb').size,d.getRoot().listMeshes().map(m=>m.getExtras().targetNames?.length));
}
