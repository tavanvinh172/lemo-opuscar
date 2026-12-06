import {getCharacter} from '../runtime/characters/catalog.mjs';
import {inspectFrameEvidence} from '../runtime/qa/frame-evidence.mjs';
import {inspectGeometryReport} from '../runtime/qa/spec.mjs';
import {recommendStrategy,strategies} from '../runtime/modeling-strategy.mjs';
import {summarizeVisual,visualCriteria} from '../runtime/visual-quality.mjs';
import {createHash} from 'node:crypto';
import {readFile,realpath,stat} from 'node:fs/promises';
import {dirname,isAbsolute,relative,resolve,sep} from 'node:path';

const args=process.argv.slice(2);
const manifestPath=args.find(arg=>!arg.startsWith('--'));
const release=args.includes('--release');
if(!manifestPath){console.error('Usage: node tools/validate.mjs <character.json> [--release]');process.exit(2);}
const manifestFile=await realpath(resolve(manifestPath));
const directory=dirname(manifestFile);
const m=JSON.parse(await readFile(manifestFile,'utf8'));
const issues=[];
const nonempty=(value)=>typeof value==='string'&&value.trim().length>0;
const requireValue=(condition,message)=>{if(!condition)issues.push(message);};
function list(value,key){
  requireValue(Array.isArray(value)&&value.length>0,key+' must be a nonempty array');
  return Array.isArray(value)?value:[];
}
async function file(path,key){
  if(!nonempty(path)||isAbsolute(path)){
    issues.push(key+' must be a relative file path');return null;
  }
  try{
    const value=await realpath(resolve(directory,path));
    const rel=relative(directory,value);
    if(rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||!(await stat(value)).isFile())throw Error();
    return value;
  }catch{issues.push(key+' must be a file inside the project: '+path);return null;}
}
const sha=/^[a-f0-9]{64}$/;
const current=m.standard==='1.1';
requireValue(current||m.standard==='1.0','standard must be 1.0 or 1.1');
requireValue(/^[a-z][a-z0-9-]+$/.test(m.id??''),'invalid id');
requireValue(nonempty(m.name),'name is missing');
requireValue(nonempty(m.species?.scientific)&&nonempty(m.species?.common),'species names are missing');
const refs=list(m.species?.references,'species.references');
const urls=new Set(refs.filter(item=>/^https:\/\//.test(item?.url??'')).map(item=>item.url));
requireValue(urls.size>=2&&refs.every(item=>nonempty(item?.title)&&nonempty(item?.trait)),'provide two distinct species references and traits');
const roles=list(m.roles,'roles');
requireValue(roles.some(item=>item?.kind==='lead'),'a lead role is required');
for(const [i,role] of roles.entries()){
  requireValue(nonempty(role?.name)&&['lead','support','background'].includes(role?.kind),'invalid role '+i);
  await file(role?.lookEvidence,'roles['+i+'].lookEvidence');
}
for(const [i,asset] of list(m.assets,'assets').entries()){
  const key='assets['+i+']';
  requireValue(nonempty(asset?.origin)&&nonempty(asset?.author)&&nonempty(asset?.rights)&&nonempty(asset?.changes),key+' needs provenance');
  let value;
  if(asset?.registryAsset){
    const {id,path}=asset.registryAsset;
    try{
      const registered=getCharacter(id);
      if(!registered.implementation.includes(path)||!path.endsWith('.glb'))throw new Error();
      value=resolve(import.meta.dirname,'..',path);
    }catch{issues.push(key+' must reference a registered GLB');}
  }else value=await file(asset?.path,key+'.path');
  const digest=value?createHash('sha256').update(await readFile(value)).digest('hex'):null;
  requireValue(sha.test(asset?.sha256??'')&&asset.sha256===digest,key+' checksum mismatch');
}
for(const [i,behavior] of list(m.behaviors,'behaviors').entries()){
  requireValue(nonempty(behavior?.name)&&Array.isArray(behavior?.visibleCues)&&
    new Set(behavior.visibleCues.filter(nonempty)).size>=2,'behavior '+i+' needs at least two visible cues');
}
const shots=list(m.shots,'shots');
let covered=0;
for(const [i,shot] of shots.entries()){
  requireValue(nonempty(shot?.purpose)&&nonempty(shot?.camera),'shot '+i+' needs camera and purpose');
  requireValue(shot?.start===covered&&Number.isInteger(shot?.end)&&shot.end>covered,'shot '+i+' must continue the timeline');
  covered=shot?.end;
}
const r=m.render??{};
for(const key of ['fps','width','height','frames'])requireValue(Number.isInteger(r[key])&&r[key]>0,'invalid render.'+key);
requireValue(covered===r.frames,'shots must cover the delivery');
requireValue(nonempty(r.backend),'render.backend is missing');
const anchors=list(r.anchors,'render.anchors');
requireValue(anchors.length>=3&&new Set(anchors).size===anchors.length&&anchors.includes(0)&&anchors.includes(r.frames-1)&&
  anchors.every(value=>Number.isInteger(value)&&value>=0&&value<r.frames),'need valid anchors covering first, transition and final frame');

const names=['model','sheet','film','log','frameReport'];
for(const key of names) await file(m.files?.[key],'files.'+key);
const comparisons={lte:(a,b)=>a<=b,gte:(a,b)=>a>=b,eq:(a,b)=>a===b};
for(const [i,check] of (Array.isArray(m.checks)?m.checks:[]).entries()){
  const key='checks['+i+']';
  const report=await file(check?.report,key+'.report');
  const compare=Object.hasOwn(comparisons,check?.op)?comparisons[check.op]:null;
  if(!report||!compare||!nonempty(check?.metric)||!Number.isFinite(check?.limit)){
    issues.push(key+' needs a report, numeric metric, supported operator and finite limit');
    continue;
  }
  const evidence=JSON.parse(await readFile(report,'utf8'));
  requireValue(Number.isFinite(evidence[check.metric])&&compare(evidence[check.metric],check.limit),
    key+' failed: '+check.metric+' '+check.op+' '+check.limit);
}
if(m.geometryQA){
  const path=await file(m.geometryQA.report,'geometryQA.report');
  if(path){
    const report=JSON.parse(await readFile(path,'utf8'));
    issues.push(...inspectGeometryReport(report,m.geometryQA));
  }
}
for(let i=0;i<=6;i++){
  const key='G'+i;
  const gate=m.gates?.[key];
  requireValue(['pass','pending','fail'].includes(gate?.status),key+' needs a valid status');
  if(gate?.status==='pass'){
    for(const path of list(gate.evidence,key+'.evidence'))await file(path,key+'.evidence');
  }
}

if(current){
  try {
    const recommendation=recommendStrategy(m.modeling?.profile);
    requireValue(m.modeling.recommended===recommendation.strategy,'modeling recommendation is out of date');
    requireValue(strategies.includes(m.modeling.selected),'invalid modeling selection');
    requireValue(nonempty(m.modeling.rationale),'modeling selection needs a rationale');
    await file(m.modeling.lookTest,'modeling.lookTest');
  } catch(error){issues.push('modeling: '+error.message);}
  const path=await file(m.files?.visualReport,'files.visualReport');
  if(path){
    try {
      const visual=JSON.parse(await readFile(path,'utf8'));
      const summary=summarizeVisual(visual.criteria);
      requireValue(visual.rubric==='1.1'&&nonempty(visual.revision)&&nonempty(visual.reviewer),'visual report needs rubric, revision and reviewer');
      requireValue(visual.outcome===summary.outcome,'visual outcome does not match scores');
      for(const key of visualCriteria){
        const criterion=visual.criteria[key];
        requireValue(nonempty(criterion.notes),'visual '+key+' needs notes');
        for(const evidence of list(criterion.evidence,'visual '+key+' evidence'))await file(evidence,'visual '+key+' evidence');
      }
      requireValue(m.gates?.G2?.status!=='pass'||summary.outcome==='meets-benchmark',
        'G2 cannot pass when a visual criterion needs changes');
      requireValue(m.review?.art!=='approved'||(summary.outcome==='meets-benchmark'&&m.review.artRevision===visual.revision),
        'Art Approval requires a passing visual rubric for the approved revision');
    }catch(error){issues.push('visual report: '+error.message);}
  }
}

requireValue(['pass','pending','fail'].includes(m.review?.technical),'invalid technical verdict');
requireValue(['approved','agent-reviewed','pending','changes-requested'].includes(m.review?.art),'invalid art verdict');
if(m.review?.technical==='pass'||release){
  for(const gate of (current?['G0','G1','G3','G4','G5','G6']:['G0','G1','G2','G3','G4','G5','G6'])){
    requireValue(m.gates?.[gate]?.status==='pass',gate+' must pass for technical signoff');
  }
  const evidence=await file(m.files?.frameReport,'technical frame evidence');
  if(evidence){
    const report=JSON.parse(await readFile(evidence,'utf8'));
    issues.push(...inspectFrameEvidence(report,r,anchors));
  }
}
if(release||m.review?.art==='approved'){
  if(release||!current)requireValue(m.review?.technical==='pass','technical approval missing');
  requireValue(m.review?.art==='approved'&&nonempty(m.review?.artReviewer)&&nonempty(m.review?.artRevision)&&
    /^\d{4}-\d{2}-\d{2}$/.test(m.review?.artDate??''),'Art Approval requires an approver, approved revision and date');
}
for(const message of issues)console.error(message);
if(issues.length)process.exitCode=1;
else console.log(JSON.stringify({id:m.id,technical:m.review.technical,art:m.review.art,
  releaseChecked:release},null,2));
