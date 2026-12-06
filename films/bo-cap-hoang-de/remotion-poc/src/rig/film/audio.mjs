import {writeFile} from 'node:fs/promises';
import {framePose,FPS,LENGTH} from '../motion.mjs';

const rate=48000;
const length=rate*LENGTH/FPS;
const audio=new Float32Array(length);
let seed=1723;
const noise=()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2147483648-1;
};

function rustle(time,volume,decay,pitch) {
  const start=Math.round(time*rate);
  let filter=0;
  for (let i=0; i<rate*.20 && start+i<length; i++) {
    const t=i/rate;
    filter=.61*filter+.39*noise();
    const envelope=Math.min(1,t*850)*Math.exp(-t*decay);
    audio[start+i]+=volume*envelope*(.66*filter+.17*Math.sin(2*Math.PI*t*pitch)*Math.exp(-t*36));
  }
}

let prior=framePose(0);
for (let frame=1;frame<LENGTH;frame++) {
  const next=framePose(frame);
  next.feet.forEach((foot,i)=>{
    if (foot.planted && !prior.feet[i].planted) {
      rustle(next.time,.085*(1-.46*next.lower),33+i%3*4,140+31*i);
    }
  });
  prior=next;
}
rustle(4.64,.095,20,188);
rustle(7.3,.077,15,135);
let room=0;
for (let i=0;i<length;i++) {
  room=.996*room+.004*noise();
  const time=i/rate;
  audio[i]+=.078*room*Math.min(1,time*3,(10-time)*2);
}
const data=Buffer.alloc(44+length*2);
data.write('RIFF',0);
data.writeUInt32LE(data.length-8,4);
data.write('WAVEfmt ',8);
data.writeUInt32LE(16,16);
data.writeUInt16LE(1,20);
data.writeUInt16LE(1,22);
data.writeUInt32LE(rate,24);
data.writeUInt32LE(rate*2,28);
data.writeUInt16LE(2,32);
data.writeUInt16LE(16,34);
data.write('data',36);
data.writeUInt32LE(length*2,40);
const masterGain=3.2;
for (let i=0;i<length;i++) data.writeInt16LE(Math.round(Math.max(-1,Math.min(1,audio[i]*masterGain))*32767),44+i*2);
await writeFile(new URL('../../../public/kep-duong-vao.wav',import.meta.url),data);
