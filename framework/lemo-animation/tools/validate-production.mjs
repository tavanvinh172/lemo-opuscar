import {createHash} from 'node:crypto';
import {readFile,realpath,stat} from 'node:fs/promises';
import {dirname,isAbsolute,relative,resolve,sep} from 'node:path';
import {getCharacter} from '../runtime/characters/catalog.mjs';
import {getEnvironment} from '../runtime/environments/catalog.mjs';
import {inspectFrameEvidence} from '../runtime/qa/frame-evidence.mjs';
import {getProductionProfile} from '../runtime/film/profiles.mjs';
import {checkArtApproval,checkSourceEvidence,createProductionLock} from './production-lock.mjs';
import {inspectVisualReview} from '../runtime/qa/visual-review.mjs';
import {inspectGeometryReport} from '../runtime/qa/spec.mjs';

const path=process.argv[2],release=process.argv.includes('--release');
if(!path){console.error('Usage: node tools/validate-production.mjs production.json [--release]');process.exit(2);}
const filename=await realpath(path),dir=dirname(filename);
const manifest=JSON.parse(await readFile(filename,'utf8'));
const errors=[];
const need=(condition,message)=>{if(!condition)errors.push(message);};
const filled=value=>typeof value==='string'&&value.trim().length>0;
const exists=async(path,key)=>{
  try{
    if(!filled(path)||isAbsolute(path))throw new Error();
    const value=await realpath(resolve(dir,path)),rel=relative(dir,value);
    if(rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||!(await stat(value)).isFile())throw new Error();
    return value;
  }catch{errors.push(key+' requires an existing project file');return null;}
};
const json=async(path,key)=>{
  const value=await exists(path,key);
  if(value)try{return JSON.parse(await readFile(value,'utf8'));}
  catch{errors.push(key+' must contain valid JSON');}
};
const current=manifest.schema==='lemo-production/2';
need(current||manifest.schema==='lemo-production/1','Invalid production schema');
let sourceLock;
if(current){
  const stored=await json(manifest.files?.sourceLock,'Production source lock');
  try {
    sourceLock=await createProductionLock(filename);
    need(JSON.stringify(stored)===JSON.stringify(sourceLock),'Production source lock is stale');
  }catch(error){errors.push('Production source lock: '+error.message);}
}
need(filled(manifest.title)&&filled(manifest.revision),'Title and revision are required');
const render=manifest.render??{};
for(const key of ['width','height','fps','frames'])need(Number.isInteger(render[key])&&render[key]>0,'Invalid render.'+key);
need(filled(render.backend),'Missing render backend');
if(current){
  try{
    const profile=getProductionProfile(manifest.profile,{fps:render.fps,narration:manifest.narration});
    need(render.width===profile.width&&render.height===profile.height,'Render dimensions disagree with production profile');
    need(typeof manifest.narration==='boolean','Narration choice must be explicit');
  }catch(error){errors.push(error.message);}
}
need(manifest.technical==='pass','Technical Pass is required');
need(manifest.agentReview?.status==='reviewed'&&filled(manifest.agentReview.reviewer)&&
  manifest.agentReview.revision===manifest.revision,'Agent review must identify the delivered revision');
const approvalOption=process.argv.find(arg=>arg.startsWith('--approval='));
const approval=current&&approvalOption?await json(approvalOption.slice('--approval='.length),'Approval record'):manifest.humanArtApproval;
need(['pending','approved','changes-requested'].includes(approval?.status),'Missing human art status');
if(release||approval?.status==='approved'){
  const art=approval;
  if(current&&sourceLock){
    const path=await exists(art?.evidence,'Art approval evidence');
    const digest=path?createHash('sha256').update(await readFile(path)).digest('hex'):undefined;
    errors.push(...checkArtApproval(art,sourceLock,digest,'production-release'));
  }else need(art?.status==='approved'&&art.scope==='production-release'&&art.revision===manifest.revision&&filled(art.reviewer)&&
    /^\d{4}-\d{2}-\d{2}$/.test(art.date??''),'Human Art Approval for the production release is required');
}
const cast=Array.isArray(manifest.cast)?manifest.cast:[];
need(cast.length>0,'Cast requires at least one registered character');
for(const item of cast){
  try{
    const actor=getCharacter(item.id);
    need(item.asset==='runtime'&&actor.assets.runtime.animated,'Cast must use the registered runtime');
    need(item.baseline===(current?actor.revision:actor.baseline),'Cast baseline revision mismatch');
    need(Array.isArray(item.behaviors)&&item.behaviors.length>0&&item.behaviors.every(key=>Object.hasOwn(actor.behaviors,key)),
      'Unknown or missing cast behavior');
  }catch{errors.push('Unknown cast character');}
}
try{getEnvironment(manifest.environment);}
catch{errors.push('Environment must be registered');}
const shots=Array.isArray(manifest.shots)?manifest.shots:[];
const anchors=Array.isArray(render.anchors)?render.anchors:[];
need(shots.length>=2&&anchors.length>=shots.length&&new Set(anchors).size===anchors.length,'Each shot needs a distinct frame anchor');
need(anchors.every(frame=>Number.isInteger(frame)&&frame>=0&&frame<render.frames),'Invalid frame anchor');
let cursor=0;
for(const shot of shots){
  need(shot.start===cursor&&Number.isInteger(shot.end)&&shot.end>cursor&&filled(shot.camera)&&filled(shot.purpose),'Invalid shot range or purpose');
  need(anchors.some(frame=>frame>=shot.start&&frame<shot.end),'Missing frame anchor in shot '+shot.start);
  cursor=shot.end;
}
need(cursor===render.frames,'Shots must cover all frames');
const files=manifest.files??{};
const frames=await json(files.frameEvidence,'Frame evidence');
if(frames){
  errors.push(...inspectFrameEvidence(frames,render,anchors));
  if(current)need(filled(frames.environment?.browser)&&filled(frames.environment?.gpu)&&
    filled(frames.environment?.platform),'Render evidence needs browser, GPU and platform');
}
const geometry=await json(files.geometryEvidence,'Geometry evidence');
if(geometry)errors.push(...inspectGeometryReport(geometry,manifest.geometryQA));
const media=await json(files.mediaEvidence,'Media evidence');
if(sourceLock){
  for(const [name,report] of Object.entries({frames,geometry,media})){
    errors.push(...checkSourceEvidence(report,sourceLock,name));
  }
}
if(sourceLock){
  for(const [key,label] of [['motionEvidence','Motion continuity'],['eventEvidence','Event sync']]){
    if(!files[key])continue;
    const report=await json(files[key],label);
    if(!report)continue;
    errors.push(...checkSourceEvidence(report,sourceLock,label));
    need(report.passed===true,label+' must pass');
    if(key==='motionEvidence')need(Number.isInteger(report.frames)&&report.frames>=2&&
      Array.isArray(report.issues)&&report.issues.length===0,'Motion continuity needs sampled frames and zero issues');
  }
}
if(sourceLock&&files.visualEvidence){
  const visual=await json(files.visualEvidence,'Visual review evidence');
  errors.push(...inspectVisualReview(visual,sourceLock));
  for(const gate of Object.values(visual?.gates??{})){
    for(const path of Array.isArray(gate?.evidence)?gate.evidence:[])await exists(path,'Visual review reference');
  }
  for(const defect of Array.isArray(visual?.defects)?visual.defects:[]){
    await exists(defect.evidence,'Visual defect evidence');
  }
}
const film=await exists(files.film,'Film');
if(media&&film){
  const digest=createHash('sha256').update(await readFile(film)).digest('hex');
  need(digest===media.sha256&&media.decoded===true&&media.video?.width===render.width&&media.video?.height===render.height&&
    media.video?.frames===render.frames&&media.video?.fps===render.fps&&media.video?.codec==='h264','MP4 must match decoded media evidence');
  const audioRequired=!current||manifest.audio?.kind!=='silent';
  if(audioRequired)need(media.audio?.codec==='aac'&&media.audio?.channels>0&&media.audio.duration>=render.frames/render.fps-.1&&
    Number.isFinite(media.audio.lufs)&&media.audio.lufs>=(current?manifest.audio?.lufsMin:-21)&&media.audio.lufs<=(current?manifest.audio?.lufsMax:-12),'Missing or invalid mixed audio evidence');
  else need(!media.audio,'Silent production unexpectedly has audio');
  if(current)need(Array.isArray(media.blackSegmentsAtLeast120ms)&&media.blackSegmentsAtLeast120ms.length===0,
    'Unexpected black segment in film');
}
for(const key of ['entry','treatment','log','review','shotSheet'])await exists(files[key],key);
if(!current||manifest.narration)await exists(files.narration,'narration');
for(const error of errors)console.error(error);
if(errors.length)process.exitCode=1;
else console.log(JSON.stringify({title:manifest.title,technical:manifest.technical,
  agentReview:manifest.agentReview.status,humanArtApproval:approval.status},null,2));
