import React from 'react';
import {StagePaint} from '../../art/materials.jsx';
import {useRef,useLayoutEffect} from 'react';
import {tentacleGeometry,tentacleLine} from '../reef.mjs';
import {useGeometry} from './geometry.jsx';

const anemoneCount=39;
function Tentacle({i,time,reactivity}){
  const geometry=useGeometry(()=>tentacleGeometry(i,0),[i]);
  const node=useRef();
  const phase=i*2.39996323;
  const base=tentacleLine(i,0).getPoint(0);
  useLayoutEffect(()=>{
    const amount=.034*Math.sin(phase+time*2.6)+.021*Math.cos(i+time*1.4);
    node.current.position.set(-base.x,0,-base.z);
    node.current.parent.rotation.set(amount+reactivity*.12*Math.sin(phase),0,amount-reactivity*.12*Math.cos(phase));
  },[time,i,phase,base,reactivity]);
  return <group position={base}><group><mesh ref={node} geometry={geometry} castShadow receiveShadow><StagePaint vertexColors/></mesh></group></group>;
}
export function Anemone({position,time=0,reactivity=0,quantity=anemoneCount,scale}){
  return <group position={position} scale={scale}>
    <mesh scale={[.83,.20,.79]} position={[0,.03,0]} castShadow receiveShadow>
      <sphereGeometry args={[1,32,16]}/><StagePaint color="#875f81"/>
    </mesh>
    {Array.from({length:quantity},(_,i)=><Tentacle key={i} i={i} time={time} reactivity={reactivity}/>)}
  </group>;
}
