import React,{useEffect,useMemo} from 'react';
import {CatmullRomCurve3,DoubleSide,TubeGeometry,Vector3} from 'three';
import {PaintedSurface,useSurfaceStyle} from '../../art/showcase.jsx';
import {koiBody,koiEyes,koiFin,koiFinRotation,koiSwayAt} from './model.mjs';

const PALETTES={
  kohaku:{bands:['#d8c7a7','#f3ecd9','#fff9ee'],ink:'#4b3b2d',thickness:.0052},
  showa:{bands:['#171817','#5b5449','#efe7d6'],ink:'#141311',thickness:.0052},
  ogon:{bands:['#af7a2d','#d9ad5c','#f8e6ab'],ink:'#57401f',thickness:.0048},
};
const FIN_METAL={kohaku:.04,showa:.03,ogon:.38};
const finNames=[['tail',1],['dorsal',1],['anal',1],['pectoral',1],['pectoral',-1],['pelvic',1],['pelvic',-1]];
const finAnchorX={tail:-.90,dorsal:.02,anal:-.50,pectoral:.22,pelvic:.14};

function Barbel({side,pitch}){
  const geometry=useMemo(()=>{
    const lift=(pitch??0)*.10;
    return new TubeGeometry(new CatmullRomCurve3([
      new Vector3(.888,-.030,side*.026),
      new Vector3(.946,-.060+lift,side*.060),
      new Vector3(.996,-.102+lift*1.6,side*.090),
    ]),10,.0058,5,false);
  },[side,pitch]);
  return <mesh geometry={geometry}><meshStandardMaterial color="#e7c99a" roughness={.62}/></mesh>;
}

export default function Koi({pose={},pattern='kohaku'}){
  const palette=PALETTES[pattern]??PALETTES.kohaku;
  const style=useSurfaceStyle(palette);
  const geometries=useMemo(()=>{
    const body=koiBody(pose,pattern);
    const fins=finNames.map(([name,side])=>koiFin(name,pose,pattern,side));
    return {body,fins};
  },[pose.phase,pose.bend,pose.effort,pose.finSpread,pose.mouth,pattern]);
  useEffect(()=>()=>{
    geometries.body.dispose();
    geometries.fins.forEach(geometry=>geometry.dispose());
  },[geometries]);
  return <group rotation={[0,0,pose.pitch??0]}>
    <PaintedSurface geometry={geometries.body} style={style}/>
    {geometries.fins.map((geometry,index)=>{
      const [name,side]=finNames[index];
      return <mesh key={name+side} geometry={geometry} castShadow
        position={[0,0,koiSwayAt(finAnchorX[name]??0,pose)]}
        rotation={koiFinRotation(name+side,pose)} renderOrder={4}>
        <meshPhysicalMaterial vertexColors transparent opacity={.78}
          roughness={.42} metalness={FIN_METAL[pattern]??.04} clearcoat={.12} side={DoubleSide}
          depthWrite={false}/>
      </mesh>;
    })}
    {koiEyes.map((eye,index)=><mesh key={index} position={eye.at} scale={eye.size}>
      <sphereGeometry args={[1,20,14]}/><meshStandardMaterial color={eye.color}
        roughness={eye.color==='#fff7de'?1:.24} metalness={eye.color==='#f7e8c4'?.25:0}/>
    </mesh>)}
    {[-1,1].map(side=><Barbel key={side} side={side} pitch={pose.pitch}/>)}
    <mesh position={[.941,-.028,0]} rotation={[0,Math.PI/2,0]}
      scale={[1,1+(pose.mouth??0)*1.4,1+(pose.mouth??0)*.7]}>
      <torusGeometry args={[.020,.006,8,18]}/><meshStandardMaterial color="#6e432f" roughness={.58}/>
    </mesh>
    <mesh position={[.944,-.028,0]} scale={[.006,.014*(.5+(pose.mouth??0)),.018*(.5+(pose.mouth??0))]}>
      <sphereGeometry args={[1,12,10]}/><meshBasicMaterial color="#2b1611"/>
    </mesh>
  </group>;
}
