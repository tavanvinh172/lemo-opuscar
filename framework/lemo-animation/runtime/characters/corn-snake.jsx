import React,{useLayoutEffect,useMemo,useEffect} from 'react';
import {createCelPaint} from '../art/materials.jsx';
import {createHullInk} from '../art/outline.jsx';
import {createBody,deformBody,frameAt,createEye} from '../../examples/corn-snake/model.mjs';

export default function Snake({pose:state}){
  const geometry=useMemo(createBody,[]);
  const eyes=useMemo(()=>[-1,1].map(createEye),[]);
  const paint=useMemo(()=>createCelPaint({bands:['#a98a77','#e4c9b0','#fff2dd'],
    thresholds:[.12,.56],shadowStrength:.42,vertexColors:true}),[]);
  const ink=useMemo(()=>createHullInk({color:'#543833',thickness:.00185}),[]);
  const head=frameAt(.047,state);
  const tongue=state.flick;
  useLayoutEffect(()=>{deformBody(geometry,state);},[geometry,state]);
  useEffect(()=>()=>{geometry.dispose();paint.dispose();ink.dispose();eyes.forEach(eye=>eye.dispose());},[geometry,paint,ink,eyes]);
  return <>
    <mesh geometry={geometry} material={paint} frustumCulled={false} castShadow receiveShadow dispose={null}/>
    <mesh geometry={geometry} material={ink} frustumCulled={false} dispose={null}/>
    <group position={head.center} quaternion={head.rotation}>
      {eyes.map((eye,i)=><mesh key={i} geometry={eye}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>)}
      {tongue>.08&&<group position={[.120,-.020,0]} scale={[tongue,1,tongue]}>
        <mesh position={[.056,0,0]}><boxGeometry args={[.121,.006,.012]}/><meshBasicMaterial color="#773b52"/></mesh>
        {[-1,1].map(side=><mesh key={side} position={[.126,0,side*.012]} rotation={[0,-side*.48,0]}>
          <boxGeometry args={[.040,.004,.0043]}/><meshBasicMaterial color="#773b52"/>
        </mesh>)}
      </group>}
    </group>
  </>;
}

