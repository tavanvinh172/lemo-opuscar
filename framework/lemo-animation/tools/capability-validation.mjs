import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {arch,cpus,platform,totalmem} from 'node:os';
import {bodyFixture,cameraFixture,checkpointFixture,contactFixture,physicsFixture,timingFixture} from './capability-fixtures.mjs';

const output=resolve(process.argv[2]??'films/capability-research/validation');
const lab=resolve(process.argv[3]??'films/capability-research/lab');
const modules=resolve(lab,'node_modules');
const dependency=path=>import(pathToFileURL(resolve(modules,path)));
const [{MeshBVH},{default:Rapier},{default:DeterministicRapier},{default:CameraControls},three]=await Promise.all([
  dependency('three-mesh-bvh/src/index.js'),dependency('@dimforge/rapier3d-compat/dist/rapier.mjs'),
  dependency('@dimforge/rapier3d-deterministic-compat/dist/rapier.mjs'),
  dependency('camera-controls/dist/camera-controls.module.js'),import('three'),
]);
CameraControls.install({THREE:three});
globalThis.DOMRect??=class { constructor(x=0,y=0,width=0,height=0){Object.assign(this,{x,y,width,height});} };
await Rapier.init();
await DeterministicRapier.init();
const started=performance.now();
const body=bodyFixture();
const collision=contactFixture(MeshBVH,Rapier);
const physics=await physicsFixture(Rapier);
const deterministicPhysics=await physicsFixture(DeterministicRapier);
const camera=await cameraFixture(CameraControls);
const timing=timingFixture(physics);
const B05={
  kinds:['arrow','label','checkmark','diagram','measurement','temperature','time','rewind','highlight'],
  evidence:'capability-reel.mjs renders all SVG cues in Chromium; see reel-report.json for pixel assertions.',
};
const packages={};
for(const name of ['three','three-mesh-bvh','camera-controls','@dimforge/rapier3d-compat','@dimforge/rapier3d-deterministic-compat']){
  const {version,license,peerDependencies}=JSON.parse(await readFile(resolve(modules,name,'package.json'),'utf8'));
  packages[name]={version,license,peerDependencies};
}
const environment={platform:platform(),arch:arch(),node:process.version,cpu:cpus()[0]?.model,
  systemRamBytes:totalmem(),processRssBytes:process.memoryUsage().rss,packages,wallMs:performance.now()-started};
const B03={...physics.report,deterministicBuild:deterministicPhysics.report,
  crossBuildCacheEqual:physics.report.hash===deterministicPhysics.report.hash,
  snapshot:checkpointFixture(DeterministicRapier)};
const reports={B01:body.report,B02:collision,B03,B04:camera.report,B05,B06:timing.report};
await mkdir(output,{recursive:true});
for(const [name,value] of Object.entries({
  'validation-results.json':{environment,reports},
  'visual-data.json':{...body.visual,camera:camera.visual,physics:physics.cache.samples,tracks:timing.tracks},
})){
  await writeFile(resolve(output,name),JSON.stringify(value,null,name==='visual-data.json'?undefined:2)+'\n');
}
console.log(JSON.stringify({environment,reports},null,2));
