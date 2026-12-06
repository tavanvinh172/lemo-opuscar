// Ví dụ Node: đo bói cá qua landmark công khai. Chạy: node examples/v1.5/kingfisher-landmarks.mjs
import {pathToFileURL} from 'node:url';
import {getCharacter,sampleCharacter} from '../../runtime/characters/catalog.mjs';

export const perchAxis=[1,0,0];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

export function measureKingfisher(frame=0){
  const {pose,landmarks}=sampleCharacter('boi',{behavior:'perch',frame,fps:24,params:{position:[0,0,0],perchAxis}});
  const solved=getCharacter('boi').landmarks(pose);
  return {
    frame,
    bodyLength:distance(landmarks.beakTip,landmarks.tailTip),
    billLength:distance(landmarks.beakTip,landmarks.beakBase),
    stance:distance(landmarks.footLeft,landmarks.footRight),
    landmarksSolved:Object.keys(solved).length,
  };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const measured=measureKingfisher(0);
  console.log(`Bói cá · ${measured.landmarksSolved} landmark · dài ${measured.bodyLength.toFixed(3)} đv · `
    +`mỏ ${measured.billLength.toFixed(3)} đv · hai chân cách ${measured.stance.toFixed(3)} đv`);
}
