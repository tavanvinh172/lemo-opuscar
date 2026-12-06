import {createHash} from 'node:crypto';
import {readFile,realpath,stat} from 'node:fs/promises';
import {dirname,isAbsolute,relative,resolve,sep} from 'node:path';
import {getCharacter} from '../runtime/characters/catalog.mjs';
import {getEnvironment} from '../runtime/environments/catalog.mjs';
import {inspectFrameEvidence} from '../runtime/qa/frame-evidence.mjs';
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
need(manifest.schema==='lemo-production/1','Invalid production schema');
need(filled(manifest.title)&&filled(manifest.revision),'Title and revision are required');
const render=manifest.render??{};
for(const key of ['width','height','fps','frames'])need(Number.isInteger(render[key])&&render[key]>0,'Invalid render.'+key);
need(filled(render.backend),'Missing render backend');
need(manifest.technical==='pass','Technical Pass is required');
need(manifest.agentReview?.status==='reviewed'&&filled(manifest.agentReview.reviewer)&&
  manifest.agentReview.revision===manifest.revision,'Agent review must identify the delivered revision');
need(['pending','approved','changes-requested'].includes(manifest.humanArtApproval?.status),'Missing human art status');
if(release||manifest.humanArtApproval?.status==='approved'){
  const art=manifest.humanArtApproval;
  need(art?.status==='approved'&&art.scope==='production-release'&&art.revision===manifest.revision&&filled(art.reviewer)&&
    /^\d{4}-\d{2}-\d{2}$/.test(art.date??''),'Human Art Approval for the production release is required');
}
const cast=Array.isArray(manifest.cast)?manifest.cast:[];
need(cast.length>0,'Cast requires at least one registered character');
for(const item of cast){
  try{
    const actor=getCharacter(item.id);
    need(item.asset==='runtime'&&actor.assets.runtime.animated,'Cast must use the registered runtime');
    need(item.baseline===actor.status.humanArtApproval.revision,'Cast baseline revision mismatch');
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
if(frames)errors.push(...inspectFrameEvidence(frames,render,anchors));
const geometry=await json(files.geometryEvidence,'Geometry evidence');
if(geometry)errors.push(...inspectGeometryReport(geometry,manifest.geometryQA));
const media=await json(files.mediaEvidence,'Media evidence');
const film=await exists(files.film,'Film');
if(media&&film){
  const digest=createHash('sha256').update(await readFile(film)).digest('hex');
  need(digest===media.sha256&&media.decoded===true&&media.video?.width===render.width&&media.video?.height===render.height&&
    media.video?.frames===render.frames&&media.video?.fps===render.fps&&media.video?.codec==='h264','MP4 must match decoded media evidence');
  need(media.audio?.codec==='aac'&&media.audio?.channels>0&&media.audio.duration>=render.frames/render.fps-.1&&
    Number.isFinite(media.audio.lufs)&&media.audio.lufs>=-21&&media.audio.lufs<=-12,'Missing or invalid mixed audio evidence');
}
for(const key of ['entry','treatment','log','review','shotSheet','narration'])await exists(files[key],key);
for(const error of errors)console.error(error);
if(errors.length)process.exitCode=1;
else console.log(JSON.stringify({title:manifest.title,technical:manifest.technical,
  agentReview:manifest.agentReview.status,humanArtApproval:manifest.humanArtApproval.status},null,2));
