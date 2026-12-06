// PoC 12 — đo rig và animation của Bói cá. Chạy: node benchmark/v1.5/poc/12-rig/analyze.mjs
// Mọi số đo lấy từ model (runtime/characters/kingfisher) và từ mask đã render; không sửa ảnh.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {decodePng} from '../04-palette/png.mjs';
import {sampleCharacter} from '../../../../runtime/characters/catalog.mjs';
import {rotatePoint} from '../../../../runtime/interaction/landmarks.mjs';
import {gripDirection,headSpec,kingfisherBody,kingfisherHead,legMeshes,legSolution,legSpec,neckPivot,
  shoulder,tailBase,tailGeometry,tailLength,toLocal,wingDeform,wingGeometry,wingPoint} from '../../../../runtime/characters/kingfisher/model.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(here,'../../lab/kingfisher-rig/out');

// Số liệu tham chiếu của Alcedo atthis (xem PROOF.md, mục Nguồn).
const reference={
  lengthCm:16.5,lengthRangeCm:[16,18],wingspanCm:25,wingspanRangeCm:[24,26],
  wingChordMm:73.3,tailMm:32.3,tarsusMm:9.9,billMm:42.2,massG:[30,46],
};
const views={
  side:{target:[.05,-.05,0],position:[.05,-.05,8],fov:30},
  threeQuarter:{target:[.05,-.05,0],position:[4.6,1.5,6.4],fov:30},
};
const perchAxis=[1,0,0];
const sample=(behavior,frame,params={},progress)=>sampleCharacter('boi',{behavior,frame,fps:24,params,progress});
const perch=sample('perch',0,{perchAxis});
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const digest=geometry=>createHash('sha256')
  .update(Buffer.from(geometry.attributes.position.array.buffer)).digest('hex');
const triangles=geometry=>geometry.index.count/3;

// ---------- 1. Giải phẫu ----------
function anatomy(){
  const {landmarks}=perch;
  const lengthUnits=distance(landmarks.beakTip,landmarks.tailTip);
  const cmPerUnit=reference.lengthCm/lengthUnits;
  // Cánh gập: từ cổ tay (u=0) tới mút lông bay (u=1), đo trên trục thân.
  const foldedTip=wingPoint(1,0,1,.5),foldedRoot=wingPoint(1,0,0,.5);
  const foldedChord=Math.hypot(foldedTip[0]-foldedRoot[0],foldedTip[1]-foldedRoot[1]);
  // Cánh xòe: sải cánh tính từ đường giữa thân tới mút cánh ở spread = 1.
  const tip=wingPoint(1,1,1,.5);
  const halfSpan=shoulder[2]+Math.abs(tip[2]);
  const billVisible=headSpec.beakTip[0]-.17;
  const measure=(name,units,referenceCm,note)=>({name,units:+units.toFixed(4),cm:+(units*cmPerUnit).toFixed(2),
    referenceCm,ratio:+(units*cmPerUnit/referenceCm).toFixed(3),note});
  return {
    cmPerUnit:+cmPerUnit.toFixed(4),
    lengthUnits:+lengthUnits.toFixed(4),
    measures:[
      measure('Chiều dài mỏ – mút đuôi',lengthUnits,reference.lengthCm,'đặt thẳng cơ thể'),
      measure('Sải cánh (xòe)',2*halfSpan,reference.wingspanCm,'từ đường giữa thân tới mút cánh'),
      measure('Cánh gập (cổ tay – mút)',foldedChord,reference.wingChordMm/10,'đo trên trục thân'),
      measure('Đuôi',tailLength,reference.tailMm/10,'từ gốc đuôi tới mút'),
      measure('Cổ chân (tarsus)',legSpec.lower,reference.tarsusMm/10,'đoạn dưới của chân'),
      measure('Mỏ (từ viền lông)',billVisible,reference.billMm/10,'từ viền lông tới mút mỏ'),
    ],
  };
}

// ---------- 2. Chi phí dựng hình ----------
// Cánh và chân là hai bên đối xứng: mỗi hàng đo một bên, tổng ngân sách tính hai lần.
function cost(){
  const parts={body:kingfisherBody,head:kingfisherHead,wing:()=>wingGeometry(1),tail:tailGeometry};
  const mirrored={wing:true};
  const rows=[];
  for(const [name,build] of Object.entries(parts)){
    const times=[];
    let geometry;
    for(let i=0;i<5;i++){const start=performance.now();geometry=build();times.push(performance.now()-start);}
    rows.push({part:name,mirrored:mirrored[name]===true,triangles:triangles(geometry),
      vertices:geometry.attributes.position.count,buildMs:+median(times).toFixed(2),
      digest:digest(geometry).slice(0,16)});
    geometry.dispose();
  }
  const legGeometry=legMeshes(1,perch.pose);
  rows.push({part:'leg+toes',mirrored:true,triangles:legGeometry.reduce((sum,g)=>sum+triangles(g),0),
    vertices:legGeometry.reduce((sum,g)=>sum+g.attributes.position.count,0),
    buildMs:null,digest:null});
  legGeometry.forEach(g=>g.dispose());
  const total=rows.reduce((sum,row)=>sum+row.triangles*(row.mirrored?2:1),0);
  const budget=150000;
  return {rows,totalTriangles:total,budget,insideBudget:total<=budget};
}

// ---------- 3. Tiếp xúc IK ----------
function ik(){
  const rows=[];
  for(const axis of [[1,0,0],[0,0,1]]){
    const first=sample('bob',0,{perchAxis:axis}).pose;
    let worst=0,clamped=0;
    for(let frame=0;frame<48;frame++){
      const pose=sample('bob',frame,{perchAxis:axis}).pose;
      for(const side of [1,-1]){
        const foot=toLocal(side>0?pose.feet.left:pose.feet.right,pose);
        const leg=legSolution(side,foot,pose.grip,gripDirection(axis,pose));
        if(leg.clamped)clamped++;
        worst=Math.max(worst,distance(leg.end,foot));
      }
    }
    const spacing=distance(first.feet.left,first.feet.right);
    const axisDot=Math.abs((first.feet.left[0]-first.feet.right[0])*axis[0]+
      (first.feet.left[1]-first.feet.right[1])*axis[1]+(first.feet.left[2]-first.feet.right[2])*axis[2])/spacing;
    rows.push({perchAxis:axis,frames:48,clamped,worstFootError:worst,footSpacing:+spacing.toFixed(4),
      spacingAlongAxis:+axisDot.toFixed(6),feetConstant:JSON.stringify(first.feet)===JSON.stringify(sample('bob',47,{perchAxis:axis}).pose.feet)});
  }
  const air=sample('dive',10,{},10/48).pose;
  const foot=toLocal(air.feet.left,air);
  const leg=legSolution(1,foot,air.grip,[-1,0,0],air.legPole);
  rows.push({mode:'dive',grip:air.grip,clamped:leg.clamped,toeTipX:+leg.toes[0].at(-1)[0].toFixed(4),
    toeRootX:+leg.toes[0][0][0].toFixed(4),footLocal:foot.map(v=>+v.toFixed(4))});
  return rows;
}

// ---------- 4. Tính liên tục của animation ----------
function continuity(){
  const rows=[];
  const fields=['yaw','pitch','spread','flap','tailPitch','headYaw','headPitch'];
  for(const [behavior,params] of [['perch',{perchAxis}],['bob',{perchAxis}],['hover',{}],['dive',{from:[0,0,0],to:[.9,-2.4,0]}]]){
    const frames=48;
    const poses=Array.from({length:frames+1},(_,i)=>behavior==='dive'
      ?sample('dive',i,params,i/frames).pose:sample(behavior,i,params).pose);
    const deltas={position:0,beakTip:0};
    for(const field of fields)deltas[field]=0;
    for(let i=1;i<poses.length;i++){
      const a=poses[i-1],b=poses[i];
      deltas.position=Math.max(deltas.position,distance(a.position,b.position));
      for(const field of fields)deltas[field]=Math.max(deltas[field],Math.abs((b[field]??0)-(a[field]??0)));
    }
    // Mốc mỏ di chuyển tối đa mỗi khung, đo bằng landmarks để gộp mọi khớp.
    let beak=0;
    for(let i=1;i<poses.length;i++){
      const a=sampleCharacter('boi',{behavior,frame:i-1,fps:24,params,progress:behavior==='dive'?(i-1)/frames:undefined}).landmarks.beakTip;
      const b=sampleCharacter('boi',{behavior,frame:i,fps:24,params,progress:behavior==='dive'?i/frames:undefined}).landmarks.beakTip;
      beak=Math.max(beak,distance(a,b));
    }
    rows.push({behavior,frames,
      maxDelta:Object.fromEntries(Object.entries(deltas).map(([k,v])=>[k,+v.toFixed(4)])),
      maxBeakStep:+beak.toFixed(4)});
  }
  return rows;
}

// ---------- 5. Silhouette và khớp render ↔ model ----------
function worldTriangles(pose){
  const triangles=[];
  const frame=point=>{
    const rotated=rotatePoint(point,[0,pose.yaw??0,pose.pitch??0],'YXZ');
    return [rotated[0]+pose.position[0],rotated[1]+pose.position[1],rotated[2]+pose.position[2]];
  };
  const push=(geometry,toWorld)=>{
    const position=geometry.attributes.position,index=geometry.index;
    const at=i=>toWorld([position.getX(i),position.getY(i),position.getZ(i)]);
    for(let i=0;i<index.count;i+=3)triangles.push([at(index.getX(i)),at(index.getX(i+1)),at(index.getX(i+2))]);
  };
  const breath=1+.012*(pose.breath??0);
  push(kingfisherBody(),p=>frame([p[0],p[1]*breath,p[2]]));
  push(kingfisherHead(),p=>{
    // Hình học đầu đã được tịnh tiến về gốc cổ (kingfisherHead), nên chỉ cần xoay quanh neckPivot.
    const turned=rotatePoint(p,[pose.headRoll??0,pose.headYaw??0,pose.headPitch??0],'YXZ');
    return frame([neckPivot[0]+turned[0],neckPivot[1]+turned[1],neckPivot[2]+turned[2]]);
  });
  for(const side of [1,-1]){
    const geometry=wingGeometry(side);
    wingDeform(geometry,pose.spread??0);
    push(geometry,p=>frame(rotatePoint([p[0]+shoulder[0],p[1]+shoulder[1],p[2]+shoulder[2]*side],
      [-side*(pose.flap??0),0,0],'XYZ')));
    geometry.dispose();
  }
  push(tailGeometry(),p=>frame(rotatePoint([p[0]+tailBase[0],p[1]+tailBase[1],p[2]*(1+.6*(pose.tailSpread??0))],
    [0,0,pose.tailPitch??0],'XYZ')));
  for(const side of [1,-1])legMeshes(side,pose).forEach(geometry=>{push(geometry,frame);geometry.dispose();});
  return triangles;
}

const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function project(point,view,width,height){
  const forward=view.target.map((value,index)=>value-view.position[index]);
  const fl=Math.hypot(...forward);
  forward.forEach((value,index)=>{forward[index]=value/fl;});
  const right=cross(forward,view.up??[0,1,0]);
  const rl=Math.hypot(...right);
  right.forEach((value,index)=>{right[index]=value/rl;});
  const up=cross(right,forward);
  const r=point.map((value,index)=>value-view.position[index]);
  const depth=r[0]*forward[0]+r[1]*forward[1]+r[2]*forward[2];
  const x=r[0]*right[0]+r[1]*right[1]+r[2]*right[2];
  const y=r[0]*up[0]+r[1]*up[1]+r[2]*up[2];
  const t=Math.tan(view.fov*Math.PI/360);
  return [((x/(depth*t*(width/height)))*.5+.5)*width,(1-((y/(depth*t))*.5+.5))*height];
}

// Bao trên/dưới chính xác của hợp các tam giác đã chiếu, theo từng cột pixel.
function envelope(triangles,width){
  const top=new Float64Array(width).fill(-1),bottom=new Float64Array(width).fill(-1);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const [a,b,c] of triangles){
    const lo=Math.min(a[0],b[0],c[0]),hi=Math.max(a[0],b[0],c[0]);
    if(lo<minX)minX=lo;if(hi>maxX)maxX=hi;
    if(a[1]<minY)minY=a[1];if(b[1]<minY)minY=b[1];if(c[1]<minY)minY=c[1];
    if(a[1]>maxY)maxY=a[1];if(b[1]>maxY)maxY=b[1];if(c[1]>maxY)maxY=c[1];
    const from=Math.max(0,Math.floor(lo)),to=Math.min(width-1,Math.ceil(hi));
    for(let x=from;x<=to;x++){
      let columnTop=Infinity,columnBottom=-Infinity;
      for(const [p,q] of [[a,b],[b,c],[c,a]]){
        const [x1,y1]=p,[x2,y2]=q;
        if((x1<=x&&x2>=x)||(x2<=x&&x1>=x)){
          const y=x1===x2?Math.min(y1,y2):y1+(y2-y1)*(x-x1)/(x2-x1);
          if(y<columnTop)columnTop=y;
          if(y>columnBottom)columnBottom=y;
          if(x1===x2){if(y1>columnBottom)columnBottom=y1;if(y2>columnBottom)columnBottom=y2;}
        }
      }
      if(columnTop===Infinity)continue;
      if(top[x]<0||columnTop<top[x])top[x]=columnTop;
      if(bottom[x]<0||columnBottom>bottom[x])bottom[x]=columnBottom;
    }
  }
  return {top,bottom,bbox:[minX,minY,maxX,maxY]};
}

// Tô đặc các tam giác đã chiếu thành mặt nạ nhị phân, để so với mask đã render bằng IoU.
function rasterize(triangles,width,height){
  const mask=new Uint8Array(width*height);
  for(const [a,b,c] of triangles){
    const from=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));
    const to=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
    const top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));
    const bottom=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
    const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(area===0)continue;
    for(let y=top;y<=bottom;y++)for(let x=from;x<=to;x++){
      const px=x+.5,py=y+.5;
      const w1=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/area;
      const w2=((c[0]-b[0])*(py-b[1])-(c[1]-b[1])*(px-b[0]))/area;
      const w3=((a[0]-c[0])*(py-c[1])-(a[1]-c[1])*(px-c[0]))/area;
      if(w1>=0&&w2>=0&&w3>=0)mask[y*width+x]=1;
    }
  }
  return mask;
}

function maskOf(file,threshold){
  const image=decodePng(file);
  const {width,height}=image;
  const mask=new Uint8Array(width*height);
  const top=new Float64Array(width).fill(-1),bottom=new Float64Array(width).fill(-1);
  let area=0,minX=width,maxX=-1,minY=height,maxY=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const index=(y*width+x)*image.channels;
    if(.2126*image.data[index]+.7152*image.data[index+1]+.0722*image.data[index+2]>threshold){
      mask[y*width+x]=1;
      area++;
      if(top[x]<0)top[x]=y;
      bottom[x]=y;
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
  }
  return {width,height,area,mask,bbox:[minX,minY,maxX,maxY],top,bottom};
}

function silhouette(name,viewName,threshold){
  const file=path.join(out,name);
  if(!fs.existsSync(file))return {name,missing:true};
  const view=views[viewName];
  const mask=maskOf(file,threshold);
  const projected=worldTriangles(perch.pose).map(triangle=>triangle.map(point=>project(point,view,mask.width,mask.height)));
  const model=envelope(projected,mask.width);
  const modelMask=rasterize(projected,mask.width,mask.height);
  let inter=0,union=0,modelArea=0;
  for(let i=0;i<modelMask.length;i++){
    if(modelMask[i])modelArea++;
    if(modelMask[i]||mask.mask[i]){union++;if(modelMask[i]&&mask.mask[i])inter++;}
  }
  let columns=0,sumTop=0,sumBottom=0,maxTop=0,maxBottom=0,worstTopColumn=-1,worstBottomColumn=-1;
  for(let x=0;x<mask.width;x++){
    if(mask.top[x]<0||model.top[x]<0)continue;
    columns++;
    const dTop=Math.abs(mask.top[x]-model.top[x]),dBottom=Math.abs(mask.bottom[x]-model.bottom[x]);
    sumTop+=dTop;sumBottom+=dBottom;
    if(dTop>maxTop){maxTop=dTop;worstTopColumn=x;}
    if(dBottom>maxBottom){maxBottom=dBottom;worstBottomColumn=x;}
  }
  const bboxWidth=mask.bbox[2]-mask.bbox[0]+1,bboxHeight=mask.bbox[3]-mask.bbox[1]+1;
  return {
    name,view:viewName,maskThreshold:threshold,areaPx:mask.area,modelAreaPx:modelArea,
    iou:+(inter/union).toFixed(4),
    bboxPx:mask.bbox,bboxWidth,bboxHeight,aspect:+(bboxWidth/bboxHeight).toFixed(4),
    fillRatio:+(mask.area/(bboxWidth*bboxHeight)).toFixed(4),
    modelBboxPx:model.bbox.map(value=>+value.toFixed(1)),
    bboxDeltaPx:[+(model.bbox[0]-mask.bbox[0]).toFixed(1),+(model.bbox[1]-mask.bbox[1]).toFixed(1),
      +(model.bbox[2]-mask.bbox[2]).toFixed(1),+(model.bbox[3]-mask.bbox[3]).toFixed(1)],
    columnsCompared:columns,
    meanTopDeltaPx:+(sumTop/columns).toFixed(2),meanBottomDeltaPx:+(sumBottom/columns).toFixed(2),
    maxTopDeltaPx:+maxTop.toFixed(1),maxBottomDeltaPx:+maxBottom.toFixed(1),
    worstTopColumn,worstBottomColumn,
    worstTopPair:[mask.top[worstTopColumn],+model.top[worstTopColumn].toFixed(1)],
    worstBottomPair:[mask.bottom[worstBottomColumn],+model.bottom[worstBottomColumn].toFixed(1)],
  };
}

// ---------- 6. Độ đọc được ở cỡ nhân vật 230 px ----------
function readability(){
  const mask=maskOf(path.join(out,'RigMaskSide.png'),128);
  const bboxHeight=mask.bbox[3]-mask.bbox[1]+1;
  const scale=230/bboxHeight;
  const pxPerUnit=(mask.bbox[2]-mask.bbox[0]+1)/anatomy().lengthUnits*scale;
  const features={
    'mút mỏ (2×beakR2)':2*headSpec.beakR2,
    'mút ngón chân':2*.0055,
    'mút đuôi':2*.012,
    'mắt':2*.046,
    'thân (bề ngang)':2*.292,
  };
  return {characterHeightPx:230,fullResolutionBboxHeightPx:bboxHeight,scale:+scale.toFixed(4),
    pxPerUnit:+pxPerUnit.toFixed(1),
    featuresPx:Object.fromEntries(Object.entries(features).map(([name,units])=>[name,+(units*pxPerUnit).toFixed(2)]))};
}

// ---------- 7. Xác định ----------
function determinism(){
  const first=sample('dive',12,{},12/48).pose,second=sample('dive',12,{},12/48).pose;
  return {poseDigest:createHash('sha256').update(JSON.stringify(first)).digest('hex').slice(0,16),
    repeatDigest:createHash('sha256').update(JSON.stringify(second)).digest('hex').slice(0,16),
    identical:JSON.stringify(first)===JSON.stringify(second)};
}

const evidence={
  generatedAt:new Date().toISOString(),
  character:'boi (Alcedo atthis)',
  reference,
  anatomy:anatomy(),
  cost:cost(),
  ik:ik(),
  continuity:continuity(),
  silhouette:[['RigMaskSide.png','side'],['RigMaskThreeQuarter.png','threeQuarter']]
    .flatMap(([name,viewName])=>[128,40].map(threshold=>silhouette(name,viewName,threshold))),
  readability:readability(),
  determinism:determinism(),
};
fs.writeFileSync(path.join(here,'evidence-rig.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));
