import {writeFile} from 'node:fs/promises';
import {stateAt,FRAMES,FPS} from './timeline.mjs';

const rate=48000;
const data=new Float32Array(FRAMES*rate/FPS);
let seed=79;
const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1;};
function tap(start,volume,damp,frequency){
  const offset=Math.round(start*rate);
  let grain=0;
  for(let i=0;i<rate*.32&&i+offset<data.length;i++){
    const t=i/rate;
    grain=grain*.7+noise()*.3;
    data[i+offset]+=volume*(grain*.58+Math.sin(t*frequency*Math.PI*2)*.16)*Math.min(1,t*700)*Math.exp(-t*damp);
  }
}
let prior=stateAt(0);
for(let frame=1;frame<FRAMES;frame++){
  const next=stateAt(frame);
  next.feet.forEach((foot,i)=>{
    if(next.mode===prior.mode && foot.planted&&!prior.feet[i].planted)tap(frame/FPS,.055,25+(i%3)*6,180+i*10);
  });
  prior=next;
}
for(const t of [.82,.91,1.44,2.0,4.23,9.7,17.45])tap(t,.046,44,1810);
tap(19.40,.093,29,680);
tap(19.68,.064,22,330);
const wav=Buffer.alloc(44+data.length*2);
wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);
wav.write('data',36);wav.writeUInt32LE(data.length*2,40);
let bed=0;
for(let i=0;i<data.length;i++){
  const time=i/rate;bed=bed*.995+noise()*.005;
  const signal=data[i]+bed*.036*Math.min(1,time*3,(27-time)*2);
  wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,signal))*32767),44+i*2);
}
await writeFile(new URL('../../public/education-sfx.wav',import.meta.url),wav);
