import {storyCameras} from '../cinematography/cameras.mjs';
import {ease,sampleBehavior} from '../rig/behaviors.mjs';

export const FPS=24;
export const FRAMES=648;
export const SCALE=.0105;
export const TRACK_Z=-.13;
export const FLOOR=.006;
const frame=(time)=>Math.round(time*FPS);
const cue=(mode,start,end,root,distance=0,hold=false)=>({mode,start:frame(start),end:frame(end),root,distance,hold,heading:Math.PI});

const hook=cue('Defensive',0,3.78,.17);
const examine=cue('Inspect',3.8,5.4,.23);
const retreat=cue('Retreat',5.4,11.25,.23,-1.105,true);
const resting=cue('Hide',11.25,27,1.335,0,true);

export const shots=[
  {id:'threat',start:0,end:frame(3.8),name:'Cận dế áp sát'},
  {id:'retreat',start:frame(3.8),end:frame(9.0),name:'Kẹp lùi về hang'},
  {id:'explain',start:frame(9.0),end:frame(15.55),name:'Toàn bố cục từ trên'},
  {id:'remove',start:frame(15.55),end:frame(21.45),name:'Gắp riêng con dế'},
  {id:'resolve',start:frame(21.45),end:FRAMES,name:'Bể sau khi lấy dế ra'},
];

export function stateAt(index) {
  const t=index/FPS;
  const active=index<examine.start ? hook : index<retreat.start ? examine : index<resting.start ? retreat : resting;
  const behavior=sampleBehavior(active,index,{fps:FPS,scale:SCALE});
  // Local +X points towards the cricket. Negative local travel moves backwards into the hide.
  const x=active.root-behavior.distance;
  const height=2.45*ease((t-19.55)/1.45);
  const cricketX=t<3.8 ? -.99+.105*ease(t/2.1) : -.905+.035*Math.sin(t*2.1);
  const grip=ease((t-18.7)/.62);
  const remove=t>=15.65&&t<21.6;
  const approach=1.64*(1-ease((t-16.5)/2.20));
  const cricketAt=[cricketX-(height*.17),height,.12];
  const tweezersAt=[cricketX-height*.17-.030,approach+height,.12];
  return {...behavior,t,x,cricketAt,tweezersAt,remove,spread:.102-.055*grip,cricketVisible:t<21.45};
}

export function educationCamera(shot,state) {
  const {t,x}=state;
  switch(shot.id){
    case 'threat':
      return storyCameras.macro({target:[-.69,.13,-.06],offset:[-1.18,.32,1.16],fov:37});
    case 'retreat': {
      const anchor=.15+.47*ease((x-.23)/.86);
      return storyCameras.tracking({target:[anchor,.23,TRACK_Z],offset:[-.83,.67,3.60],fov:42});
    }
    case 'explain':
      return storyCameras.topDown({target:[.47+.48*ease((t-9.35)/2.8),0,-.24],height:4.4,fov:43,up:[1,0,-.36]});
    case 'remove':
      return storyCameras.macro({target:[-1.02,.49+.50*ease((t-19.55)/.94),.08],offset:[-.74,.60,2.83],fov:43});
    case 'resolve':
      return storyCameras.dolly({target:[.63,.54,-.12],from:[-1.83,.87,3.63],to:[-2.52,1.55,4.53],
        progress:(t-21.45)/4.9,fov:43});
    default:throw new Error(`Unknown shot ${shot.id}`);
  }
}
