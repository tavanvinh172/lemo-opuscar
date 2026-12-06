import {defineLandmarks} from '../../interaction/landmarks.mjs';
import {tailFlex,mouthLandmark} from './model.mjs';

const pectoral=[.37,-.099,.161],eye=[.729,.205,.154];
const tail=pose=>tailFlex(-1.085,pose.phase,pose.effort);

export const archerLandmarks=defineLandmarks({
  mouth:mouthLandmark,
  eyeLeft:[eye[0],eye[1],eye[2]],
  eyeRight:[eye[0],eye[1],-eye[2]],
  head:[.86,.25,0],
  body:[0,0,0],
  tailBase:pose=>[-1.105,0,tail(pose)],
  tailTip:pose=>[-1.55,0,tail(pose)],
  pectoralLeft:[pectoral[0],pectoral[1],pectoral[2]],
  pectoralRight:[pectoral[0],pectoral[1],-pectoral[2]],
  dorsal:[-.21,.331,0],
  anal:[-.21,-.258,0],
});
