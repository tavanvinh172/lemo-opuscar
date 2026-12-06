import {Quaternion, Vector3} from 'three';
import {boneCount, legs, claws, tail} from './anatomy.mjs';

const Z = new Vector3(0,0,1);
const Y = new Vector3(0,1,0);
const rad = (deg) => deg*Math.PI/180;
export const clampAngle = (angle, min, max) => Math.max(rad(min),Math.min(rad(max),angle));

export function createPose() {
  return Array.from({length:boneCount}, () => ({position:new Vector3(), rotation:new Quaternion()}));
}

function orient(pose, bone, restA, restB, a, b) {
  const transform=pose[bone];
  transform.rotation.setFromUnitVectors(restB.clone().sub(restA).normalize(),b.clone().sub(a).normalize());
  transform.position.copy(a).sub(restA.clone().applyQuaternion(transform.rotation));
}

export function rigidTurn(pose, bone, pivot, rotation, movedPivot = pivot) {
  const target=pose[bone];
  target.rotation.copy(rotation);
  target.position.copy(movedPivot).sub(pivot.clone().applyQuaternion(rotation));
}

export function applyLeg(pose, leg, contact, bodyHeight, rocker=0) {
  const [root, hip, bend, ankle, toe]=leg.points;
  const body = new Vector3(0,bodyHeight,0);
  const swivel=clampAngle((contact.x-toe.x) * Math.sign(hip.z) * .036,-14,14);
  const a=hip.clone().sub(root).applyAxisAngle(Y,swivel).add(root).add(body);
  const footRotation=new Quaternion().setFromAxisAngle(Z,clampAngle(rocker,-10,10));
  const toeOffset=toe.clone().sub(ankle).applyQuaternion(footRotation);
  const requested=contact.clone().sub(toeOffset);
  const dx=requested.clone().sub(a);
  const l1=hip.distanceTo(bend), l2=bend.distanceTo(ankle);
  const minFlex=rad(18), maxFlex=rad(169);
  const reach=angle=>Math.sqrt(l1*l1+l2*l2-2*l1*l2*Math.cos(angle));
  const d=Math.max(reach(minFlex),Math.min(reach(maxFlex),dx.length()));
  const unit=dx.normalize();
  const guide=bend.clone().sub(hip);
  guide.addScaledVector(unit,-guide.dot(unit)).normalize();
  const projection=(l1*l1-l2*l2+d*d)/(2*d);
  const knee=a.clone().addScaledVector(unit,projection).addScaledVector(guide,Math.sqrt(Math.max(0,l1*l1-projection*projection)));
  const b=a.clone().addScaledVector(unit,d);
  orient(pose,leg.bones[0],root,hip,root.clone().add(body),a);
  orient(pose,leg.bones[1],hip,bend,a,knee);
  orient(pose,leg.bones[2],bend,ankle,knee,b);
  rigidTurn(pose,leg.bones[3],ankle,footRotation,b);
  return b.add(toeOffset);
}

export function applyClaw(pose, claw, openDegrees, liftDegrees, yawDegrees, height) {
  const [root,,,hinge]=claw.points;
  const lift=new Quaternion().setFromAxisAngle(Z,clampAngle(liftDegrees,-1,8));
  const yaw=new Quaternion().setFromAxisAngle(Y,clampAngle(yawDegrees,-9,9));
  const q=yaw.multiply(lift);
  const moved=root.clone().add(new Vector3(0,height,0));
  for (const bone of claw.bones.slice(0,3)) rigidTurn(pose,bone,root,q,moved);
  const movedHinge=hinge.clone().sub(root).applyQuaternion(q).add(moved);
  const finger=q.clone().multiply(new Quaternion().setFromAxisAngle(Z,clampAngle(openDegrees,-3,16)));
  rigidTurn(pose,claw.bones[3],hinge,finger,movedHinge);
}

export function applyTail(pose, angles, height, yaw=0) {
  const pivot=tail.points[0].clone().add(new Vector3(0,height,0));
  const base=new Quaternion().setFromAxisAngle(Y,clampAngle(yaw,-9,9));
  let rotation=base.clone();
  tail.bones.forEach((bone,i)=>{
    const z=new Quaternion().setFromAxisAngle(Z,clampAngle(angles[i] ?? 0,-12,13));
    rotation.multiply(z);
    rigidTurn(pose,bone,tail.points[i],rotation,pivot);
    pivot.add(tail.points[i+1].clone().sub(tail.points[i]).applyQuaternion(rotation));
  });
}

export function demoPose(time) {
  const pose=createPose();
  const leg=legs[0];
  const amount=(1-Math.cos(time*Math.PI*2))/2;
  const foot=leg.points.at(-1).clone().add(new Vector3(-7*amount,6*amount,0));
  applyLeg(pose,leg,foot,0);
  applyClaw(pose,claws[0],14*amount,5*amount,0,0);
  applyTail(pose,[0,0,0,10*amount,0,0],0);
  return pose;
}
