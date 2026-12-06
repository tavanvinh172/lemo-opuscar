import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';
import {hazeBands,hazeClarity} from '../../../../runtime/environments/production/haze.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const lab=path.resolve(here,'../../lab/haze');
const out=path.join(lab,'out');
const bands=hazeBands(JSON.parse(fs.readFileSync(path.join(lab,'bands.json'),'utf8')).bands);
const far=24,threshold=2,border=2,frames=[150,300,780,1000];
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const luma=(r,g,b)=>.2126*r+.7152*g+.0722*b;
const depthOf=value=>(value/255)/.98*far;
const round=(value,digits=4)=>+value.toFixed(digits);
const hex=color=>[1,3,5].map(index=>parseInt(color.slice(index,index+2),16));
const smoothstep=(edge0,edge1,value)=>{const t=Math.min(1,Math.max(0,(value-edge0)/(edge1-edge0)));return t*t*(3-2*t);};
const amounts=(depth)=>bands.map(band=>band.strength*smoothstep(band.start,band.start+band.range,depth));
const bandColors=bands.map(band=>hex(band.color));

// The shader mixes toward each band colour in display space, in band order.
function predict(pixel,depth){
  const mix=amounts(depth);
  return pixel.map((value,channel)=>{
    let result=value;
    for(let index=0;index<bands.length;index++)
      result=result+(bandColors[index][channel]-result)*mix[index];
    return result;
  });
}

// A mask pixel counts only when it stays inside the mask for `radius` pixels, so antialiased borders stay out of the controls.
function erode(image,radius){
  const {width,height,channels,data}=image;
  let mask=new Uint8Array(width*height);
  for(let i=0;i<mask.length;i++)mask[i]=data[i*channels]>=128?1:0;
  for(let pass=0;pass<radius;pass++){
    const next=new Uint8Array(mask.length);
    for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
      const i=y*width+x;
      if(mask[i]&&mask[i-1]&&mask[i+1]&&mask[i-width]&&mask[i+width])next[i]=1;
    }
    mask=next;
  }
  return mask;
}

function layer(){return {pixels:0,changedPx:0,lumaSum:0,maxChannelDelta:0};}
function close(stats){
  const {pixels,changedPx,lumaSum,maxChannelDelta}=stats;
  return {pixels,changedPx,changedShare:round(changedPx/Math.max(1,pixels)),
    meanLumaDelta:round(lumaSum/Math.max(1,pixels),3),maxChannelDelta};
}
function pearson(pairs){
  const n=pairs.length;
  if(n<3)return null;
  const meanX=pairs.reduce((sum,[x])=>sum+x,0)/n,meanY=pairs.reduce((sum,[,y])=>sum+y,0)/n;
  let xy=0,xx=0,yy=0;
  for(const [x,y] of pairs){xy+=(x-meanX)*(y-meanY);xx+=(x-meanX)**2;yy+=(y-meanY)**2;}
  return xx===0||yy===0?null:round(xy/Math.sqrt(xx*yy));
}

const report={far,bands,threshold,border,frames:[],files:{}};
for(const frame of frames){
  const before=decodePng(path.join(out,`before-${frame}.png`));
  const after=decodePng(path.join(out,`after-${frame}.png`));
  const depth=decodePng(path.join(out,`depth-${frame}.png`));
  const actorFull=erode(decodePng(path.join(out,`actors-${frame}.png`)),0);
  const propFull=erode(decodePng(path.join(out,`props-${frame}.png`)),0);
  const actorMask=erode(decodePng(path.join(out,`actors-${frame}.png`)),border);
  const propMask=erode(decodePng(path.join(out,`props-${frame}.png`)),border);
  const transparent=decodePng(path.join(out,`transparent-${frame}.png`));
  for(const [name,image] of Object.entries({after,depth,transparent})){
    if(image.width!==before.width||image.height!==before.height)throw new Error(`Size mismatch in ${name}-${frame}`);
  }
  const layers={environment:layer(),environmentClear:layer(),actors:layer(),actorBorder:layer(),props:layer(),propBorder:layer(),sky:layer()};
  const buckets=new Map();
  const residual={pixels:0,sum:0,max:0,errors:[]};
  const total=before.width*before.height;
  for(let i=0;i<total;i++){
    const index=i*before.channels;
    const isActor=actorMask[i]===1,isProp=propMask[i]===1;
    const raw=depth.data[i*depth.channels];
    const isSky=raw>=255;
    const covered=transparent.data[i*transparent.channels]>=128;
    const name=isActor?'actors':isProp?'props':actorFull[i]?'actorBorder':propFull[i]?'propBorder'
      :isSky?'sky':'environment';
    const pixel=[before.data[index],before.data[index+1],before.data[index+2]];
    const next=[after.data[index],after.data[index+1],after.data[index+2]];
    const deltas=next.map((value,channel)=>value-pixel[channel]);
    const delta=luma(...deltas);
    const changed=deltas.some(value=>Math.abs(value)>threshold);
    const stats=layers[name];
    stats.pixels++;stats.lumaSum+=delta;
    if(changed)stats.changedPx++;
    stats.maxChannelDelta=Math.max(stats.maxChannelDelta,...deltas.map(Math.abs));
    if(name!=='environment'&&name!=='environmentClear')continue;
    const metres=depthOf(raw);
    if(!covered){
      const clear=layers.environmentClear;
      clear.pixels++;clear.lumaSum+=delta;
      if(changed)clear.changedPx++;
      clear.maxChannelDelta=Math.max(clear.maxChannelDelta,...deltas.map(Math.abs));
      const predicted=predict(pixel,metres);
      const error=Math.max(...predicted.map((value,channel)=>Math.abs(value-next[channel])));
      residual.pixels++;residual.sum+=error;residual.max=Math.max(residual.max,error);residual.errors.push(error);
    }
    const key=Math.floor(metres);
    const bucket=buckets.get(key)??{depth:[key,key+1],pixels:0,changedPx:0,lumaSum:0,predictedSum:0,expectedSum:0};
    bucket.pixels++;bucket.lumaSum+=delta;
    bucket.predictedSum+=luma(...predict(pixel,metres))-luma(...pixel);
    bucket.expectedSum+=1-hazeClarity(metres,bands);
    if(changed)bucket.changedPx++;
    buckets.set(key,bucket);
  }
  const depthBuckets=[...buckets.values()].sort((a,b)=>a.depth[0]-b.depth[0])
    .filter(bucket=>bucket.pixels>=2000)
    .map(bucket=>({depth:bucket.depth,pixels:bucket.pixels,
      changedShare:round(bucket.changedPx/bucket.pixels),
      meanLumaDelta:round(bucket.lumaSum/bucket.pixels,3),
      predictedLumaDelta:round(bucket.predictedSum/bucket.pixels,3),
      expectedHaze:round(bucket.expectedSum/bucket.pixels)}));
  const nearField=depthBuckets.filter(bucket=>bucket.depth[1]<=bands[0].start);
  report.frames.push({
    frame,
    layers:Object.fromEntries(Object.entries(layers).map(([name,stats])=>[name,close(stats)])),
    formulaResidual:{pixels:residual.pixels,meanAbs:round(residual.sum/Math.max(1,residual.pixels),3),
      p99:round(Float32Array.from(residual.errors).sort()[Math.floor(residual.errors.length*.99)],2),
      above8:residual.errors.filter(value=>value>8).length,maxAbs:round(residual.max,2)},
    depthBuckets,
    nearFieldPixels:nearField.reduce((sum,bucket)=>sum+bucket.pixels,0),
    nearFieldChangedPx:nearField.reduce((sum,bucket)=>sum+Math.round(bucket.changedShare*bucket.pixels),0),
    predictedVsMeasuredCorrelation:pearson(depthBuckets.map(bucket=>[bucket.predictedLumaDelta,bucket.meanLumaDelta])),
  });
  for(const name of ['before','after','depth','actors','props','transparent'])
    report.files[`${name}-${frame}.png`]=sha(path.join(out,`${name}-${frame}.png`));
}

report.controls={
  actorsChangedPx:report.frames.reduce((sum,item)=>sum+item.layers.actors.changedPx,0),
  propsChangedPx:report.frames.reduce((sum,item)=>sum+item.layers.props.changedPx,0),
  skyChangedPx:report.frames.reduce((sum,item)=>sum+item.layers.sky.changedPx,0),
  nearFieldChangedPx:report.frames.reduce((sum,item)=>sum+item.nearFieldChangedPx,0),
};
report.borders={
  actorBorderPx:report.frames.reduce((sum,item)=>sum+item.layers.actorBorder.pixels,0),
  actorBorderChangedPx:report.frames.reduce((sum,item)=>sum+item.layers.actorBorder.changedPx,0),
  propBorderPx:report.frames.reduce((sum,item)=>sum+item.layers.propBorder.pixels,0),
  propBorderChangedPx:report.frames.reduce((sum,item)=>sum+item.layers.propBorder.changedPx,0),
};
report.environmentChangedPx=report.frames.reduce((sum,item)=>sum+item.layers.environment.changedPx,0);
fs.writeFileSync(path.join(here,'evidence-haze.json'),JSON.stringify(report,null,2)+'\n');

for(const item of report.frames){
  console.log(`frame ${item.frame}`);
  for(const [name,stats] of Object.entries(item.layers))
    console.log(`  ${name.padEnd(16)} px ${String(stats.pixels).padStart(7)}  changed ${String(stats.changedPx).padStart(7)}`
      +` (${(stats.changedShare*100).toFixed(1)}%)  meanΔL ${stats.meanLumaDelta.toFixed(2)}  maxΔ ${stats.maxChannelDelta}`);
  console.log('  depth: '+item.depthBuckets.map(bucket=>
    `${bucket.depth[0]}-${bucket.depth[1]}m Δ${bucket.meanLumaDelta.toFixed(1)}/pred ${bucket.predictedLumaDelta.toFixed(1)}`).join(' | '));
  console.log(`  residual mean ${item.formulaResidual.meanAbs} p99 ${item.formulaResidual.p99}`
    +` above8 ${item.formulaResidual.above8}/${item.formulaResidual.pixels} max ${item.formulaResidual.maxAbs}`
    +`  · near field ${item.nearFieldPixels} px changed ${item.nearFieldChangedPx}`
    +`  · correlation ${item.predictedVsMeasuredCorrelation}`);
}
console.log('controls',report.controls);
console.log('borders',report.borders,'environment changed',report.environmentChangedPx);
