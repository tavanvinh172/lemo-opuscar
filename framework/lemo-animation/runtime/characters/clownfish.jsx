import React,{useEffect,useMemo} from 'react';
import {PaintedSurface,useSurfaceStyle} from '../art/showcase.jsx';
import {eyes,parts,finRotation} from '../../examples/clownfish/model.mjs';

const palette={bands:['#a56b64','#edd0b4','#fff4db'],ink:'#472939',thickness:.008};
export default function Actor({pose}){
  const geometry=useMemo(parts,[]);
  useEffect(()=>()=>geometry.forEach(part=>part.geometry.dispose()),[geometry]);
  const style=useSurfaceStyle(palette);
  return <group position={[pose.x,pose.y,pose.z]} rotation={[0,pose.yaw,pose.roll]}>
    {geometry.map(part=><PaintedSurface key={part.name} geometry={part.geometry} style={style}
      position={part.at} rotation={finRotation(part.name,pose)}/>)}
    {eyes.map((eye,i)=><mesh key={i} position={eye.at} scale={eye.size}>
      <sphereGeometry args={[1,28,18]}/><meshBasicMaterial color={eye.color}/>
    </mesh>)}
  </group>;
}
