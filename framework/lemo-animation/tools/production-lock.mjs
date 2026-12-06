import {createHash} from 'node:crypto';
import {readFile,realpath,writeFile} from 'node:fs/promises';
import {dirname,relative,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {characterCatalog} from '../runtime/characters/catalog.mjs';
import {environmentAssets,environmentRevisions} from '../runtime/environments/catalog.mjs';
import {runtimeRevisions} from '../runtime/revisions.mjs';
import {listFiles,sourceGraph} from './source-graph.mjs';

export const framework=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const workspace=resolve(framework,'../..');
export const sha256=value=>createHash('sha256').update(value).digest('hex');
export const readJson=async path=>JSON.parse(await readFile(path,'utf8'));
export const writeJson=(path,data)=>writeFile(path,JSON.stringify(data,null,2)+'\n');

export async function createProductionLock(manifestPath){
  const file=await realpath(manifestPath);
  const directory=dirname(file);
  const manifest=await readJson(file);
  const entry=resolve(directory,manifest.files.entry);
  const publicFiles=manifest.publicDir?await listFiles(resolve(directory,manifest.publicDir)):[];
  const extras=(manifest.sourceFiles??[]).map(path=>resolve(directory,path));
  const packageLock=resolve(framework,'package-lock.json');
  const graph=await sourceGraph({root:workspace,runtime:resolve(framework,'runtime'),
    entries:[entry,file,...publicFiles,...extras,packageLock]});
  const files=await Promise.all(graph.files.map(async path=>({
    path:relative(workspace,path),sha256:sha256(await readFile(path)),
  })));
  const npm=(await readJson(packageLock)).packages;
  const packages=Object.fromEntries([...new Set([...graph.packages,'@remotion/renderer','@remotion/bundler'])].sort()
    .map(id=>{
      const version=npm['node_modules/'+id]?.version;
      if(!version)throw new Error('Missing npm lock entry: '+id);
      return [id,version];
    }));
  const characters=manifest.cast.map(({id})=>{
    const entry=characterCatalog[id];
    if(!entry)throw new Error('Unknown character '+id);
    const {revision,modelRevision,rigRevision,behaviorRevision}=entry;
    const assets=entry.implementation.map(path=>{
      const source=files.find(file=>file.path===relative(workspace,resolve(framework,path)));
      if(!source)throw new Error('Registered source is absent from the production bundle: '+path);
      return source.path;
    });
    return {id,revision,modelRevision,rigRevision,behaviorRevision,assets};
  });
  const environmentRevision=environmentRevisions[manifest.environment];
  if(!environmentRevision)throw new Error('Unknown environment '+manifest.environment);
  const assets=Object.fromEntries((manifest.environmentAssets??[]).map(id=>{
    if(!Object.hasOwn(environmentAssets,id))throw new Error('Unknown environment asset '+id);
    return [id,environmentAssets[id].revision];
  }));
  const source={schema:'lemo-source-lock/1',revision:manifest.revision,entry:relative(workspace,entry),
    runtime:runtimeRevisions,characters,environment:{id:manifest.environment,revision:environmentRevision,assets},
    packages,files};
  return {...source,sourceFingerprint:sha256(JSON.stringify(source))};
}

export function checkSourceEvidence(evidence,lock,kind){
  return evidence?.sourceFingerprint===lock.sourceFingerprint?[]:[kind+' was not captured for this source lock'];
}

export function checkArtApproval(approval,lock,fileHash,scope){
  if(approval?.status!=='approved'||approval.revision!==lock.revision||
    approval.sourceFingerprint!==lock.sourceFingerprint||approval.scope!==scope||
    !approval.reviewer?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(approval.date??'')||
    !/^[0-9a-f]{64}$/.test(approval.evidenceSha256??'')||approval.evidenceSha256!==fileHash){
    return ['Human Art Approval must identify the revision, source fingerprint, scope, reviewer, date and review evidence'];
  }
  return [];
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const [manifest,output]=process.argv.slice(2);
  if(!manifest||!output)throw new Error('Usage: node tools/production-lock.mjs production.json output.json');
  const lock=await createProductionLock(manifest);
  await writeJson(output,lock);
  console.log(lock.sourceFingerprint);
}
