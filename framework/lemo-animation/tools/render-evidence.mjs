import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {arch,platform,release} from 'node:os';
import {createProductionLock,framework} from './production-lock.mjs';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderFrames,renderMedia,renderStill,selectComposition} from '@remotion/renderer';

const args=process.argv.slice(2);
const [entry,id,dir,frameList]=args.filter(arg=>!arg.startsWith('--'));
if(!entry||!id||!dir||!frameList){
  console.error('Usage: node tools/render-evidence.mjs entry.jsx ID out/ 0,100,215 [--sheet=ID] [--film=pilot.mp4] [--public-dir=path] [--browser-executable=...] [--framework-deps]');
  process.exit(2);
}
const backend='angle';
const option=(name)=>args.find(arg=>arg.startsWith('--'+name+'='))?.slice(name.length+3);
const executable=option('browser-executable');
const sheet=option('sheet');
const film=option('film');
const publicDir=option('public-dir');
const manifestPath=option('manifest');
const lock=manifestPath?await createProductionLock(manifestPath):null;
const concurrency=Number(option('concurrency')??5);
const crf=Number(option('crf')??17);
const mediaRange=option('range')?.split('-').map(Number);
const keepVariants=args.includes('--keep-variants');
const anchors=frameList.split(',').map(Number);
await mkdir(dir,{recursive:true});
const start=performance.now();
const frameworkDeps=args.includes('--framework-deps')?{
  webpackOverride:config=>({...config,resolve:{...config.resolve,modules:[resolve(framework,'node_modules'),
    ...(config.resolve.modules??['node_modules'])]}}),
}:{};
const serveUrl=await bundle({entryPoint:resolve(entry),...(publicDir?{publicDir:resolve(publicDir)}:{}),...frameworkDeps});
const bundleSeconds=(performance.now()-start)/1000;
const browser=await openBrowser('chrome',{browserExecutable:executable,chromiumOptions:{gl:backend}});
const base={serveUrl,puppeteerInstance:browser,logLevel:'error',scale:1};
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const inputProps={};
try{
  const comp=await selectComposition({...base,id,inputProps});
  const {width,height,fps,durationInFrames:frames}=comp;
  const {value:version}=await browser.connection.send('Browser.getVersion');
  const hardware=await browser.connection.send('SystemInfo.getInfo').catch(()=>null);
  const environment={platform:platform(),release:release(),arch:arch(),browser:version.product,
    gpu:hardware?.value?.gpu?.auxAttributes?.glRenderer??null};
  const fingerprint=lock?{sourceFingerprint:lock.sourceFingerprint}:{};
  async function checkSource(){
    if(lock&&(await createProductionLock(manifestPath)).sourceFingerprint!==lock.sourceFingerprint){
      throw new Error('Source changed during render');
    }
  }
  if(sheet){
    const composition=await selectComposition({...base,id:sheet,inputProps});
    await renderStill({...base,composition,inputProps,imageFormat:'png',output:resolve(dir,'character-sheet.png'),frame:0});
  }
  const samples=[];
  async function run(index,concurrency){
    let value;
    let variant;
    await renderFrames({...base,composition:comp,inputProps,frameRange:[Math.max(index-2,0), Math.min(index+1,frames-1)],
      concurrency,muted:true,outputDir:null,imageFormat:'png',onStart:()=>{},onFrameUpdate:()=>{},
      onFrameBuffer:(buffer,frame)=>{if(frame===index){value=hash(buffer);variant=buffer;}}});
    if(keepVariants&&variant)await writeFile(resolve(dir,'frame-'+index+'-c'+concurrency+'.png'),variant);
    return value;
  }
  for(const frame of anchors){
    if(!Number.isInteger(frame)||frame<0||frame>=frames)throw new Error('Invalid frame '+frame);
    const still=resolve(dir,'frame-'+frame+'.png');
    await renderStill({...base,composition:comp,inputProps,imageFormat:'png',output:still,frame});
    samples.push({frame,direct:hash(await readFile(still)),sequential:await run(frame,1),parallel:await run(frame,3)});
  }
  const result={id,width,height,fps,frames,backend,concurrency:[1,3],environment,...fingerprint,bundleSeconds,wallSeconds:(performance.now()-start)/1000,samples};
  await checkSource();
  await writeFile(resolve(dir,'frames.json'),JSON.stringify(result,null,2)+'\n');
  if(samples.some(s=>s.direct!==s.sequential||s.direct!==s.parallel))process.exitCode=1;
  if(film&&!process.exitCode){
    if(mediaRange&&(mediaRange.length!==2||mediaRange.some(value=>!Number.isInteger(value))||
      mediaRange[0]<0||mediaRange[1]>=frames||mediaRange[0]>=mediaRange[1]))throw new Error('Invalid media frame range');
    const startFilm=performance.now();
    let lastProgress=-1;
    await renderMedia({...base,composition:comp,inputProps,codec:'h264',crf,concurrency,frameRange:mediaRange,
      outputLocation:resolve(dir,film),onProgress:({progress})=>{
        const percent=Math.floor(progress*10)*10;
        if(percent!==lastProgress){lastProgress=percent;console.log('MP4 '+percent+'%');}
      }});
    await checkSource();
    result.mediaRender={codec:'h264',crf,concurrency,...(mediaRange?{range:mediaRange}:{})};
    result.filmSeconds=(performance.now()-startFilm)/1000;
    await writeFile(resolve(dir,'frames.json'),JSON.stringify(result,null,2)+'\n');
  }
  console.log(JSON.stringify(result,null,2));
}finally{await browser.close({silent:true});}
