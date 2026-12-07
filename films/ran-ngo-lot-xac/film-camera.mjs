import {Vector3} from 'three';
import {ease} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {bone} from './motion.mjs';

export const v = (x,y,z) => new Vector3(x,y,z);
export const view = (target,offset,vertical,up) => ({
  target:target.toArray(), position:target.clone().add(offset).toArray(), vertical,up,
});
const world = (target,offset,size,up) => view(v(...target),v(...offset),size,up);
const room = (size=8.3, x=2.67) => world([-.025,.85,0],[x,2.7,6.4],size);
const headSide = (pose,u=.047) => {
  const f=bone(pose,u);
  return f.side.z<0 ? f.side.clone().negate() : f.side;
};
const eyeView = (pose,size=.43,dolly=0,high=.12) => {
  const f=bone(pose,.047), side=headSide(pose);
  const eye=f.center.clone().addScaledVector(f.forward,.044).addScaledVector(side,.077)
    .addScaledVector(f.up,.039);
  return view(eye.clone().addScaledVector(f.forward,-.023+dolly), side.multiplyScalar(.72)
    .addScaledVector(f.forward,.275).add(v(0,high,0)), size);
};

export function shotView(index,beat,t,shotT,state) {
  const {pose} = state;
  const nose=bone(pose,0).center;
  const head=bone(pose,.043);
  const p=ease(shotT);
  switch(index) {
    case 0:
      if(beat===0)return eyeView(pose,.36-.045*p,-.017+.028*p);
      return view(head.center.clone().add(v(-.11,-.06,0)),v(.29,.22,.71),1.06+.22*p);
    case 1:
      if(beat===0)return view(v(nose.x-.86,.025,.35),v(.30,1.05,.72),4.10);
      if(beat===1)return view(v(1.76,Math.max(.23,nose.y),.45),v(-.27,.14,.49),1.99);
      return room(8.25-.42*p,2.60);
    case 2:
      if(beat===0)return world([.82,.085,.16],[.16,.40,.82],2.73);
      if(beat===1)return room(8.41-.45*p,2.01);
      if(beat===2)return world([0,.38,-.04],[.42,4.52,2.51],8.05);
      return world([1.40,-.13,1.0],[.4,.24,1.98],2.48-.20*p);
    case 3:
      if(beat===0)return view(v(-.85+.27*(1-p),.09,-.21),v(.44,.48,1.28),3.16);
      if(beat===1)return view(v(-1.39,.184,-.374),v(-.42,.49,2.58),1.65-.11*p);
      return view(v(-1.42,.181,-.395),v(-.24,.32,2.42),1.13+.13*p);
    case 4:
      if(beat===0)return view(nose.clone().add(v(.26,.003,.08)),v(.52,.62,1.18),2.78);
      if(beat===1)return world([-.04,.10,-.21],[.09,1.65,1.15],7.95);
      return view(nose.clone().add(v(.30,.089,.033)),v(.54,.29,.39),1.65-.17*p);
    case 5:
      if(beat===0)return view(nose.clone().add(v(-.30,.048,0)),v(.46,.33,.30),2.57);
      if(beat===1)return view(v(state.sand.x,.045,.70),v(.02,.43,.33),1.84-.21*p);
      return view(nose.clone().add(v(-.22,.055,.054)),v(.15,.27,.38),1.44+.12*p);
    case 6:
      if(beat===0)return view(head.center.clone().add(v(-.17,.024,0)),v(-.32,.25,.47),1.70);
      if(beat===1)return view(v(nose.x*.53,.43+nose.y*.31,-.15),v(-.22,.26,.97),3.87);
      return view(v(nose.x*.67-.06,.43+nose.y*.35,-.13),v(-.39,.18,.91),2.89+.30*p);
    case 7:
      if(beat===0)return view(nose.clone().add(v(.30,.082,.16)),v(.44,.43,1.17),2.92);
      if(beat===1)return view(head.center.clone().add(v(.19,.075,0)),v(.66,.11,.50),1.37-.14*p);
      return view(head.center.clone().add(v(-.081,.030,.053)),v(.105,.11,.301),.58-.05*p);
    case 8:
      if(beat===0)return view(head.center.clone().add(v(-.25,.024,0)),v(.24,.31,.62),1.42);
      if(beat===1)return eyeView(pose,.61,.014,.15);
      return view(head.center.clone().add(v(-.30,.018,0)),v(.25,.44,.59),2.35);
    case 9: {
      if(beat===0)return world([.17,.17,-.52],[.25,.67,1.43],2.74-.27*p);
      const rim=bone(pose,state.peeled ?? 0).center;
      if(beat===1)return view(nose.clone().add(v(-.07,.035,-.018)),v(.56,.20,.43),.79-.07*p);
      if(beat===2)return view(rim.clone().lerp(nose,.22).add(v(-.035,.034,.044)),v(.12,.30,.53),1.37+.21*p);
      if(beat===3)return view(v(.06+ .23*p,.078,.56),v(-.10,.79,.45),3.78+.39*p);
      if(beat===4)return view(v(.135,.094,.43),v(-.09,1.09,.51),5.44);
      return view(v(-.80,.039,.70),v(-.31,.55,.31),2.25);
    }
    case 10:
      if(beat===0)return room(7.59+.70*p,2.58);
      if(beat===1)return view(head.center.clone().add(v(-.21,.03,0)),v(-.25,.12,.62),1.43-.41*p);
      return eyeView(pose,.45-.08*p,-.02+.011*p);
  }
  throw new Error('Unknown scene');
}
