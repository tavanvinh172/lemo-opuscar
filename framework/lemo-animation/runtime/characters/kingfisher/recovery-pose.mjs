import {rotatePoint} from '../../interaction/landmarks.mjs';
import {constrainTwoContacts} from '../../interaction/stance.mjs';
import {kingfisherBehaviors} from './behaviors.mjs';
import {legSpec} from './model.mjs';

export const artReachLimit=legSpec.upper+legSpec.lower-.005;

export function fitKingfisherStance(pose){
  if(pose.grip!==1)return pose;
  const centers=[1,-1].map(side=>{
    const hip=rotatePoint([legSpec.hip[0],legSpec.hip[1],legSpec.hip[2]*side],[0,pose.yaw,pose.pitch],'YXZ');
    const foot=side===1?pose.feet.left:pose.feet.right;
    return foot.map((point,i)=>point-hip[i]);
  });
  // Keep the target on the mathematical boundary without rounding above the published limit.
  const position=constrainTwoContacts(pose.position,centers,artReachLimit-1e-10);
  return {...pose,position};
}

export const kingfisherArtBehaviors=Object.fromEntries(Object.entries(kingfisherBehaviors).map(([name,solver])=>[
  name,context=>({...fitKingfisherStance(solver(context)),art:context.params.art??'B'}),
]));
