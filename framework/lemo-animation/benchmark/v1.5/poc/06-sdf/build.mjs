import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {headParts,headSdf} from '../../lab/kingfisher/model.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));

function digest(geometries){
  const hash=crypto.createHash('sha256');
  for(const geometry of geometries){
    const position=geometry.attributes.position.array,index=geometry.index.array;
    hash.update(Buffer.from(position.buffer,position.byteOffset,position.byteLength));
    hash.update(Buffer.from(index.buffer,index.byteOffset,index.byteLength));
  }
  return hash.digest('hex').slice(0,16);
}

function summarize(geometries){
  return {
    triangles:geometries.reduce((sum,geometry)=>sum+geometry.index.count/3,0),
    vertices:geometries.reduce((sum,geometry)=>sum+geometry.attributes.position.count,0),
    hash:digest(geometries),
  };
}

const builders={
  'parts (sphere + 2 sweeps + 2 caps)':()=>Object.values(headParts()),
  'sdf cell .02':()=>[headSdf(.02)],
  'sdf cell .008':()=>[headSdf(.008)],
};

const models=[];
for(const [name,build] of Object.entries(builders)){
  const times=[];
  for(let i=0;i<5;i++){
    const started=performance.now();
    build();
    times.push(performance.now()-started);
  }
  times.sort((a,b)=>a-b);
  const first=summarize(build()),second=summarize(build());
  models.push({name,triangles:first.triangles,vertices:first.vertices,
    medianBuildMs:+times[2].toFixed(1),minBuildMs:+times[0].toFixed(1),
    deterministic:first.hash===second.hash,hash:first.hash});
}

const report={generated:'2026-12-06',node:process.version,models};
const file=path.join(here,'evidence-build.json');
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
for(const model of models)console.log(model);
console.log('wrote',file);
