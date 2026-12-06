import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(here,'../../lab/splash/out');
const frames=[3,9,16,22];
const view={target:[0,.07,0],position:[0,.44,2.3],fov:34};
const size=[1080,1920];

function luminance(image,x,y){
  const index=(y*image.width+x)*image.channels;
  return .2126*image.data[index]+.7152*image.data[index+1]+.0722*image.data[index+2];
}

function silhouette(file){
  const image=decodePng(file);
  const {width,height}=image;
  const mask=new Uint8Array(width*height);
  let area=0,minX=width,maxX=-1,minY=height,maxY=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(luminance(image,x,y)>128){
      mask[y*width+x]=1;area++;
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
  }
  const {components,largest}=blobs(mask,width,height);
  return area?{area,components,largest,bbox:[minX,minY,maxX-minX+1,maxY-minY+1],topY:minY,bottomY:maxY}
    :{area:0,components:0,largest:0,bbox:null,topY:null,bottomY:null};
}

// 4-connected blobs: how many separate shapes the eye has to parse, and how big the biggest one is.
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

// Same camera as runtime/art/camera.jsx: perspective, vertical fov, lookAt with up (0,1,0).
function project(point){
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const normalize=a=>{const length=Math.hypot(...a);return a.map(v=>v/length);};
  const forward=normalize(sub(view.target,view.position));
  const right=normalize(cross(forward,[0,1,0]));
  const up=cross(right,forward);
  const relative=sub(point,view.position);
  const x=relative[0]*right[0]+relative[1]*right[1]+relative[2]*right[2];
  const y=relative[0]*up[0]+relative[1]*up[1]+relative[2]*up[2];
  const z=-(relative[0]*forward[0]+relative[1]*forward[1]+relative[2]*forward[2]);
  const focus=1/Math.tan(view.fov*Math.PI/360),aspect=size[0]/size[1];
  return [((focus/aspect)*x/-z*.5+.5)*size[0],(1-(focus*y/-z*.5+.5))*size[1]];
}

const waterline=project([0,0,0])[1];
const report={generated:'2026-12-06',source:'lab/splash/out',resolution:size,
  camera:view,waterlineY:+waterline.toFixed(1),
  note:'Mask stills render the same geometry white on black; heightPx = waterlineY - topY of the silhouette.',
  frames:{}};

for(const frame of frames){
  const before=silhouette(path.join(out,`SplashBeforeMask-${frame}.png`));
  const after=silhouette(path.join(out,`SplashAfterMask-${frame}.png`));
  report.frames[frame]={
    age:+(frame/24).toFixed(3),
    before:{...before,heightPx:before.topY===null?0:+(waterline-before.topY).toFixed(1)},
    after:{...after,heightPx:after.topY===null?0:+(waterline-after.topY).toFixed(1)},
    areaGain:after.area-before.area,
    heightGain:after.topY===null||before.topY===null?null:+(before.topY-after.topY).toFixed(1),
  };
}

const file=path.join(here,'evidence-splash.json');
fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
console.log('wrote',file);
