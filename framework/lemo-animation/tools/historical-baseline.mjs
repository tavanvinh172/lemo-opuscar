import {execFileSync} from 'node:child_process';
import {mkdir,mkdtemp,readFile,realpath,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,relative,resolve} from 'node:path';
import {sha256,workspace,writeJson} from './production-lock.mjs';
import {sourceGraph} from './source-graph.mjs';

const [commit,archive,output]=process.argv.slice(2);
if(!commit||!archive||!output)throw new Error('Usage: node tools/historical-baseline.mjs GIT_REV FILM_ARCHIVE OUTPUT');
const revision=execFileSync('git',['rev-parse','--verify',commit+'^{commit}'],{cwd:workspace,encoding:'utf8'}).trim();
const lib='framework/lemo-animation';
const targets=[lib+'/runtime',lib+'/package-lock.json',
  ...['corn-snake','clownfish','panther-chameleon'].map(id=>lib+'/examples/'+id+'/model.mjs'),
  lib+'/examples/panther-chameleon/public/la-body.glb'];
const scratch=await realpath(await mkdtemp(resolve(tmpdir(),'lemo-historical-')));

try{
  const tracked=execFileSync('git',['archive',revision,...targets],{cwd:workspace,maxBuffer:16*1024*1024});
  execFileSync('tar',['-x','-C',scratch],{input:tracked});
  const project='films/cam-hai-quy';
  const fromArchive=name=>execFileSync('unzip',['-p',archive,'cam-hai-quy/'+name],{maxBuffer:30*1024*1024});
  const names=['root.jsx','timeline.mjs','production.json','public/cam-mix.wav'];
  for(const name of names){
    const file=resolve(scratch,project,name);
    await mkdir(dirname(file),{recursive:true});
    await writeFile(file,fromArchive(name));
  }
  const graph=await sourceGraph({root:scratch,entries:[
    ...names.map(name=>resolve(scratch,project,name)),resolve(scratch,lib,'package-lock.json'),
  ]});
  const files=await Promise.all(graph.files.map(async file=>({
    path:relative(scratch,file),
    source:file.startsWith(resolve(scratch,lib)+'/')?'git':'film-archive',
    sha256:sha256(await readFile(file)),
  })));
  const npm=JSON.parse(await readFile(resolve(scratch,lib,'package-lock.json'),'utf8')).packages;
  const packages=Object.fromEntries([...new Set([...graph.packages,'@remotion/renderer','@remotion/bundler'])].sort()
    .map(id=>[id,npm['node_modules/'+id].version]));
  const source={schema:'lemo-historical-source-lock/1',baseline:'Production Baseline 001',
    revision:'cam-hai-quy-1.0',git:revision,archive:{file:'cam-hai-quy.zip',sha256:sha256(await readFile(archive))},
    assets:{character:'cam-1.1',model:'v1.2 procedural Cam at git revision',rig:'v1.2 procedural fins and body',
      behaviors:['hover','swim','turn','shelter'],environment:'reef-shallows',
      artStyleKit:'framework v1.2 at git revision',filmRuntime:'film-owned Remotion composition at archive revision'},
    packages,files,
    archivedEvidence:Object.fromEntries(['out/frames.json','out/geometry-qa.json','out/media.json','out/vi-sao-cam-o-gan-hai-quy.mp4']
      .map(name=>[name,sha256(fromArchive(name))])),
  };
  await writeJson(output,{...source,sourceFingerprint:sha256(JSON.stringify(source)),
    provenance:'Retrospective: archived film files and baseline framework commit. The original renderer did not emit a source fingerprint.'});
}finally{await rm(scratch,{recursive:true,force:true});}
