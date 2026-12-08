import React,{useEffect,useMemo} from 'react';
import {DoubleSide} from 'three';
import {bettaBody,bettaFin} from './model.mjs';

const fins=[['tail',1],['dorsal',1],['anal',1],['pelvic',1],['pelvic',-1],['pectoral',1],['pectoral',-1]];

function Eye({side,gaze}){
  return <group position={[.437,.039,side*.088]} rotation={[0,side*.29,0]}>
    <mesh scale={[.082,.077,.039]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#573b47" roughness={.52}/></mesh>
    <mesh position={[.006,-.001,side*.027]} scale={[.063,.062,.026]}><sphereGeometry args={[1,25,16]}/><meshStandardMaterial color="#a57b4f" metalness={.19} roughness={.23}/></mesh>
    <mesh position={[.011+gaze*.012,.002,side*.046]} scale={[.048,.047,.023]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#0b1920" roughness={.18}/></mesh>
    <mesh position={[.025,.021,side*.064]} scale={[.013,.011,.006]}><sphereGeometry args={[1,10,8]}/><meshBasicMaterial color="#fff2d8"/></mesh>
    <mesh position={[-.009,-.016,side*.065]} scale={[.004,.004,.003]}><sphereGeometry args={[1,8,7]}/><meshBasicMaterial color="#8db8bc"/></mesh>
  </group>;
}

export default function Betta({pose}){
  const geometry=useMemo(()=>[bettaBody(pose),...fins.map(([name,side])=>bettaFin(name,pose,side))],[pose]);
  useEffect(()=>()=>geometry.forEach(mesh=>mesh.dispose()),[geometry]);
  return <group>
    <mesh geometry={geometry[0]} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.35} metalness={.14}/></mesh>
    {geometry.slice(1).map((item,i)=><mesh key={i} geometry={item} castShadow receiveShadow>
      <meshPhysicalMaterial vertexColors roughness={.41} metalness={.05} clearcoat={.14} side={DoubleSide}/>
    </mesh>)}
    {[-1,1].map(side=><React.Fragment key={side}>
      <Eye side={side} gaze={pose.gaze}/>
      <mesh position={[.311,-.022,side*.117]} rotation={[side*.05,side*.07,-.33]} scale={[.011,.122,.008]}>
        <sphereGeometry args={[1,12,16]}/><meshStandardMaterial color="#713c47" roughness={.59}/>
      </mesh>
    </React.Fragment>)}
    <mesh position={[.626,-.058,.001]} rotation={[0,0,.15]} scale={[.035,.009,.031]}>
      <sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#673546" roughness={.49}/>
    </mesh>
  </group>;
}
