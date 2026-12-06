import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp,mkdir,writeFile,rm,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {inspectFrameEvidence} from '../runtime/qa/frame-evidence.mjs';
import {inspectGeometryReport} from '../runtime/qa/spec.mjs';
import {checkArtApproval,checkSourceEvidence,framework,sha256} from '../tools/production-lock.mjs';
import {listFiles,moduleReferences,sourceGraph} from '../tools/source-graph.mjs';
import {characterCatalog} from '../runtime/characters/catalog.mjs';

test('every production module and registry asset stays in runtime',async()=>{
  const runtime=join(framework,'runtime');
  const files=(await listFiles(runtime)).filter(file=>/\.(mjs|jsx)$/.test(file));
  const assets=Object.values(characterCatalog).flatMap(actor=>actor.implementation.map(path=>join(framework,path)));
  const result=await sourceGraph({root:framework,runtime,entries:[...files,...assets]});
  assert.ok(result.files.some(file=>file.endsWith('la-body.glb')));
  assert.ok(result.files.some(file=>file.endsWith('scorpion-light.glb')));
  assert.ok(result.files.every(file=>file.startsWith(runtime)));
});

test('dependency validator catches static, re-export, dynamic and asset back-edges',async()=>{
  const dir=await realpath(await mkdtemp(join(tmpdir(),'lemo-bad-')));
  const runtime=join(dir,'runtime'),outside=join(dir,'examples'),entry=join(runtime,'entry.jsx');
  try{
    await mkdir(runtime);await mkdir(outside);
    await writeFile(join(outside,'shape.mjs'),'export const shape = 2;');
    for(const source of [
      "import {shape} from '../examples/shape.mjs';",
      "export * from '../examples/shape.mjs';",
      "export const bad=()=>import('../examples/shape.mjs');",
      "export const asset=new URL('../examples/shape.mjs',import.meta.url);",
    ]){
      await writeFile(entry,source);
      await assert.rejects(sourceGraph({root:dir,runtime,entries:[entry]}),/Runtime dependency leaves runtime/);
    }
    assert.throws(()=>moduleReferences('export const bad=(x)=>import(x);'),/Nonliteral/);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('QA rejects stale source, missing anchors, unequal frame hashes and truncated measurements',()=>{
  const lock={revision:'test-1.0',sourceFingerprint:sha256('new-source')};
  assert.deepEqual(checkSourceEvidence(lock,lock,'frames'),[]);
  assert.match(checkSourceEvidence({sourceFingerprint:sha256('old-source')},lock,'frames')[0],/not captured/);
  const render={width:1080,height:1920,fps:24,frames:1152,backend:'angle'};
  const hash=sha256('frame'), sample={frame:6,direct:hash,sequential:hash,parallel:hash};
  assert.deepEqual(inspectFrameEvidence({...render,samples:[sample]},render,[6]),[]);
  assert.equal(inspectFrameEvidence({...render,samples:[sample]},render,[6,90]).length,1);
  assert.equal(inspectFrameEvidence({...render,samples:[{...sample,parallel:sha256('other')}]},render,[6]).length,1);
  const kind='collision', id='stone', check={id,kind,scope:'Cam versus hard stone',metrics:{hits:0,candidates:5,truncated:false}};
  const spec={assertions:[{id,metric:'hits',op:'eq',limit:0}]};
  const report={schema:'lemo-geometry-qa/1',checks:[check]};
  assert.deepEqual(inspectGeometryReport(report,spec),[]);
  check.metrics.truncated=true;
  assert.match(inspectGeometryReport(report,spec)[0],/cap/);
  check.metrics.truncated=false;
  check.metrics.hits=1;
  assert.match(inspectGeometryReport(report,spec)[0],/must be/);
});

test('art approval rejects a mismatched revision, scope, source or review record',()=>{
  const lock={revision:'film-1.2',sourceFingerprint:sha256('revision')};
  const evidenceSha256=sha256('user decision');
  const art={status:'approved',...lock,reviewer:'Vincent',date:'2026-12-06',scope:'production-release',evidenceSha256};
  const check=record=>checkArtApproval(record,lock,evidenceSha256,'production-release');
  assert.deepEqual(check(art),[]);
  for(const change of [{revision:'film-1.1'},{scope:'look-only'},{sourceFingerprint:''},{evidenceSha256:sha256('sheet')}]){
    assert.equal(check({...art,...change}).length,1);
  }
});
