import {spawn} from 'node:child_process';
import {access,cp,mkdir,mkdtemp,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {framework,workspace,readJson,writeJson} from './production-lock.mjs';
import {inspectFrameEvidence} from '../runtime/qa/frame-evidence.mjs';

const [output,...flags]=process.argv.slice(2);
const fullCam=flags.includes('--full-cam');
const camOnly=flags.includes('--cam-only');
const options=flags.filter(flag=>flag!=='--full-cam'&&flag!=='--cam-only');
if(!output)throw new Error('Usage: npm run test:render -- output/ [--browser-executable=...]');
const out=resolve(output);
await mkdir(out,{recursive:true});
const tool=resolve(framework,'tools/render-evidence.mjs');
const scratch=await mkdtemp(resolve(tmpdir(),'lemo-isolated-'));
const cameraFilm=resolve(workspace,'films/cam-hai-quy');
const reference=await readJson(resolve(framework,'benchmark/baseline-001.frames.json'));
const camAnchors=reference.samples.map(sample=>sample.frame);
const result=[];
const failures=[];

async function capture(name,entry,composition,frames,oldEvidence,extra=[]){
  const dir=resolve(out,name);
  const args=[tool,entry,composition,dir,frames.join(','),...options,...extra];
  const exit=await new Promise((accept,reject)=>{
    const child=spawn(process.execPath,args,{cwd:framework,stdio:'inherit'});
    child.on('error',reject);
    child.on('exit',accept);
  });
  try{
    const report=await readJson(resolve(dir,'frames.json'));
    const comparison=frames.map(frame=>{
      const sample=report.samples.find(row=>row.frame===frame);
      const prior=oldEvidence?.samples.find(row=>row.frame===frame);
      return {frame,identicalModes:sample.direct===sample.sequential&&sample.direct===sample.parallel,
        exactHistoricalMatch:prior?sample.direct===prior.direct:null};
    });
    const mismatches=inspectFrameEvidence(report,oldEvidence??report,frames);
    if(exit!==0||mismatches.length||comparison.some(row=>row.exactHistoricalMatch===false))failures.push(name);
    result.push({name,composition,exit,environment:report.environment,comparison,mismatches,filmSeconds:report.filmSeconds});
  }catch(error){failures.push(name);result.push({name,composition,exit,error:error.message});}
}
try{
  const replica=resolve(scratch,'framework/lemo-animation');
  const film=resolve(scratch,'films/cam-hai-quy');
  await mkdir(replica,{recursive:true});
  await mkdir(film,{recursive:true});
  await cp(resolve(framework,'runtime'),resolve(replica,'runtime'),{recursive:true});
  await cp(resolve(framework,'package.json'),resolve(replica,'package.json'));
  await symlink(resolve(framework,'node_modules'),resolve(replica,'node_modules'),'dir');
  await cp(resolve(cameraFilm,'public'),resolve(film,'public'),{recursive:true});
  for(const name of ['root.jsx','timeline.mjs'])await cp(resolve(cameraFilm,name),resolve(film,name));
  let examplesPresent=true;
  await access(resolve(replica,'examples')).catch(error=>{
    if(error.code!=='ENOENT')throw error;
    examplesPresent=false;
  });
  if(examplesPresent)throw new Error('Isolation failed: examples present');
  await capture('cam-isolated',resolve(film,'root.jsx'),'CamHaiQuy',camAnchors,reference,
    ['--public-dir='+resolve(film,'public'),...(fullCam?['--film=cam-isolated.mp4']:[])]);
  if(!camOnly){
    for(const species of ['corn-snake','clownfish','panther-chameleon']){
      const dir=resolve(framework,'examples',species);
      const old=await readJson(resolve(dir,'out/frames.json'));
      await capture(species,resolve(dir,'root.jsx'),old.id,old.samples.map(row=>row.frame),old);
    }
    await capture('multiple-actors',resolve(framework,'tests/multiple-actors.jsx'),'MultipleActors',[0,35,71]);
    const kepFilm=resolve(workspace,'films/bo-cap-hoang-de/remotion-poc');
    await capture('kep-legacy',resolve(kepFilm,'src/rig/review.jsx'),'KepJointPilot',[36],null,
      ['--public-dir='+resolve(kepFilm,'public')]);
  }
}finally{
  await rm(scratch,{recursive:true,force:true});
}
await writeJson(resolve(out,'regression.json'),{isolatedCamWithoutExamples:true,results:result,failures});
if(failures.length)process.exitCode=1;
