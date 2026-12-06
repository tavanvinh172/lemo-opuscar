import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderFrames,renderStill,selectComposition} from '@remotion/renderer';

const args=process.argv.slice(2);
const [entry,id,dir,frameList]=args.filter(arg=>!arg.startsWith('--'));
if(!entry||!id||!dir||!frameList){
  console.error('Usage: node tools/render-evidence.mjs entry.jsx ID out/ 0,100,215 [--browser-executable=...]');
  process.exit(2);
}
const backend='angle';
const executable=args.find(arg=>arg.startsWith('--browser-executable='))?.split(/=(.*)/s)[1];
const anchors=frameList.split(',').map(Number);
await mkdir(dir,{recursive:true});
const start=performance.now();
const serveUrl=await bundle({entryPoint:resolve(entry)});
const bundleSeconds=(performance.now()-start)/1000;
const browser=await openBrowser('chrome',{browserExecutable:executable,chromiumOptions:{gl:backend}});
const base={serveUrl,puppeteerInstance:browser,logLevel:'warn',scale:1};
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const inputProps={};
try{
  const comp=await selectComposition({...base,id,inputProps});
  const {width,height,fps,durationInFrames:frames}=comp;
  const samples=[];
  async function run(index,concurrency){
    let value;
    await renderFrames({...base,composition:comp,inputProps,frameRange:[Math.max(index-2,0), Math.min(index+1,frames-1)],
      concurrency,muted:true,outputDir:null,imageFormat:'png',onStart:()=>{},onFrameUpdate:()=>{},
      onFrameBuffer:(buffer,frame)=>{if(frame===index)value=hash(buffer);}});
    return value;
  }
  for(const frame of anchors){
    if(!Number.isInteger(frame)||frame<0||frame>=frames)throw new Error('Invalid frame '+frame);
    const still=resolve(dir,'frame-'+frame+'.png');
    await renderStill({...base,composition:comp,inputProps,imageFormat:'png',output:still,frame});
    samples.push({frame,direct:hash(await readFile(still)),sequential:await run(frame,1),parallel:await run(frame,3)});
  }
  const result={id,width,height,fps,frames,backend,concurrency:[1,3],bundleSeconds,wallSeconds:(performance.now()-start)/1000,samples};
  await writeFile(resolve(dir,'frames.json'),JSON.stringify(result,null,2)+'\n');
  if(samples.some(s=>s.direct!==s.sequential||s.direct!==s.parallel))process.exitCode=1;
  console.log(JSON.stringify(result,null,2));
}finally{await browser.close({silent:true});}
