import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import {useLoader} from '@react-three/fiber';
import {Bone, Float32BufferAttribute, Matrix4, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createCelPaint} from '../../art/materials.jsx';
import {createHullInk} from '../../art/outline.jsx';
import {looks} from './materials.mjs';
import {boneCount, claws, weightsAt} from './anatomy.mjs';

export const kepFullUrl=new URL('./scorpion-light.glb',import.meta.url).href;
const kepPreviewUrl=new URL('./kep-48k.glb',import.meta.url).href;

const outlineWidth = .34;
const clawPalms = new Set(claws.map(claw => claw.bones[2]));

function prepare(source, softenClaws) {
  const geometry=source.clone();
  geometry.rotateY(Math.PI/2);
  geometry.scale(1000,1000,1000);
  const positions=geometry.getAttribute('position');
  const normals=geometry.getAttribute('normal');
  const indices=new Uint16Array(positions.count*4);
  const weights=new Float32Array(positions.count*4);
  const point=new Vector3();
  const normal=new Vector3();
  const direction=new Vector3();
  for (let i=0;i<positions.count;i++) {
    point.fromBufferAttribute(positions,i);
    const [a,b,mix]=weightsAt(point);
    indices[4*i]=a;
    indices[4*i+1]=b;
    weights[4*i]=mix;
    weights[4*i+1]=1-mix;
    if (softenClaws && clawPalms.has(a)) {
      const center=claws[point.z>=0 ? 0 : 1].points[2];
      direction.copy(point).sub(center).multiply(new Vector3(.27,1,.68)).normalize();
      normal.fromBufferAttribute(normals,i);
      if (normal.dot(direction)>.45) {
        normal.lerp(direction,.30).normalize();
        normals.setXYZ(i,normal.x,normal.y,normal.z);
      }
    }
  }
  geometry.setAttribute('skinIndex',new Uint16BufferAttribute(indices,4));
  geometry.setAttribute('skinWeight',new Float32BufferAttribute(weights,4));
  return geometry;
}

const rest = new Matrix4();

export function ArticulatedKep({
  pose, detail = 'full', softenClaws = false, shadowStrength = 0, scale = .0108, position, heading = 0,
}) {
  const path=detail==='full' ? kepFullUrl : kepPreviewUrl;
  const {scene}=useLoader(GLTFLoader,path);
  const rig=useMemo(()=>{
    let geometry;
    scene.traverse((object)=>{if (object.isMesh && !geometry) geometry=object.geometry;});
    if (!geometry) throw new Error('Missing Kẹp mesh');
    const g=prepare(geometry,softenClaws);
    const paint=createCelPaint({...looks.b,shadowStrength});
    const ink=createHullInk({color:'#20242e',thickness:outlineWidth});
    const mesh=new SkinnedMesh(g,paint);
    const hull=new SkinnedMesh(g,ink);
    const bones=Array.from({length:boneCount},()=>new Bone());
    mesh.add(...bones);
    const skeleton=new Skeleton(bones,bones.map(()=>new Matrix4()));
    mesh.bind(skeleton,rest);
    hull.bind(skeleton,rest);
    mesh.castShadow=true;
    mesh.receiveShadow=shadowStrength>0;
    mesh.frustumCulled=hull.frustumCulled=false;
    return {mesh,hull,bones,skeleton,g,paint,ink};
  },[scene,softenClaws,shadowStrength]);
  useLayoutEffect(()=>{
    rig.bones.forEach((bone,i)=>{
      bone.position.copy(pose[i].position);
      bone.quaternion.copy(pose[i].rotation);
    });
  },[rig,pose]);
  useEffect(()=>()=> {
    rig.g.dispose();
    rig.paint.dispose();
    rig.ink.dispose();
    rig.skeleton.dispose();
  },[rig]);
  return <group position={position} rotation={[0,heading,0]} scale={scale}>
    <primitive object={rig.mesh} />
    <primitive object={rig.hull} />
  </group>;
}
