import {storyState} from '../../examples/corn-snake/model.mjs';
import {poseAt as fishPose} from '../../examples/clownfish/model.mjs';
import {poseAt as perchPose} from '../../examples/panther-chameleon/model.mjs';
import {smooth} from '../mesh.mjs';

const sampleSpan=(context,start,end,sample)=>{
  const time=context.frame/context.fps;
  const progress=context.progress??Math.min(1,Math.max(0,time/((end-start)/24)));
  return sample(start+progress*(end-start));
};
const controlledSwim=({frame,fps,progress},effort,bias=0)=>{
  const t=frame/fps;
  return {x:0,y:.025*effort*Math.sin(t*3),z:0,yaw:bias*(progress??smooth(0,1.2,t)),
    roll:.034*effort*Math.sin(t*6),t,speed:effort};
};
const approval=revision=>Object.freeze({status:'approved',scope:'character-art-direction-baseline',
  revision,reviewer:'Vincent',evidence:'User decision approving Mơ, Cam and Lá as framework baselines'});
const entry=(id,manifest,staticGlb,revision,behaviors)=>Object.freeze({
  id,manifest,
  assets:Object.freeze({staticGlb:Object.freeze({format:'glb',animated:false,path:staticGlb}),
    runtime:Object.freeze({format:'r3f',animated:true,component:id})}),
  status:Object.freeze({technical:'pass',agentReview:'reviewed',humanArtApproval:approval(revision)}),
  behaviors:Object.freeze(behaviors),
});
const pilot=sample=>context=>sample(context.frame*24/context.fps);

export const characterCatalog=Object.freeze({
  mo:entry('mo','examples/corn-snake/character.json','examples/corn-snake/out/mo-ran-ngo.glb','mo-1.1',{
    crawl:c=>sampleSpan(c,0,72,storyState),
    inspect:c=>sampleSpan(c,72,143,storyState),
    shelter:c=>sampleSpan(c,144,215,storyState),
    pilot:pilot(storyState),
  }),
  cam:entry('cam','examples/clownfish/character.json','examples/clownfish/out/cam.glb','cam-1.1',{
    hover:c=>controlledSwim(c,.25),
    swim:c=>controlledSwim(c,.68),
    turn:c=>controlledSwim(c,.91,Math.PI),
    shelter:c=>controlledSwim(c,.41),
    pilot:pilot(fishPose),
  }),
  la:entry('la','examples/panther-chameleon/character.json','examples/panther-chameleon/out/la.glb','la-1.1',{
    observe:c=>sampleSpan(c,0,25,perchPose),
    'step-perch':c=>sampleSpan(c,25,112,perchPose),
    settle:c=>sampleSpan(c,112,143,perchPose),
    pilot:pilot(perchPose),
  }),
});

export function getCharacter(id){
  if(!Object.hasOwn(characterCatalog,id))throw new Error('Unknown character: '+id);
  return characterCatalog[id];
}

export function sampleCharacter(id,{behavior,frame=0,fps=24,progress}={}){
  const profile=getCharacter(id);
  if(!Object.hasOwn(profile.behaviors,behavior))throw new Error(id+' does not support '+behavior);
  if(!Number.isFinite(frame)||frame<0||!Number.isFinite(fps)||fps<=0||
    (progress!==undefined&&(!Number.isFinite(progress)||progress<0||progress>1))){
    throw new Error('Invalid character sampling time');
  }
  return {id,behavior,pose:profile.behaviors[behavior]({frame,fps,progress})};
}
