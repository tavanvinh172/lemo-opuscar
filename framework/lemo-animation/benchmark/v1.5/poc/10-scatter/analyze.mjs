import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';
import {habitatScatter,productionEnvironments} from '../../../../runtime/environments/production/layout.mjs';
import {scatterVariety} from '../../../../runtime/environments/production/variety.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(here,'..','..','lab','scatter','out');
const variety=JSON.parse(fs.readFileSync(path.join(here,'..','..','lab','scatter','variety.json'),'utf8'));

const sets={
  Mangrove:{id:'mangrove-tide',seed:37,density:1.08,patches:{quantity:14,bounds:[-5.6,5.6,-5.9,-1.5]},frames:[300,1000],
    fallback:{shapes:['strap'],palettes:['kelp'],density:.64}},
  Reef:{id:'reef-garden',seed:16,density:1,patches:{quantity:21,bounds:[-6.1,6.1,-7.42,-.9]},frames:[300],
    fallback:{shapes:['strap'],palettes:['kelp'],density:.82}},
  Forest:{id:'canopy-ravine',seed:16,density:1,patches:{quantity:24,bounds:[-5.7,5.7,-7.5,-.76]},frames:[300],
    fallback:{shapes:['blade','broad'],palettes:['garden','canopy'],density:.9}},
};

const luma=(image,index)=>.2126*image.data[index]+.7152*image.data[index+1]+.0722*image.data[index+2];
const chroma=(image,index)=>Math.max(image.data[index],image.data[index+1],image.data[index+2])-
  Math.min(image.data[index],image.data[index+1],image.data[index+2]);

function maskOf(file){
  const image=decodePng(file);
  const mask=new Uint8Array(image.width*image.height);
  for(let i=0;i<mask.length;i++){
    const index=i*image.channels;
    mask[i]=image.data[index]>127&&image.data[index+1]>127&&image.data[index+2]>127?1:0;
  }
  return {mask,width:image.width,height:image.height};
}

function morph(mask,width,height,radius,grow){
  let current=mask;
  for(let step=0;step<radius;step++){
    const next=new Uint8Array(current);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x;
      if(current[i]===(grow?1:0))continue;
      const hit=(x>0&&current[i-1]===(grow?1:0))||(x<width-1&&current[i+1]===(grow?1:0))||
        (y>0&&current[i-width]===(grow?1:0))||(y<height-1&&current[i+width]===(grow?1:0));
      if(hit)next[i]=grow?1:0;
    }
    current=next;
  }
  return current;
}

function regionStats(image,mask){
  let count=0,lumaSum=0,lumaSquare=0,chromaSum=0,gradient=0,gradientCount=0;
  const colours=new Set();
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++){
    const i=y*image.width+x;
    if(!mask[i])continue;
    const index=i*image.channels,value=luma(image,index);
    count++;lumaSum+=value;lumaSquare+=value*value;chromaSum+=chroma(image,index);
    colours.add((image.data[index]>>3)<<10|(image.data[index+1]>>3)<<5|(image.data[index+2]>>3));
    if(x>0&&mask[i-1]){gradient+=Math.abs(value-luma(image,index-image.channels));gradientCount++;}
    if(y>0&&mask[i-image.width]){gradient+=Math.abs(value-luma(image,index-image.width*image.channels));gradientCount++;}
  }
  if(!count)return {pixels:0};
  const mean=lumaSum/count;
  return {pixels:count,meanLuma:+mean.toFixed(2),stdLuma:+Math.sqrt(Math.max(0,lumaSquare/count-mean*mean)).toFixed(2),
    meanChroma:+(chromaSum/count).toFixed(2),localContrast:+(gradient/Math.max(1,gradientCount)).toFixed(3),
    distinctColours:colours.size};
}

function frameReport(set,frame,variant){
  const prefix=variant==='before'?'before':'after';
  const beauty=decodePng(path.join(out,`${prefix}-${set}-${frame}-beauty.png`));
  const {mask,width,height}=maskOf(path.join(out,`${prefix}-${set}-${frame}-actors.png`));
  const actor=mask.slice();
  const core=morph(actor,width,height,3,false);
  const ring=new Uint8Array(width*height);
  const outer=morph(actor,width,height,16,true),inner=morph(actor,width,height,4,true);
  for(let i=0;i<ring.length;i++)ring[i]=outer[i]&&!inner[i]?1:0;
  const environment=new Uint8Array(width*height);
  for(let i=0;i<environment.length;i++)environment[i]=outer[i]?0:1;
  return {beauty,core,ring,environment,
    environmentStats:regionStats(beauty,environment),
    actorStats:regionStats(beauty,core),
    ringStats:regionStats(beauty,ring)};
}

function changedPixels(a,b,mask){
  let changed=0,total=0,sum=0,peak=0;
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    total++;
    const index=i*a.channels;
    if(a.data[index]!==b.data[index]||a.data[index+1]!==b.data[index+1]||a.data[index+2]!==b.data[index+2]){
      changed++;
      const delta=luma(b,index)-luma(a,index);
      sum+=delta;peak=Math.max(peak,Math.abs(delta));
    }
  }
  return {pixels:total,changedPx:changed,
    meanLumaDelta:changed?+(sum/changed).toFixed(2):0,maxAbsLumaDelta:+peak.toFixed(2)};
}

function structure(set){
  const entry=sets[set],environment=productionEnvironments[entry.id];
  const base={seed:entry.seed,density:entry.density,quantity:entry.patches.quantity,bounds:entry.patches.bounds,
    heightAt:environment.heightAt,focus:[environment.focus[0],environment.focus[2]],clearance:1.12};
  const spec=variety[set];
  const before=habitatScatter(base);
  const after=scatterVariety(habitatScatter({...base,clump:spec.clump,sizeSkew:spec.sizeSkew}),
    {seed:entry.seed,...spec.tufts});
  const nearest=items=>items.map((item,i)=>Math.min(...items.filter((_,j)=>j!==i)
    .map(other=>Math.hypot(item.position[0]-other.position[0],item.position[2]-other.position[2]))));
  const quantile=(values,f)=>[...values].sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(values.length*f))];
  const cells=items=>new Set(items.map(item=>Math.floor(item.position[0])+':'+Math.floor(item.position[2]))).size;
  const describe=items=>({
    count:items.length,
    sizeMean:+(items.reduce((total,item)=>total+item.scale,0)/items.length).toFixed(3),
    sizeP10:+quantile(items.map(item=>item.scale),.1).toFixed(3),
    sizeMedian:+quantile(items.map(item=>item.scale),.5).toFixed(3),
    sizeP90:+quantile(items.map(item=>item.scale),.9).toFixed(3),
    medianNearestNeighbour:+quantile(nearest(items),.5).toFixed(3),
    occupiedCells:cells(items),
    distinctShapes:new Set(items.map(item=>item.shape).filter(Boolean)).size,
    distinctPalettes:new Set(items.map(item=>item.palette?item.palette.join(''):'').filter(Boolean)).size,
    leanMax:+Math.max(...items.map(item=>Math.max(Math.abs(item.rotation[0]),Math.abs(item.rotation[2])))).toFixed(3),
  });
  const beforeStats=describe(before);
  // The stage paints the unvaried set from its own fallbacks, so count those instead of reporting zero.
  beforeStats.distinctShapes=entry.fallback.shapes.length;
  beforeStats.distinctPalettes=entry.fallback.palettes.length;
  beforeStats.leanMax=0;
  return {before:beforeStats,after:describe(after)};
}

const report={generated:new Date().toISOString(),baseline:'7eb0896',
  note:'Luminance and chroma are sRGB 0-255. Salience is the actor core minus the ring around it. '+
    'The actor core is the actor mask eroded by 3 px, which removes the anti-aliased rim where the actor '+
    'blends with whatever stands behind it; the ring is the band 4 to 16 px outside the mask. '+
    'Variety changes only environment options, so a change inside the core would mean the actor itself moved.',
  sets:{}};

for(const [set,entry] of Object.entries(sets)){
  const frames={};
  for(const frame of entry.frames){
    const before=frameReport(set,frame,'before'),after=frameReport(set,frame,'after');
    const salience=variant=>({
      luminance:+(variant.actorStats.meanLuma-variant.ringStats.meanLuma).toFixed(2),
      chroma:+(variant.actorStats.meanChroma-variant.ringStats.meanChroma).toFixed(2),
      absoluteLuminance:+Math.abs(variant.actorStats.meanLuma-variant.ringStats.meanLuma).toFixed(2),
    });
    frames[frame]={
      environment:{before:before.environmentStats,after:after.environmentStats,
        deltaStdLuma:+(after.environmentStats.stdLuma-before.environmentStats.stdLuma).toFixed(2),
        deltaLocalContrast:+(after.environmentStats.localContrast-before.environmentStats.localContrast).toFixed(3),
        deltaDistinctColours:after.environmentStats.distinctColours-before.environmentStats.distinctColours},
      actor:{before:before.actorStats,after:after.actorStats},
      ring:{before:before.ringStats,after:after.ringStats},
      salience:{before:salience(before),after:salience(after),
        deltaAbsoluteLuminance:+(salience(after).absoluteLuminance-salience(before).absoluteLuminance).toFixed(2)},
      controls:{
        actorCore:changedPixels(before.beauty,after.beauty,before.core),
        environment:changedPixels(before.beauty,after.beauty,before.environment),
      },
    };
  }
  report.sets[set]={frames,structure:structure(set)};
}

fs.writeFileSync(path.join(here,'evidence-scatter.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
