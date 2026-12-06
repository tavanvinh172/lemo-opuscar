import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(here,'../../lab/ripple/out');

const rois={
  ringLeft:[375,920,110,70],
  ringRight:[700,925,95,60],
  impact:[490,925,180,45],
  control:[40,1180,320,110],
};

function profile(image,[x,y,width,height]){
  const values=[];
  for(let row=y;row<y+height;row++)for(let column=x;column<x+width;column++){
    const index=(row*image.width+column)*image.channels;
    values.push(.2126*image.data[index]+.7152*image.data[index+1]+.0722*image.data[index+2]);
  }
  const sorted=[...values].sort((a,b)=>a-b);
  const median=sorted[Math.floor(sorted.length/2)];
  const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
  const variance=values.reduce((sum,value)=>sum+(value-mean)**2,0)/values.length;
  return {
    mean:+mean.toFixed(2),
    median:+median.toFixed(2),
    std:+Math.sqrt(variance).toFixed(2),
    max:+sorted[sorted.length-1].toFixed(2),
    min:+sorted[0].toFixed(2),
    crestPixels:values.filter(value=>value>median+20).length,
    troughPixels:values.filter(value=>value<median-10).length,
    pixels:values.length,
  };
}

const frames=[812,828,838];
const report={generated:'2026-12-06',source:'lab/ripple/out',rois,frames:{}};

for(const frame of frames){
  const before=decodePng(path.join(out,`before-${frame}.png`));
  const after=decodePng(path.join(out,`after-${frame}.png`));
  const entry={};
  for(const [name,roi] of Object.entries(rois)){
    const a=profile(before,roi),b=profile(after,roi);
    entry[name]={roi,before:a,after:b,delta:{
      mean:+(b.mean-a.mean).toFixed(2),
      std:+(b.std-a.std).toFixed(2),
      max:+(b.max-a.max).toFixed(2),
      crestPixels:b.crestPixels-a.crestPixels,
      troughPixels:b.troughPixels-a.troughPixels,
    }};
  }
  report.frames[frame]=entry;
}

const file=path.join(here,'evidence-ripple.json');
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
for(const [frame,entry] of Object.entries(report.frames)){
  console.log(`frame ${frame}`);
  for(const [name,value] of Object.entries(entry)){
    console.log(`  ${name.padEnd(10)} mean ${value.before.mean}→${value.after.mean} (${value.delta.mean>=0?'+':''}${value.delta.mean})  std ${value.before.std}→${value.after.std}  max ${value.before.max}→${value.after.max}  crest ${value.before.crestPixels}→${value.after.crestPixels}  trough ${value.before.troughPixels}→${value.after.troughPixels}`);
  }
}
console.log('wrote',file);
