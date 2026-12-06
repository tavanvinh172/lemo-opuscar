import {sampleCharacter} from '../characters/catalog.mjs';
import {composeView,storyCameras} from '../cameras.mjs';
import {smooth} from '../mesh.mjs';
import {frameCamera} from './profiles.mjs';

export function activeCue(cues,frame){
  return cues.find(cue=>cue.start<=frame&&frame<cue.end);
}

export function validateSchedule(cues,{start=0,end}){
  let cursor=start;
  for(const cue of cues){
    if(!Number.isInteger(cue.start)||cue.start!==cursor||!Number.isInteger(cue.end)||cue.end<=cursor){
      throw new Error('Timeline must have adjacent, ordered frame ranges');
    }
    cursor=cue.end;
  }
  if(cursor!==end)throw new Error('Timeline length mismatch');
}

export function resolveActors(actors,{frame,fps,interactions}){
  return actors.flatMap(actor=>{
    const cue=activeCue(actor.cues,frame);
    if(!cue)return [];
    const duration=cue.end-cue.start;
    const localFrame=frame-cue.start;
    const progress=Math.min(1,localFrame/Math.max(1,duration-1));
    const transition=cue.blendIn?smooth(0,cue.blendIn,localFrame):1;
    const context={frame,fps,progress,transition,interactions};
    const params=typeof cue.params==='function'?cue.params(context):cue.params;
    const transform=typeof actor.transform==='function'?actor.transform(context):actor.transform;
    return [{key:actor.key,sample:sampleCharacter(actor.id,{behavior:cue.behavior,
      frame:localFrame,progress,fps,duration,params}),transform}];
  });
}

export function resolveCamera(shots,context,profile){
  const shot=activeCue(shots,context.frame);
  if(!shot)throw new Error('No camera for frame '+context.frame);
  const progress=(context.frame-shot.start)/Math.max(1,shot.end-shot.start-1);
  const args=typeof shot.args==='function'?shot.args({...context,progress}):shot.args;
  const camera=typeof shot.view==='function'?shot.view({...context,progress}):
    storyCameras[shot.camera]({...args,progress});
  const framed=frameCamera(camera,profile,shot.horizontalSpan);
  return shot.compose?composeView(framed,profile,shot.compose):framed;
}

export function transitionOpacity(scene,frame){
  const {start,end,fadeIn=0,fadeOut=0}=scene;
  const incoming=fadeIn?1-smooth(0,fadeIn,frame-start):0;
  const outgoing=fadeOut?smooth(end-1-fadeOut,end-1,frame):0;
  return Math.max(incoming,outgoing);
}
