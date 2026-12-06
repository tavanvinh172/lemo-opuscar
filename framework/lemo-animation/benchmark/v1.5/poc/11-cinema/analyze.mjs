import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng} from '../04-palette/png.mjs';
import {shots,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';

// Every frame of film 003 at a quarter of the export size, plus one mask per actor and the same film
// with its titles, captions and explanatory graphics. The sequences are converted to PNG once
// (see PROOF.md) and read frame by frame, so no frame is ever held in memory twice.
const here=path.dirname(fileURLToPath(import.meta.url));
// The frame sequences are several hundred megabytes, so they are kept outside the repository and
// regenerated with the commands in PROOF.md. Set CINEMA_SEQUENCES to move them.
const sequences=process.env.CINEMA_SEQUENCES??'/tmp/cinema/png';
const W=270,H=480,FRAMES=seconds*fps;

function readFrame(name,index){
  const image=decodePng(path.join(sequences,name,`${String(index+1).padStart(4,'0')}.png`));
  if(image.width!==W||image.height!==H||image.channels!==3){
    throw new Error(`Unexpected frame shape in ${name} at ${index}: ${image.width}x${image.height}x${image.channels}`);
  }
  return image.data;
}

const luma=(rgb,i)=>.2126*rgb[i]+.7152*rgb[i+1]+.0722*rgb[i+2];
const chroma=(rgb,i)=>Math.max(rgb[i],rgb[i+1],rgb[i+2])-Math.min(rgb[i],rgb[i+1],rgb[i+2]);

function maskOf(rgb){
  const mask=new Uint8Array(W*H);
  for(let i=0;i<mask.length;i++)mask[i]=rgb[i*3]>127?1:0;
  return mask;
}

function morph(mask,radius,grow){
  let current=mask;
  for(let step=0;step<radius;step++){
    const next=new Uint8Array(current);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=y*W+x;
      if(current[i]===(grow?1:0))continue;
      const hit=(x>0&&current[i-1]===(grow?1:0))||(x<W-1&&current[i+1]===(grow?1:0))||
        (y>0&&current[i-W]===(grow?1:0))||(y<H-1&&current[i+W]===(grow?1:0));
      if(hit)next[i]=grow?1:0;
    }
    current=next;
  }
  return current;
}

function region(rgb,mask){
  let count=0,lumaSum=0,chromaSum=0;
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    const index=i*3;
    count++;lumaSum+=luma(rgb,index);chromaSum+=chroma(rgb,index);
  }
  return count?{pixels:count,meanLuma:lumaSum/count,meanChroma:chromaSum/count}:{pixels:0,meanLuma:0,meanChroma:0};
}

function salience(rgb,mask){
  const core=morph(mask,1,false);
  const outer=morph(mask,6,true),inner=morph(mask,2,true);
  const ring=new Uint8Array(W*H);
  for(let i=0;i<ring.length;i++)ring[i]=outer[i]&&!inner[i]?1:0;
  const a=region(rgb,core),b=region(rgb,ring);
  if(!a.pixels||!b.pixels)return {corePixels:a.pixels,ringPixels:b.pixels,luminance:null,chroma:null};
  return {corePixels:a.pixels,ringPixels:b.pixels,
    luminance:+(a.meanLuma-b.meanLuma).toFixed(2),chroma:+(a.meanChroma-b.meanChroma).toFixed(2)};
}

function bbox(mask){
  let minX=W,maxX=-1,minY=H,maxY=-1,count=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!mask[y*W+x])continue;
    count++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
  }
  if(!count)return {pixels:0};
  return {pixels:count,centerX:+(((minX+maxX)/2)/W).toFixed(3),centerY:+(((minY+maxY)/2)/H).toFixed(3),
    width:+((maxX-minX+1)/W).toFixed(3),height:+((maxY-minY+1)/H).toFixed(3),
    touchesEdge:minX===0||minY===0||maxX===W-1||maxY===H-1};
}

const mean=values=>values.length?values.reduce((total,value)=>total+value,0)/values.length:0;
const quantile=(values,f)=>{
  if(!values.length)return null;
  const sorted=[...values].sort((a,b)=>a-b);
  return sorted[Math.min(sorted.length-1,Math.floor(sorted.length*f))];
};
const round=(value,digits=2)=>value===null||value===undefined?null:+value.toFixed(digits);

const frames=[];
let previous=null;
for(let f=0;f<FRAMES;f++){
  const clean=readFrame('film',f),graphics=readFrame('film-graphics',f);
  const all=maskOf(readFrame('mask-all',f)),fish=maskOf(readFrame('mask-fish',f)),fly=maskOf(readFrame('mask-fly',f));
  const luminance=new Float32Array(W*H);
  let lumaSum=0,graphicsPx=0,graphicsOnActor=0,graphicsDelta=0;
  for(let i=0;i<luminance.length;i++){
    const index=i*3,value=luma(clean,index);
    luminance[i]=value;lumaSum+=value;
    const delta=Math.abs(value-luma(graphics,index));
    if(delta>8){
      graphicsPx++;graphicsDelta+=delta;
      if(all[i])graphicsOnActor++;
    }
  }
  let motion=0,motionFish=0,motionFishPx=0,motionFly=0,motionFlyPx=0;
  if(previous){
    for(let i=0;i<luminance.length;i++){
      const delta=Math.abs(luminance[i]-previous[i]);
      motion+=delta;
      if(fish[i]){motionFish+=delta;motionFishPx++;}
      if(fly[i]){motionFly+=delta;motionFlyPx++;}
    }
    motion/=luminance.length;
    motionFish=motionFishPx?motionFish/motionFishPx:0;
    motionFly=motionFlyPx?motionFly/motionFlyPx:0;
  }
  frames.push({
    frame:f,meanLuma:round(lumaSum/luminance.length),
    motion:round(motion,3),motionFish:round(motionFish,3),motionFly:round(motionFly,3),
    coverageAll:round(all.reduce((total,value)=>total+value,0)/(W*H),5),
    coverageFish:round(fish.reduce((total,value)=>total+value,0)/(W*H),5),
    coverageFly:round(fly.reduce((total,value)=>total+value,0)/(W*H),5),
    fishBox:bbox(fish),flyBox:bbox(fly),
    salienceFish:salience(clean,fish),salienceFly:salience(clean,fly),
    graphicsPx,graphicsOnActor,graphicsDelta:round(graphicsPx?graphicsDelta/graphicsPx:0),
  });
  previous=luminance;
}

const present=coverage=>coverage>0.0005;
// A sliver of an actor at the edge of the frame is not a readable subject, so presence has two levels.
const readable=coverage=>coverage>=0.005;

// Cuts: a frame whose motion is far above its neighbourhood. Declared cuts come from the timeline.
const motionSeries=frames.map(entry=>entry.motion);
const detected=[];
for(let f=6;f<FRAMES-6;f++){
  const around=[...motionSeries.slice(f-6,f),...motionSeries.slice(f+1,f+7)];
  const median=quantile(around,.5);
  if(motionSeries[f]>6&&motionSeries[f]>5*median)detected.push(f);
}
const declared=shots.slice(1).map(shot=>shot.start);
const matched=declared.filter(frame=>detected.includes(frame));

const shotReports=shots.map((shot,index)=>{
  const inside=frames.filter(entry=>entry.frame>=shot.start&&entry.frame<shot.end);
  const fishCoverage=inside.map(entry=>entry.coverageFish),flyCoverage=inside.map(entry=>entry.coverageFly);
  const dominant=mean(fishCoverage)>=mean(flyCoverage)?'fish':'fly';
  const salienceOf=entry=>dominant==='fish'?entry.salienceFish:entry.salienceFly;
  const salienceValues=inside.map(salienceOf).filter(value=>value.luminance!==null);
  const absoluteLuminance=salienceValues.map(value=>Math.abs(value.luminance));
  const boxes=inside.map(entry=>dominant==='fish'?entry.fishBox:entry.flyBox).filter(box=>box.pixels);
  const dominantMotion=inside.map(entry=>dominant==='fish'?entry.motionFish:entry.motionFly);
  return {
    index:index+1,camera:shot.camera,purpose:shot.purpose,
    startFrame:shot.start,endFrame:shot.end,seconds:round((shot.end-shot.start)/fps,2),
    dominant,
    fishCoverageMean:round(mean(fishCoverage),5),fishCoverageMax:round(Math.max(...fishCoverage),5),
    flyCoverageMean:round(mean(flyCoverage),5),flyCoverageMax:round(Math.max(...flyCoverage),5),
    fishPresentShare:round(inside.filter(entry=>present(entry.coverageFish)).length/inside.length,3),
    flyPresentShare:round(inside.filter(entry=>present(entry.coverageFly)).length/inside.length,3),
    dominantReadablePresenceShare:round(inside.filter(entry=>
      readable(dominant==='fish'?entry.coverageFish:entry.coverageFly)).length/inside.length,3),
    fishReadablePresenceShare:round(inside.filter(entry=>readable(entry.coverageFish)).length/inside.length,3),
    flyReadablePresenceShare:round(inside.filter(entry=>readable(entry.coverageFly)).length/inside.length,3),
    dominantSalienceLuminance:round(mean(salienceValues.map(value=>value.luminance))),
    dominantSalienceChroma:round(mean(salienceValues.map(value=>value.chroma))),
    dominantReadableShare:round(absoluteLuminance.filter(value=>value>=10).length/Math.max(1,absoluteLuminance.length),3),
    dominantCenterX:round(mean(boxes.map(box=>box.centerX)),3),
    dominantCenterY:round(mean(boxes.map(box=>box.centerY)),3),
    dominantTouchesEdgeShare:round(boxes.filter(box=>box.touchesEdge).length/Math.max(1,boxes.length),3),
    motionMean:round(mean(inside.map(entry=>entry.motion)),3),
    motionPeak:round(Math.max(...inside.map(entry=>entry.motion)),3),
    dominantMotionMean:round(mean(dominantMotion),3),
    dominantStillShare:round(dominantMotion.filter(value=>value<.5).length/Math.max(1,dominantMotion.length),3),
    graphicsPxMean:round(mean(inside.map(entry=>entry.graphicsPx)),0),
    graphicsOnActorShare:round(mean(inside.map(entry=>entry.graphicsPx?entry.graphicsOnActor/entry.graphicsPx:0)),3),
  };
});

const durations=shotReports.map(shot=>shot.seconds);
const firstSecond=frames.slice(0,fps),firstThree=frames.slice(0,3*fps);
const lastShot=frames.slice(shots[shots.length-1].start);
const lastTwoSeconds=frames.slice(FRAMES-2*fps);
const finalFrame=frames[FRAMES-1];
const beforeFade=frames[FRAMES-15];
const fadeFrames=frames.slice(FRAMES-14);
const hook={
  firstSubjectFrame:frames.find(entry=>present(entry.coverageAll))?.frame??null,
  firstFishFrame:frames.find(entry=>present(entry.coverageFish))?.frame??null,
  firstFlyFrame:frames.find(entry=>present(entry.coverageFly))?.frame??null,
  firstSubjectReadableFrame:frames.find(entry=>readable(entry.coverageAll))?.frame??null,
  firstFishReadableFrame:frames.find(entry=>readable(entry.coverageFish))?.frame??null,
  firstFlyReadableFrame:frames.find(entry=>readable(entry.coverageFly))?.frame??null,
  subjectPresentShare:round(firstThree.filter(entry=>present(entry.coverageAll)).length/firstThree.length,3),
  fishPresentShare:round(firstThree.filter(entry=>present(entry.coverageFish)).length/firstThree.length,3),
  subjectReadableShare:round(firstThree.filter(entry=>readable(entry.coverageAll)).length/firstThree.length,3),
  fishReadableShare:round(firstThree.filter(entry=>readable(entry.coverageFish)).length/firstThree.length,3),
  firstFrame:{fishCoverage:frames[0].coverageFish,fishBox:frames[0].fishBox,
    flyCoverage:frames[0].coverageFly,flyBox:frames[0].flyBox,
    flySalienceLuminance:frames[0].salienceFly.luminance},
  motionFirstSecond:round(mean(firstSecond.map(entry=>entry.motion)),3),
  motionFirstThreeSeconds:round(mean(firstThree.map(entry=>entry.motion)),3),
  graphicsPxMean:round(mean(firstThree.map(entry=>entry.graphicsPx)),0),
  graphicsOnActorShare:round(mean(firstThree.map(entry=>entry.graphicsPx?entry.graphicsOnActor/entry.graphicsPx:0)),3),
};
const payoff={
  lastShotFrames:[shots[shots.length-1].start,FRAMES],
  fishPresentShare:round(lastShot.filter(entry=>present(entry.coverageFish)).length/lastShot.length,3),
  fishReadableShare:round(lastShot.filter(entry=>readable(entry.coverageFish)).length/lastShot.length,3),
  fishCoverageFinal:finalFrame.coverageFish,
  fishSalienceFinal:finalFrame.salienceFish.luminance,
  beforeFadeFrame:beforeFade.frame,
  fishCoverageBeforeFade:beforeFade.coverageFish,
  fishSalienceBeforeFade:beforeFade.salienceFish.luminance,
  fishTouchesEdgeBeforeFade:beforeFade.fishBox.touchesEdge??null,
  motionLastShot:round(mean(lastShot.map(entry=>entry.motion)),3),
  motionLastTwoSeconds:round(mean(lastTwoSeconds.map(entry=>entry.motion)),3),
  motionFilm:round(mean(motionSeries.slice(1)),3),
  lumaFinalFrame:finalFrame.meanLuma,
  lumaBeforeFade:round(mean(frames.slice(FRAMES-20,FRAMES-14).map(entry=>entry.meanLuma))),
  lumaFadeStart:round(mean(fadeFrames.slice(0,4).map(entry=>entry.meanLuma))),
  lumaFadeEnd:round(mean(fadeFrames.slice(-4).map(entry=>entry.meanLuma))),
};

const report={
  generated:new Date().toISOString(),
  baseline:'7eb0896',
  film:'films/ca-cung-thu-1.0 (CaCungThuClean, plus CaCungThu for the graphics comparison)',
  analysis:{width:W,height:H,frames:FRAMES,fps,
    note:'Every frame is read at 270x480, a quarter of the export size. Coverage is the share of the frame '+
      'covered by an actor mask. An actor counts as present above 0.05% of the frame and as readable at 0.5% '+
      'or more, so a sliver at the edge of the frame is not mistaken for a subject. Salience is the eroded '+
      'core of a mask minus the band 2-6 px outside it, in sRGB 0-255. Motion is the mean absolute luminance '+
      'change from the previous frame. Graphics pixels are those that differ by more than 8 levels between '+
      'the clean film and the film with titles, captions and explanatory graphics.'},
  shots:shotReports,
  cuts:{declared,detected,matched,
    unmatchedDeclared:declared.filter(frame=>!detected.includes(frame)),
    undeclaredDetected:detected.filter(frame=>!declared.includes(frame))},
  structure:{shotCount:shotReports.length,
    secondsMin:Math.min(...durations),secondsMedian:round(quantile(durations,.5)),secondsMax:Math.max(...durations),
    everyShotHasPurpose:shotReports.every(shot=>typeof shot.purpose==='string'&&shot.purpose.length>0),
    cameras:[...new Set(shotReports.map(shot=>shot.camera))]},
  hook,payoff,
  graphics:{framesWithGraphics:frames.filter(entry=>entry.graphicsPx>0).length,
    pxMeanWhenPresent:round(mean(frames.filter(entry=>entry.graphicsPx>0).map(entry=>entry.graphicsPx)),0),
    onActorShare:round(mean(frames.filter(entry=>entry.graphicsPx>0)
      .map(entry=>entry.graphicsOnActor/entry.graphicsPx)),3)},
};

fs.writeFileSync(path.join(here,'evidence-cinema.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
