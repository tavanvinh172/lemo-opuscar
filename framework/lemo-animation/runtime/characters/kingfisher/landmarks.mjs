import {defineLandmarks} from '../../interaction/landmarks.mjs';
import {eyeLocal,headPoint,headSpec,neckPivot,shoulder,tailBase,tailLength,toLocal} from './model.mjs';

export const kingfisherLandmarks=defineLandmarks({
  beakTip:pose=>headPoint(headSpec.beakTip,pose),
  beakBase:pose=>headPoint(headSpec.beakBase,pose),
  eyeLeft:pose=>headPoint([eyeLocal[0],eyeLocal[1],eyeLocal[2]],pose),
  eyeRight:pose=>headPoint([eyeLocal[0],eyeLocal[1],-eyeLocal[2]],pose),
  head:pose=>headPoint([0,0,0],pose),
  neck:neckPivot,
  body:[0,0,0],
  shoulderLeft:shoulder,
  shoulderRight:[shoulder[0],shoulder[1],-shoulder[2]],
  tailBase,
  tailTip:pose=>[tailBase[0]-tailLength*Math.cos(pose.tailPitch??0),
    tailBase[1]-tailLength*Math.sin(pose.tailPitch??0),0],
  footLeft:pose=>toLocal(pose.feet.left,pose),
  footRight:pose=>toLocal(pose.feet.right,pose),
});
