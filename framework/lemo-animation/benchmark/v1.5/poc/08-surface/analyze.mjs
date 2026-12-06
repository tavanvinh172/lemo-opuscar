import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(here,'../../lab/surface/out');
const frames=[780,1000];
const variants=['after','CausticOnly','FresnelOnly'];
const threshold=2;

function luminance(image,index){
  return .2126*image.data[index]+.7152*image.data[index+1]+.0722*image.data[index+2];
}

// 4-connected blobs: the footprint is the largest one, so stray bright pixels cannot join it.
function blobs(mask,width,height){
  const seen=new Uint8Array(mask.length),stack=[];
  let components=0,largest=0;
  for(let start=0;start<mask.length;start++){
    if(!mask[start]||seen[start])continue;
    components++;
    let size=0;
    stack.push(start);seen[start]=1;
    while(stack.length){
      const index=stack.pop();size++;
      const x=index%width,y=(index-x)/width;
      if(x>0&&mask[index-1]&&!seen[index-1]){seen[index-1]=1;stack.push(index-1);}
      if(x<width-1&&mask[index+1]&&!seen[index+1]){seen[index+1]=1;stack.push(index+1);}
      if(y>0&&mask[index-width]&&!seen[index-width]){seen[index-width]=1;stack.push(index-width);}
      if(y<height-1&&mask[index+width]&&!seen[index+width]){seen[index+width]=1;stack.push(index+width);}
    }
    if(size>largest)largest=size;
  }
  return {components,largest};
}

// The footprint still draws the shader's plane as a white disc over everything else; the film grade tints it
// to about (224,233,230), so the test is a near-white threshold followed by the largest connected blob.
const white=[215,225,215];
function footprintMask(file){
  const image=decodePng(file);
  const {width,height,channels}=image;
  const raw=new Uint8Array(width*height);
  for(let pixel=0;pixel<raw.length;pixel++){
    const index=pixel*channels;
    if(image.data[index]>=white[0]&&image.data[index+1]>=white[1]&&image.data[index+2]>=white[2])raw[pixel]=1;
  }
  const {components,largest}=blobs(raw,width,height);
  const mask=new Uint8Array(raw.length);
  let area=0,minX=width,maxX=-1,minY=height,maxY=-1;
  const seen=new Uint8Array(raw.length),stack=[];
  for(let start=0;start<raw.length;start++){
    if(!raw[start]||seen[start])continue;
    const pixels=[];let size=0;
    stack.push(start);seen[start]=1;
    while(stack.length){
      const index=stack.pop();size++;pixels.push(index);
      const x=index%width,y=(index-x)/width;
      if(x>0&&raw[index-1]&&!seen[index-1]){seen[index-1]=1;stack.push(index-1);}
      if(x<width-1&&raw[index+1]&&!seen[index+1]){seen[index+1]=1;stack.push(index+1);}
      if(y>0&&raw[index-width]&&!seen[index-width]){seen[index-width]=1;stack.push(index-width);}
      if(y<height-1&&raw[index+width]&&!seen[index+width]){seen[index+width]=1;stack.push(index+width);}
    }
    if(size!==largest)continue;
    for(const index of pixels){
      mask[index]=1;area++;
      const x=index%width,y=(index-x)/width;
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
  }
  return {mask,area,components,bbox:area?[minX,minY,maxX-minX+1,maxY-minY+1]:null};
}

function sha256(file){
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const round=(value,digits=3)=>+value.toFixed(digits);

function measure(before,variantFile,footprint){
  const after=decodePng(variantFile);
  const {width,height,channels}=before;
  let changedInside=0,changedOutside=0,insidePixels=0,outsidePixels=0;
  let deltaInside=0,deltaOutside=0,maxInside=0,maxOutside=0,brightInside=0;
  let minX=width,maxX=-1,minY=height,maxY=-1;
  for(let pixel=0;pixel<width*height;pixel++){
    const index=pixel*channels;
    const difference=Math.max(
      Math.abs(before.data[index]-after.data[index]),
      Math.abs(before.data[index+1]-after.data[index+1]),
      Math.abs(before.data[index+2]-after.data[index+2]));
    const delta=luminance(after,index)-luminance(before,index);
    if(footprint.mask[pixel]){
      insidePixels++;deltaInside+=delta;
      if(delta>maxInside)maxInside=delta;
      if(delta>8)brightInside++;
    }else{
      outsidePixels++;deltaOutside+=delta;
      if(difference>maxOutside)maxOutside=difference;
    }
    if(difference>threshold){
      if(footprint.mask[pixel])changedInside++;else changedOutside++;
      const x=pixel%width,y=(pixel-x)/width;
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
  }
  return {
    effect:{
      changedPx:changedInside,
      coverage:round(changedInside/Math.max(insidePixels,1),4),
      meanLumaDelta:round(deltaInside/Math.max(insidePixels,1),3),
      brightShare:round(brightInside/Math.max(insidePixels,1),4),
      maxLumaDelta:round(maxInside,1),
      bbox:changedInside?[minX,minY,maxX-minX+1,maxY-minY+1]:null,
    },
    control:{
      pixels:outsidePixels,
      changedPx:changedOutside,
      meanLumaDelta:round(deltaOutside/Math.max(outsidePixels,1),6),
      maxChannelDelta:maxOutside,
    },
    sha256:sha256(variantFile),
  };
}

const report={
  generated:'2026-12-06',
  source:'lab/surface/out',
  method:`before = film frame, variants = the same frame with WaterSurfaceFx added (after = default settings, CausticOnly = fresnel 0, FresnelOnly = caustic 0), footprint = white disc of the overlay plane. A pixel counts as changed when any channel differs by more than ${threshold}. Control = every pixel outside the footprint.`,
  frames:{},
};

for(const frame of frames){
  const beforeFile=path.join(out,`before-${frame}.png`);
  const footprintFile=path.join(out,`footprint-${frame}.png`);
  const before=decodePng(beforeFile);
  const footprint=footprintMask(footprintFile);
  const entry={
    time:+(frame/24).toFixed(3),
    footprint:{areaPx:footprint.area,components:footprint.components,bbox:footprint.bbox,sha256:sha256(footprintFile)},
    before:{sha256:sha256(beforeFile)},
    variants:{},
  };
  for(const variant of variants)entry.variants[variant]=measure(before,path.join(out,`${variant}-${frame}.png`),footprint);
  report.frames[frame]=entry;
}

const file=path.join(here,'evidence-surface.json');
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
console.log('wrote',file);
