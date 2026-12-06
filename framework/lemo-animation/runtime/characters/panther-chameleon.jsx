import React,{useEffect,useMemo} from 'react';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PaintedSurface,useSurfaceStyle} from '../art/showcase.jsx';
import {eyeMesh,eyePosition,eyeRotation,legs,legMeshes,tailMesh} from './panther-chameleon/model.mjs';
const assetUrl=new URL('./panther-chameleon/la-body.glb',import.meta.url).href;

const palette={bands:['#739488','#d2dfb7','#fff5d9'],ink:'#263e42',thickness:.0054};
const eyeSides=[-1,1];
export default function Actor({pose}){
  const {scene}=useLoader(GLTFLoader,assetUrl);
  const body=useMemo(()=>{let geometry;scene.traverse(o=>{if(o.isMesh)geometry=o.geometry;});return geometry;},[scene]);
  const motion=useMemo(()=>[tailMesh(pose),...legs.flatMap(leg=>legMeshes(leg,pose))],[pose]);
  const eyes=useMemo(()=>eyeSides.map(eyeMesh),[]);
  const style=useSurfaceStyle(palette);
  useEffect(()=>()=>motion.forEach(geometry=>geometry.dispose()),[motion]);
  useEffect(()=>()=>eyes.forEach(geometry=>geometry.dispose()),[eyes]);
  return <group position={[pose.x,pose.y,pose.z??0]} quaternion={pose.orientation}>
    <PaintedSurface geometry={body} style={style}/>
    {motion.map((geometry,i)=><PaintedSurface key={i} geometry={geometry} style={style}/>)}
    {eyes.map((geometry,i)=><PaintedSurface key={i} position={eyePosition(eyeSides[i])}
      rotation={eyeRotation(eyeSides[i],pose)} geometry={geometry} style={{paint:style.paint}}/>)}
  </group>;
}
