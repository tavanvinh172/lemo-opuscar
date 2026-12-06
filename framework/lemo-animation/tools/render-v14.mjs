import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {framework,workspace,createProductionLock,readJson,sha256,writeJson} from './production-lock.mjs';

const [mode,...options]=process.argv.slice(2);
const verifyOnly=options.includes('--verify-only');
const flags=options.filter(flag=>flag!=='--verify-only');
const film=resolve(workspace,'films/ca-cung-thu');
const out=resolve(film,'out');
const publicDir='--public-dir='+resolve(film,'public');
const examples=resolve(framework,'examples/v1.4');
const benchmark=resolve(framework,'benchmark/v1.4');
const path=(directory,file)=>resolve(directory,file);
const cameraFrames='24,74,120,170,216,266,312,362,408,458,504,554';
const manifest=path(film,'production.json');
const entry=path(film,'root.jsx');

async function node(script,args){
  return await new Promise((accept,reject)=>{
    const child=spawn(process.execPath,[script,...args],{cwd:framework,stdio:'inherit'});
    child.on('error',reject);
    child.on('exit',exit=>accept(exit===0));
  });
}
async function queue(tasks){
  for(const [name,args] of tasks){
    console.log('▶ '+name);
    if(!await node(path(framework,'tools/render-evidence.mjs'),[...args,...flags]))process.exitCode=1;
  }
}

if(mode==='showcases'){
  await queue([
    ['Habitats before',[path(examples,'environments.jsx'),'HabitatBefore',path(examples,'out/before'),
      '24,74,120,216,266,312,408,458,504']],
    ['Environment showcase',[path(examples,'environments.jsx'),'HabitatShowcase',path(examples,'out/habitats'),
      cameraFrames,'--film=habitat-showcase.mp4','--concurrency=5','--crf=18']],
    ['Character showcase',[path(examples,'characters.jsx'),'CharactersShowcase',path(examples,'out/characters'),
      '0,40,79,119','--film=character-showcase.mp4','--concurrency=4','--crf=18']],

  ]);
}
if(mode==='showcases'||mode==='interaction'){
  await queue([
    ['Clean movement',[entry,'CaCungThuClean',path(out,'interaction'),'30,150,475,620,652,695,800,854,919',
      publicDir,'--film=interaction-showcase.mp4','--range=408-928','--concurrency=5']],
  ]);
}else if(mode==='film'){
  const lock=await createProductionLock(manifest);
  await writeJson(path(out,'production-lock.json'),lock);
  if(!await node(path(film,'geometry.mjs'),[]))throw new Error('Geometry QA generation failed');
  await queue([
    ['Production Test 003',[entry,'CaCungThu',out,'0,30,150,320,475,635,652,662,800,854,1108,1151',
      publicDir,'--manifest='+manifest,'--film=ca-cung-thu.mp4','--concurrency=6','--crf=18','--keep-variants']],
  ]);
}else if(mode==='regression'){
  const baseline=resolve(workspace,'films/la-hai-huong');
  const cam=resolve(workspace,'films/cam-hai-quy');
  const oldReports=path(baseline,'out');
  const renderOut=path(benchmark,'local-002');
  if(!verifyOnly){
    if(!await node(path(framework,'tools/regression-render.mjs'),[path(benchmark,'local-regression'),'--full-cam',...flags])){
      process.exitCode=1;
    }
    await queue([
      ['v1.3 Production Test 002',[path(baseline,'root.jsx'),'LaHaiHuong',renderOut,
        '0,84,235,450,552,650,816,940,1085,1151','--public-dir='+path(baseline,'public'),
        '--film=la-hai-huong-v14.mp4','--concurrency=6','--crf=18']],
    ]);
  }
  if(!process.exitCode){
    const old=await readJson(path(oldReports,'frames.json'));
    const restored=await readJson(path(renderOut,'frames.json'));
    const exactFrames=old.samples.filter(row=>restored.samples.some(
      newRow=>newRow.frame===row.frame&&row.direct===newRow.direct&&
        newRow.direct===newRow.sequential&&newRow.direct===newRow.parallel)).length;
    const checks=[
      [path(renderOut,'la-hai-huong-v14.mp4'),path(oldReports,'media.json')],
      [path(benchmark,'local-regression/cam-isolated/cam-isolated.mp4'),path(cam,'out/media.json')],
    ];
    const media=await Promise.all(checks.map(async ([file,record])=>{
      const actual=sha256(await readFile(file)),expected=(await readJson(record)).sha256;
      return {file,actual,expected,identical:actual===expected};
    }));
    const result={la:{exactFrames,total:old.samples.length},media};
    await writeJson(path(renderOut,'comparison.json'),result);
    console.log(JSON.stringify(result,null,2));
    if(exactFrames!==old.samples.length||media.some(row=>!row.identical))process.exitCode=1;
  }
}else throw new Error('Usage: node tools/render-v14.mjs showcases|interaction|film|regression [--browser-executable=...]');
