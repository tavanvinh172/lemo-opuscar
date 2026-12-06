import React from 'react';
import {StagePaint} from '../../art/materials.jsx';


export function Coral({position,scale=1,color='#c98f78',seed=0}){
  return <group position={position} scale={scale}>
    {Array.from({length:7},(_,i)=>{
      const angle=(i+seed)*2.399963,spread=.06*i,height=.2+.24*Math.sin(i*1.4+seed)**2;
      return <mesh key={i} rotation={[.33*Math.cos(angle),0,.33*Math.sin(angle)]}
        position={[Math.cos(angle)*spread,height*.44,Math.sin(angle)*spread]} castShadow receiveShadow>
        <capsuleGeometry args={[.045,height,5,9]}/><StagePaint color={color}/>
      </mesh>;
    })}
  </group>;
}
