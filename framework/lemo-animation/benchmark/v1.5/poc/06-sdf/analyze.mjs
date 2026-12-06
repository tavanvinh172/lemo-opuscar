import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(here,'../../lab/kingfisher/out');

function luminance(image,x,y){
  const index=(y*image.width+x)*image.channels;
  return .2126*image.data[index]+.7152*image.data[index+1]+.0722*image.data[index+2];
}

function maskOf(image){
  const {width,height}=image;
  const mask=new Uint8Array(width*height);
  let area=0,minX=width,maxX=-1,minY=height,maxY=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(luminance(image,x,y)>128){
      mask[y*width+x]=1;area++;
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
  }
  const top=new Int32Array(width).fill(-1),bottom=new Int32Array(width).fill(-1);
  for(let x=0;x<width;x++)for(let y=0;y<height;y++){
    if(mask[y*width+x]){if(top[x]<0)top[x]=y;bottom[x]=y;}
  }
  return {mask,area,bbox:[minX,minY,maxX-minX+1,maxY-minY+1],width,height,top,bottom};
}

function iou(a,b){
  let inter=0,union=0;
  for(let i=0;i<a.mask.length;i++){
    if(a.mask[i]||b.mask[i]){union++;if(a.mask[i]&&b.mask[i])inter++;}
  }
  return inter/union;
}

function profileDelta(a,b){
  let maxTop=0,maxBottom=0,sum=0,count=0;
  for(let x=0;x<a.width;x++){
    if(a.top[x]<0||b.top[x]<0)continue;
    const dTop=Math.abs(a.top[x]-b.top[x]),dBottom=Math.abs(a.bottom[x]-b.bottom[x]);
    maxTop=Math.max(maxTop,dTop);maxBottom=Math.max(maxBottom,dBottom);
    sum+=dTop+dBottom;count+=2;
  }
  return {maxTop,maxBottom,mean:+(sum/Math.max(1,count)).toFixed(2)};
}

// Interior crease energy: mean |Laplacian| and share of pixels above a threshold, ignoring a 4 px rim.
function crease(lit,subject,roi){
  const {width,height,mask}=subject;
  const [x0,y0,w,h]=roi??[4,4,width-8,height-8];
  let sum=0,count=0,sharp=0;
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){
    if(x<4||y<4||x>=width-4||y>=height-4)continue;
    if(!mask[y*width+x])continue;
    let interior=true;
    for(let dy=-4;dy<=4&&interior;dy++)for(let dx=-4;dx<=4;dx++){
      if(!mask[(y+dy)*width+x+dx]){interior=false;break;}
    }
    if(!interior)continue;
    const c=luminance(lit,x,y);
    const lap=Math.abs(4*c-luminance(lit,x-1,y)-luminance(lit,x+1,y)-luminance(lit,x,y-1)-luminance(lit,x,y+1));
    sum+=lap;count++;if(lap>12)sharp++;
  }
  return {meanLaplace:+(sum/Math.max(1,count)).toFixed(2),sharpShare:+(sharp/Math.max(1,count)).toFixed(4),pixels:count};
}

const variants=['HeadParts','HeadSdf','HeadSdfFine'];
const junctionRois={beakJunction:[620,850,90,160],neckJunction:[380,840,80,260]};
const masks={},report={generated:'2026-12-06',source:'lab/kingfisher/out',resolution:[1080,1920],
  junctionRois,variants:{},comparisons:{}};

for(const name of variants){
  masks[name]=maskOf(decodePng(path.join(out,name+'Mask.png')));
  const lit=decodePng(path.join(out,name+'Side.png'));
  const junctions={};
  for(const [label,roi] of Object.entries(junctionRois))junctions[label]=crease(lit,masks[name],roi);
  report.variants[name]={
    areaPx:masks[name].area,
    bbox:masks[name].bbox,
    crease:crease(lit,masks[name]),
    junctionCrease:junctions,
  };
}

for(const [a,b] of [['HeadParts','HeadSdfFine'],['HeadSdf','HeadSdfFine'],['HeadParts','HeadSdf']]){
  report.comparisons[a+' vs '+b]={
    iou:+iou(masks[a],masks[b]).toFixed(4),
    silhouette:profileDelta(masks[a],masks[b]),
  };
}

const file=path.join(here,'evidence-geometry.json');
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
for(const [name,value] of Object.entries(report.variants)){
  console.log(name.padEnd(14),'area',value.areaPx,'bbox',value.bbox.join(','),'crease',JSON.stringify(value.crease));
}
for(const [name,value] of Object.entries(report.comparisons))console.log(name.padEnd(28),JSON.stringify(value));
console.log('wrote',file);
