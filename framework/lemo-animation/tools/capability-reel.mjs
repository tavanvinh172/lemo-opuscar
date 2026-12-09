import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '../../../node_modules/playwright-core/index.mjs';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const output=resolve(process.argv[2]??'films/capability-research/validation');
const data=JSON.parse(await readFile(resolve(output,'visual-data.json'),'utf8'));
const framework=fileURLToPath(new URL('../',import.meta.url));
const fps=60,duration=420,physicsStart=120,cameraStart=300;
const source=`
import * as T from 'three';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ActionCue} from './runtime/film/action-cues.jsx';

window.install=(data)=>{
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=540;
  const ctx=canvas.getContext('2d');
  const gl=document.createElement('canvas');
  const renderer=new T.WebGLRenderer({canvas:gl,antialias:true});
  renderer.setSize(480,400);
  const camera=new T.PerspectiveCamera(43,480/400,.04,80);
  const base=()=>{
    const scene=new T.Scene();
    scene.background=new T.Color('#213439');
    scene.add(new T.HemisphereLight(0xffffff,0x667773,2.1));
    return scene;
  };
  const body=base(),physics=base(),staging=base();
  function mesh(scene,geometry,color,position=[0,0,0]){
    const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));
    obj.position.set(...position);
    scene.add(obj);
    return obj;
  }
  for(const scene of [body,physics,staging])mesh(scene,new T.BoxGeometry(12,.08,6),'#506765',[0,-.04,0]);
  mesh(body,new T.BoxGeometry(.06,1.18,2),'#8a9d98',[2.5,.59,0]);
  const bodyTube=mesh(body,new T.BufferGeometry(),'#e5a457');
  for(const x of [1.80,2.20])mesh(physics,new T.BoxGeometry(.08,1,.48),'#687f80',[x,.45,1]);
  const solids=data.physics[0].map((_,i)=>{
    const geometry=i===0?new T.CapsuleGeometry(.1,.24):
      i===3||i===4?new T.BoxGeometry(.4,.4,.4):new T.SphereGeometry(i===1?.13:i===2?.1:.053,12,8);
    return mesh(physics,geometry,i<2?'#dfb65e':i===2?'#8ef0bb':i<5?'#6eabd1':'#e6ab68');
  });
  const points=data.camera.positions;
  mesh(staging,new T.BoxGeometry(.8,.8,.6),'#738d90',data.camera.blocker);
  for(const [name,p] of Object.entries(points))
    mesh(staging,new T.SphereGeometry(.13,16,10),name==='contact'?'#8ef0bb':'#e5a457',p);
  const tracked=Object.fromEntries(data.tracks.map(row=>[row.track,row.frame]));
  const kinds=['arrow','label','checkmark','diagram','measurement','temperature','time','rewind','highlight'];
  const cue=(kind,i,p)=>React.createElement(ActionCue,{
    key:kind,kind,at:[32+104*i,490],to:[78+104*i,490],label:['','Chạm','','','12 cm','','3 s','',''][i],progress:p,
  });
  async function overlay(kinds,p){
    const markup=renderToStaticMarkup(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',width:960,height:540},
      kinds.map((kind,i)=>kind?cue(kind,i,p):null)));
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup);
    await image.decode();
    ctx.drawImage(image,0,0);
  }
  const useView=(view)=>{
    const {position,target,fov}=view;
    camera.position.set(...position);camera.fov=fov;camera.lookAt(...target);camera.updateProjectionMatrix();
  };
  const render=(scene,view,x,width=480)=>{
    renderer.setSize(width,400);
    camera.aspect=width/400;
    useView(view);renderer.render(scene,camera);ctx.drawImage(gl,x+(480-width)/2,49);
  };
  const label=(value,x,y,size=18)=>{
    ctx.font=size+'px Arial';ctx.fillStyle='#f0e8dd';ctx.fillText(value,x,y);
  };
  window.checkCues=async ()=>{
    const changes=[];
    for(let i=0;i<kinds.length;i++){
      const selected=kinds.map((kind,j)=>i===j?kind:null);
      ctx.clearRect(0,0,960,540);await overlay(selected,.25);
      const before=canvas.toDataURL();
      ctx.clearRect(0,0,960,540);await overlay(selected,.8);
      changes.push({kind:kinds[i],changes:before!==canvas.toDataURL()});
    }
    return changes;
  };
  return async frame=>{
    ctx.fillStyle='#14262c';ctx.fillRect(0,0,960,540);
    if(frame<${physicsStart}){
      const sample=data.body[Math.floor(frame*(data.body.length-1)/(${physicsStart}-1))];
      for(const [key,x,title] of [['arc',0,'Lấy mẫu theo độ dài cung'],['links',480,'Giữ chiều dài từng đốt']]){
        const curve=new T.CatmullRomCurve3(sample[key].map(p=>new T.Vector3(...p)));
        bodyTube.geometry.dispose();
        bodyTube.geometry=new T.TubeGeometry(curve,48,.058,12,false);
        render(body,{position:[6.1,3.0,5.6],target:[2.55,.55,0],fov:43},x);
        label(title,x+20,31,22);
      }
    }else if(frame<${cameraStart}){
      const phase=frame-${physicsStart};
      for(const [i,{position,rotation}] of data.physics[phase].entries()){
        solids[i].position.set(position.x,position.y,position.z);
        solids[i].quaternion.set(rotation.x,rotation.y,rotation.z,rotation.w);
      }
      const live=Object.fromEntries(Object.entries(tracked).map(([id,f])=>[id,phase>=f]));
      render(physics,live.camera?{position:[3.5,4.25,8.5],target:[-.15,.55,.25],fov:48}:
        {position:[4.3,4.8,9.4],target:[-.45,.65,.25],fov:46},0);
      label('Rapier · cache 120 Hz',20,31,22);
      label('Đồng bộ theo mốc chạm nền',512,31,22);
      for(const [i,[track,stamp]] of Object.entries(tracked).entries()){
        ctx.fillStyle=live[track]?'#8ef0bb':'#4d6c73';ctx.fillRect(513,89+i*52,8,27);
        label(track+'   '+stamp+'f',535,109+i*52);
      }
      if(live.subtitle&&phase<95) label('Vật chạm nền',23,420,23);
      if(live.explanation&&phase<95){
        const ndc=new T.Vector3(-3,.03,0).project(camera);
        const x=(ndc.x+1)*240,y=49+(1-ndc.y)*200;
        ctx.beginPath();ctx.arc(x,y,22,0,2*Math.PI);ctx.strokeStyle='#8ef0bb';ctx.lineWidth=3;ctx.stroke();
      }
    }else{
      const index=Math.round((frame-${cameraStart})*(data.camera.transition.length-1)/(419-${cameraStart}));
      render(staging,data.camera.views.fitted,0,225);
      render(staging,data.camera.transition[index],480,225);
      label('Fit bounds · điểm chạm bị che',20,31,22);
      label('Dolly · tìm góc thấy điểm chạm',500,31,22);
    }
    await overlay(kinds,.3+.7*(frame%60)/59);
    return canvas.toDataURL('image/png').split(',')[1];
  };
};`;
const built=await build({stdin:{contents:source,resolveDir:framework,loader:'jsx'},
  bundle:true,write:false,format:'iife',nodePaths:[resolve(framework,'node_modules')]});
const server=createServer((req,res)=>{
  if(req.url==='/app.js'){
    res.setHeader('Content-Type','text/javascript');
    res.end(built.outputFiles[0].contents);
  }else res.end('<!doctype html><meta charset="utf-8"><script src="/app.js"></script>');
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=await chromium.launch({headless:true,executablePath:process.env.LEMO_CHROME,
    args:['--use-angle='+ (process.env.LEMO_ANGLE??'swiftshader'),'--enable-unsafe-swiftshader']});
  const open=async()=>{
    const page=await browser.newPage();
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.evaluate(data=>{window.render=window.install(data);},data);
    return page;
  };
  const page=await open();
  const cues=await page.evaluate(()=>window.checkCues());
  assert(cues.every(item=>item.changes));
  const frames=resolve(output,'reel-frames');
  await mkdir(frames,{recursive:true});
  const anchors=[0,42,119,121,158,207,299,316,381,419];
  const hashes={};
  const png=async (tab,frame)=>Buffer.from(await tab.evaluate(i=>window.render(i),frame),'base64');
  const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
  for(let i=0;i<duration;i++){
    const result=await png(page,i);
    await writeFile(resolve(frames,String(i).padStart(4,'0')+'.png'),result);
    if(anchors.includes(i))hashes[i]=hash(result);
  }
  const seeks=[381,0,158,316,119,419,207,42,299,121];
  for(const frame of seeks)assert.equal(hash(await png(page,frame)),hashes[frame]);
  const tabs=await Promise.all([open(),open(),open()]);
  await Promise.all(tabs.map(async (tab,part)=>{
    for(const frame of seeks.filter((_,i)=>i%tabs.length===part))
      assert.equal(hash(await png(tab,frame)),hashes[frame]);
  }));
  const ffmpeg=process.env.LEMO_FFMPEG??'ffmpeg';
  const foley=data.tracks.find(track=>track.track==='foley').frame;
  const onsetSamples=(physicsStart+foley)*(48000/fps);
  const result=spawnSync(ffmpeg,['-v','error','-y','-framerate',String(fps),'-i',resolve(frames,'%04d.png'),
    '-f','lavfi','-i','sine=frequency=108:sample_rate=48000:duration=0.06',
    '-af','adelay='+onsetSamples+'S,apad','-frames:v',String(duration),'-t',String(duration/fps),
    '-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-c:a','aac',resolve(output,'capability-reel.mp4')],{encoding:'utf8'});
  if(result.error||result.status!==0)throw Error(result.stderr||result.error);
  await writeFile(resolve(output,'reel-report.json'),JSON.stringify({
    frames:duration,fps,browser:browser.version(),sequentialRandomParallelEqual:true,parallelPages:tabs.length,
    hashes,cues,foleyTimelineFrame:physicsStart+foley,hardCuts:[physicsStart,cameraStart],
  },null,2)+'\n');
}finally{
  await browser?.close();
  server.close();
}
