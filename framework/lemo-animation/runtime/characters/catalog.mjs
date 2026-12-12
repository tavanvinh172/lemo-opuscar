import {snakeBehaviors} from './corn-snake/behaviors.mjs';
import {fishBehaviors} from './clownfish/behaviors.mjs';
import {perchBehaviors} from './panther-chameleon/behaviors.mjs';
import {behaviors as kepModes,sampleBehavior as sampleKep} from './kep/behaviors.mjs';
import {archerBehaviors} from './archerfish/behaviors.mjs';
import {archerLandmarks} from './archerfish/landmarks.mjs';
import {kingfisherArtBehaviors} from './kingfisher/recovery-pose.mjs';
import {kingfisherBehaviors} from './kingfisher/behaviors.mjs';
import {kingfisherLandmarks} from './kingfisher/landmarks.mjs';
import {flyBehaviors} from './leaf-fly/behaviors.mjs';
import {treeFrogBehaviors} from './tree-frog/behaviors.mjs';
import {bettaBehaviors} from './betta/behaviors.mjs';
import {koiBehaviors} from './koi/behaviors.mjs';
import revisions from './revisions.json' with {type:'json'};

const kepBehaviors=Object.fromEntries(Object.keys(kepModes).map(mode=>[mode,({frame,fps,progress,params})=>{
  const {duration=120,distance=0,heading=0,hold,detail='full'}=params;
  const travel=['Explore','Walk','Retreat','Hide'].includes(mode)?distance:0;
  const state=sampleKep({mode,start:0,end:duration,distance:travel,heading,hold},progress*duration,
    {fps,timeFrame:frame});
  return {...state,detail};
}]));

const implementations={mo:snakeBehaviors,cam:fishBehaviors,la:perchBehaviors,kep:kepBehaviors,archer:archerBehaviors,leafFly:flyBehaviors,boi:kingfisherBehaviors,'boi-art':kingfisherArtBehaviors,treeFrog:treeFrogBehaviors,betta:bettaBehaviors,koi:koiBehaviors};
const landmarkSolvers={archer:archerLandmarks,boi:kingfisherLandmarks,'boi-art':kingfisherLandmarks};
export const characterCatalog=Object.freeze(Object.fromEntries(Object.entries(revisions).map(([id,metadata])=>[id,
  Object.freeze({...metadata,id,assets:Object.freeze({runtime:Object.freeze({format:'r3f',animated:true,component:id})}),
    landmarks:landmarkSolvers[id],behaviors:Object.freeze(implementations[id])})])));

export function getCharacter(id){
  if(!Object.hasOwn(characterCatalog,id))throw new Error('Unknown character: '+id);
  return characterCatalog[id];
}

export function sampleCharacter(id,{behavior,frame=0,fps=24,progress,params={},duration}={}){
  const profile=getCharacter(id);
  if(!Object.hasOwn(profile.behaviors,behavior))throw new Error(id+' does not support '+behavior);
  if(!Number.isFinite(frame)||frame<0||!Number.isFinite(fps)||fps<=0||
    (duration!==undefined&&(!Number.isFinite(duration)||duration<=0))||
    (progress!==undefined&&(!Number.isFinite(progress)||progress<0||progress>1))||
    (params.speed!==undefined&&(!Number.isFinite(params.speed)||params.speed<=0))){
    throw new Error('Invalid character sampling time or speed');
  }
  const resolved=progress??(id==='cam'&&duration===undefined?undefined:Math.min(1,frame/(duration??fps*2)));
  const pose=profile.behaviors[behavior]({frame,fps,progress:resolved,params:{duration,...params}});
  const sample={id,behavior,pose};
  if(profile.landmarks)sample.landmarks=profile.landmarks(pose);
  return sample;
}
