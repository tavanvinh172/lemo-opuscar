import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {getCompositions,openBrowser,renderFrames,renderStill,selectComposition} from '@remotion/renderer';

const project=new URL('../',import.meta.url);
const out=new URL('out/education/verification/',project);
await mkdir(out,{recursive:true});
const browserExecutable=process.argv.find(a=>a.startsWith('--browser-executable='))?.slice(21);
const stages=['Character','Terrarium','Terrarium + props'];
const setupTime=performance.now();
const serveUrl=await bundle({entryPoint:fileURLToPath(new URL('src/education/root.jsx',project)),publicDir:fileURLToPath(new URL('public/',project))});
const bundleMs=Math.round(performance.now()-setupTime);
const browser=await openBrowser('chrome',{browserExecutable,chromiumOptions:{gl:'angle'}});
const hash=(bytes)=>createHash('sha256').update(bytes).digest('hex');
const shared={serveUrl,puppeteerInstance:browser,logLevel:'warn',scale:1};
async function frames(composition,inputProps,frameRange,concurrency){
  const hashes={};
  const renderTime=[];
  const start=performance.now();
  await renderFrames({...shared,composition,inputProps,frameRange,concurrency,outputDir:null,imageFormat:'png',muted:true,
    onStart:()=>{},onFrameUpdate:(_count,_frame,time)=>renderTime.push(time),
    onFrameBuffer:(buffer,index)=>{hashes[index]=hash(buffer);},
  });
  return {hashes,seconds:+((performance.now()-start)/1000).toFixed(3),frameCount:renderTime.length};
}

const reports={bundleMs,resolution:'1080 × 1920',backend:'Chromium ANGLE',benchmark:[],consistency:[]};
try {
  const inputProps={rich:true,mute:true};
  const composition=(await getCompositions(serveUrl,{puppeteerInstance:browser,inputProps})).find(c=>c.id==='DungChoBoCapAnLucNay');
  for(const index of [0,91,267,459,605]){
    const still=fileURLToPath(new URL(`direct-${index}.png`,out));
    await renderStill({...shared,composition,inputProps,frame:index,output:still,imageFormat:'png'});
    const direct=hash(await readFile(still));
    const last=Math.min(647,index+1);
    const sequential=await frames(composition,inputProps,[Math.max(0,index-2),last],1);
    const parallel=await frames(composition,inputProps,[Math.max(0,index-2),last],3);
    reports.consistency.push({frame:index,direct,sequence:sequential.hashes[index],parallel:parallel.hashes[index],
      same:direct===sequential.hashes[index]&&direct===parallel.hashes[index]});
  }
  for(const [detail,name] of stages.entries()){
    const inputProps={detail};
    const composition=await selectComposition({...shared,id:'BenchmarkStage',inputProps});
    // Warm the same composition before timing a 24-frame window of the same motion.
    await frames(composition,inputProps,[3,5],3);
    const result=await frames(composition,inputProps,[12,35],3);
    reports.benchmark.push({name,concurrency:3,frames:result.frameCount,seconds:result.seconds,
      framesPerSecond:+(result.frameCount/result.seconds).toFixed(2)});
  }
} finally {
  await browser.close({silent:true});
  await writeFile(new URL('benchmark.json',out),JSON.stringify(reports,null,2));
  console.log(JSON.stringify(reports,null,2));
}
if(reports.consistency.some(item=>!item.same))process.exitCode=1;
