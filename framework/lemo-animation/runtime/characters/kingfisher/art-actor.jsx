import React,{useEffect,useLayoutEffect,useMemo} from 'react';
import {CatmullRomCurve3,Color,DoubleSide,TubeGeometry,Vector3} from 'three';
import {PaintedSurface} from '../../art/showcase.jsx';
import {useSpeciesFinish} from '../../art/surface.jsx';
import {tubeSweep} from '../../mesh.mjs';
import {artBody,artHead,kingfisherLooks} from './art-model.mjs';
import {createArtFeet} from './art-feet.mjs';
import {makeFeatherWing,updateFeatherWing} from './feathers.mjs';
import {headSpec,neckPivot,shoulder,tailBase,tailGeometry} from './model.mjs';

const shades=['#7795a7','#d3e5dd','#fff2d7'],cuts=[-.06,.64],sides=[1,-1];
const eyeAt=[.076-headSpec.neckStart[0],.035-headSpec.neckStart[1],.150];
const lips=[[.142,-.031,.042],[.24,-.040,.044],[.43,-.047,.024],[.641,-.049,.009]];
const jawTint=new Color('#354450');
const jawPivot=[.112-headSpec.neckStart[0],-.035-headSpec.neckStart[1],0];
const jawAxis=[[0,0,0],[.18,-.006,0],[.37,-.013,0],[.532,-.014,0]];
const eyebrow=[[-.017,.088,.144],[.041,.107,.148],[.084,.100,.143],[.127,.071,.127]];
function detailTube(points,radius){
  const origin=headSpec.neckStart;
  return new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p.map((n,i)=>n-origin[i])))),18,radius,7);
}

export default function KingfisherArt({pose}){
  const look=kingfisherLooks[pose.art]??kingfisherLooks.B;
  const body=useMemo(()=>artBody(look),[look]);
  const head=useMemo(()=>artHead(look),[look]);
  const wings=useMemo(()=>sides.map(side=>makeFeatherWing(side,look)),[look]);
  const tail=useMemo(tailGeometry,[]);
  const feet=useMemo(createArtFeet,[]);
  const mouth=useMemo(()=>detailTube(lips,.0041),[]);
  const jaw=useMemo(()=>tubeSweep(jawAxis,24,10,u=>.026*(1-u)+.003,()=>jawTint),[]);
  const gape=pose.gape??0;
  const brow=useMemo(()=>detailTube(eyebrow,.0078),[]);
  const finish=useSpeciesFinish({bands:shades,thresholds:cuts,ink:'#192e3b',inkWidth:.0033,shadowStrength:.19});
  useLayoutEffect(()=>{finish.paint.side=DoubleSide;finish.paint.needsUpdate=true;},[finish.paint]);
  const spread=pose.spread??0;
  const follow=pose.follow??0;
  const wingMotion=pose.wings;
  useLayoutEffect(()=>{
    wings.forEach((geometry,i)=>{
      const cue=wingMotion?.[i];
      updateFeatherWing(geometry,cue?.spread??spread,cue?.follow??follow,cue?.feather);
    });
  },[wings,spread,follow,wingMotion]);
  useLayoutEffect(()=>feet.update(pose),[feet,pose]);
  useEffect(()=>()=>{body.dispose();head.dispose();wings.forEach(geometry=>geometry.dispose());},[body,head,wings]);
  useEffect(()=>()=>{tail.dispose();feet.dispose();mouth.dispose();jaw.dispose();brow.dispose();},[tail,feet,mouth,jaw,brow]);
  return <group position={pose.position} rotation={pose.bank===undefined?
    [0,pose.yaw,pose.pitch,'YXZ']:[pose.bank,pose.yaw,pose.pitch,'YZX']}>
    <PaintedSurface geometry={body} style={finish} scale={[1,1+.014*(pose.breath??0),1]}/>
    <group position={neckPivot} rotation={[pose.headRoll??0,pose.headYaw??0,pose.headPitch??0,'YXZ']}>
      <PaintedSurface geometry={head} style={finish}/>
      {gape>0&&<mesh geometry={jaw} position={jawPivot} rotation={[0,0,-gape]} dispose={null}>
        <meshToonMaterial color={look.bill}/>
      </mesh>}
      {sides.map(side=><group key={side} scale={[1,1,side]}>
        <mesh geometry={mouth} dispose={null}><meshBasicMaterial color="#182630"/></mesh>
        <mesh geometry={brow} dispose={null}><meshBasicMaterial color={look.crown}/></mesh>
        <group position={eyeAt}>
          <mesh scale={[.059,.055,.025]}><sphereGeometry args={[1,30,19]}/><meshBasicMaterial color="#793e32"/></mesh>
          <mesh position={[.009,.002,.017]} scale={[.046,.045,.022]}><sphereGeometry args={[1,30,20]}/><meshBasicMaterial color="#1c272a"/></mesh>
          <mesh position={[.018,.017,.035]} scale={[.011,.010,.004]}><sphereGeometry args={[1,15,12]}/><meshBasicMaterial color="#fff2cf"/></mesh>
          <mesh position={[-.007,-.014,.037]} scale={[.004,.0035,.004]}><sphereGeometry args={[1,12,9]}/><meshBasicMaterial color="#88b7b0"/></mesh>
        </group>
      </group>)}
    </group>
    {wings.map((geometry,i)=><mesh key={sides[i]} geometry={geometry} material={finish.paint}
      position={[shoulder[0],shoulder[1],shoulder[2]*sides[i]]}
      rotation={[-sides[i]*(wingMotion?.[i]?.flap??pose.flap??0),0,0]}
      castShadow receiveShadow dispose={null} frustumCulled={false}/>)}
    <PaintedSurface geometry={tail} position={tailBase} style={finish} rotation={[0,0,pose.tailPitch??0]}
      scale={[1,.83,1+.54*(pose.tailSpread??0)]}/>
    {feet.geometries.map((geometry,i)=><mesh key={i} geometry={geometry} material={finish.paint}
      castShadow receiveShadow dispose={null} frustumCulled={false}/>)}
  </group>;
}
