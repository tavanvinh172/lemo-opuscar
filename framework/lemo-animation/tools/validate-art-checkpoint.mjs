import {readFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {artCheckpointScopes,inspectArtCheckpoint} from '../runtime/qa/visual-review.mjs';
import {checkArtApproval,createProductionLock,readJson,sha256} from './production-lock.mjs';

const args=process.argv.slice(2);
const [manifest,review]=args.filter(value=>!value.startsWith('--'));
if(!manifest||!review)throw new Error('Usage: node tools/validate-art-checkpoint.mjs manifest.json review.json [--require-approval]');
const [lock,report]=await Promise.all([createProductionLock(manifest),readJson(review)]);
const issues=inspectArtCheckpoint(report,lock);
const evidenceBase=dirname(resolve(review));
const evidencePaths=new Set(Object.values(report.criteria??{}).flatMap(item=>item.evidence??[]));
const evidence=new Map();
for(const path of evidencePaths){
  try{evidence.set(path,sha256(await readFile(resolve(evidenceBase,path))));}
  catch{issues.push('Cannot read visual evidence: '+path);}
}
for(const [path,digest] of evidence){
  if(digest!==report.mediaSha256?.[path])issues.push('Visual evidence hash differs: '+path);
}
for(const scope of artCheckpointScopes){
  const decision=report.human?.[scope];
  if(decision?.status==='approved'&&typeof decision.evidence==='string'&&decision.evidence.trim()){
    const hash=await readFile(resolve(evidenceBase,decision.evidence)).then(sha256).catch(()=>null);
    issues.push(...checkArtApproval(decision,lock,hash,scope));
    if(scope==='character'&&!['A','B','C'].includes(decision.art))issues.push('Character approval must select one art option');
  }else if(args.includes('--require-approval')){
    issues.push('Human Art Approval is pending for '+scope);
  }
}
if(args.includes('--require-approval')&&Object.values(report.criteria??{}).some(item=>item.status!=='reviewed')){
  issues.push('All art criteria require review and resolution before rendering the full cut');
}
for(const issue of issues)console.error(issue);
if(issues.length)process.exitCode=1;
else console.log('Art checkpoint evidence valid. Human decisions: '+artCheckpointScopes
  .map(scope=>scope+'='+report.human[scope].status).join(', '));
