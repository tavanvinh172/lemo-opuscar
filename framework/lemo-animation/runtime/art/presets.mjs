import {Vector3} from 'three';

const rig=(key,keyColor,fill,ambient,keyIntensity,rimColor,rimIntensity)=>Object.freeze({
  key:new Vector3(...key).normalize(),keyColor,fill,ambient,keyIntensity,rimColor,rimIntensity,
});
export const lightingPresets=Object.freeze({
  'natural-daylight':rig([-4,7,4],'#fff0d2','#c5dbe1',1.25,2.55,'#bbd9d7',.38),
  'tropical-forest':rig([-3,8,3],'#ffe4ad','#aec9ae',1.05,2.55,'#e9e3a0',.53),
  underwater:rig([-2,9,3],'#d8efc6','#7daab3',1.24,2.25,'#a4ecdb',.51),
  'golden-hour':rig([-3,5,4],'#ffe0a0','#b3d1c6',1.23,2.68,'#fff2c3',.59),
  night:rig([-3,8,1],'#a4bfeb','#66788e',.62,1.63,'#98c2ce',.34),
  indoor:rig([-3,6,4],'#fff1d9','#c6d0bc',1.28,2.45,'#f4d7aa',.33),
  'macro-educational':rig([-2,6,5],'#fff2dd','#d0d9c0',1.44,2.45,'#c3e2d5',.42),
  dramatic:rig([-5,4,2],'#ffdaa5','#7c8e9b',.75,2.8,'#f2cf91',.61),
});

export function getLightingPreset(id){
  if(!Object.hasOwn(lightingPresets,id))throw new Error('Unknown lighting preset: '+id);
  return lightingPresets[id];
}
