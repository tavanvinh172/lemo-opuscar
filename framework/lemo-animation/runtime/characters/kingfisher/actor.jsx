import React,{useEffect,useLayoutEffect,useMemo} from 'react';
import {DoubleSide} from 'three';
import {PaintedSurface} from '../../art/showcase.jsx';
import {useSpeciesFinish} from '../../art/surface.jsx';
import {eyeLocal,headSpec,kingfisherBody,kingfisherHead,legMeshes,neckPivot,shoulder,tailBase,
  tailGeometry,wingDeform,wingGeometry} from './model.mjs';

const bands=['#6f8f96','#d8e6d2','#fff6e0'],cuts=[.06,.55];
const sides=[1,-1];
const eyeOffset=[eyeLocal[0]-headSpec.neckStart[0],eyeLocal[1]-headSpec.neckStart[1],eyeLocal[2]-headSpec.neckStart[2]];

export default function Kingfisher({pose}){
  const body=useMemo(kingfisherBody,[]);
  const head=useMemo(kingfisherHead,[]);
  const wings=useMemo(()=>sides.map(wingGeometry),[]);
  const tail=useMemo(tailGeometry,[]);
  const legs=useMemo(()=>sides.flatMap(side=>legMeshes(side,pose)),[pose]);
  const finish=useSpeciesFinish({bands,thresholds:cuts,ink:'#16303a',inkWidth:.0052,shadowStrength:.26});
  // The wings are open sheets seen from both sides, so the paint has to be double sided; the flag
  // only reaches the shader when the material is recompiled after the change.
  useLayoutEffect(()=>{finish.paint.side=DoubleSide;finish.paint.needsUpdate=true;},[finish.paint]);
  useLayoutEffect(()=>{wings.forEach(geometry=>wingDeform(geometry,pose.spread??0));},[wings,pose.spread]);
  useEffect(()=>()=>{body.dispose();head.dispose();tail.dispose();wings.forEach(geometry=>geometry.dispose());},
    [body,head,tail,wings]);
  useEffect(()=>()=>legs.forEach(geometry=>geometry.dispose()),[legs]);
  return <group position={pose.position} rotation={[0,pose.yaw,pose.pitch,'YXZ']}>
    <PaintedSurface geometry={body} style={finish} scale={[1,1+.012*(pose.breath??0),1]}/>
    <group position={neckPivot} rotation={[pose.headRoll??0,pose.headYaw??0,pose.headPitch??0,'YXZ']}>
      <PaintedSurface geometry={head} style={finish}/>
      {sides.map(side=><group key={side} position={[eyeOffset[0],eyeOffset[1],eyeOffset[2]*side]}>
        <mesh scale={[.046,.044,.030]}><sphereGeometry args={[1,24,18]}/><meshBasicMaterial color="#17262b"/></mesh>
        <mesh position={[.014,.012,.022*side]} scale={[.013,.012,.006]}>
          <sphereGeometry args={[1,14,10]}/><meshBasicMaterial color="#f4f1dc"/>
        </mesh>
      </group>)}
    </group>
    {wings.map((geometry,index)=><PaintedSurface key={index} geometry={geometry} style={{paint:finish.paint}}
      position={[shoulder[0],shoulder[1],shoulder[2]*sides[index]]}
      rotation={[-sides[index]*(pose.flap??0),0,0]}/>)}
    <PaintedSurface geometry={tail} style={{paint:finish.paint}} position={tailBase}
      rotation={[0,0,pose.tailPitch??0]} scale={[1,1,1+.6*(pose.tailSpread??0)]}/>
    {legs.map((geometry,index)=><PaintedSurface key={index} geometry={geometry} style={finish}/>)}
  </group>;
}
