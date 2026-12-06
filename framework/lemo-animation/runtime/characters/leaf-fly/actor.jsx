import React,{useEffect,useMemo} from 'react';
import {CatmullRomCurve3,DoubleSide,TubeGeometry,Vector3} from 'three';
import {PaintedSurface} from '../../art/showcase.jsx';
import {useSpeciesFinish} from '../../art/surface.jsx';
import {flyBody,flyFeet,wingGeometry} from './model.mjs';

const bands=['#8d7162','#e0bc84','#fff0c5'],cuts=[.09,.64];
const sides=[-1,1];

function curve(data,radius,segments=14){
  return new TubeGeometry(new CatmullRomCurve3(data.map(p=>new Vector3(...p))),segments,radius,8);
}
function feeler(side){
  return curve([[.19,.201,.042*side],[.25,.252,.076*side],[.306,.287,.088*side],
    [.326,.274,.109*side]],.0068);
}
function legGeometry(foot){
  const [x,,z]=foot;
  return curve([[x*.36,.113,z*.35],[x*.74,.083,z*.76],[x*1.17,.048,z*1.1],
    foot,[x+.026,.001,z+.019*Math.sign(z)]],.0092,16);
}

export default function LeafFly({pose}){
  const body=useMemo(flyBody,[]);
  const membrane=useMemo(wingGeometry,[]);
  const legs=useMemo(()=>flyFeet.map(legGeometry),[]);
  const antennae=useMemo(()=>sides.map(feeler),[]);
  const finish=useSpeciesFinish({bands,thresholds:cuts,ink:'#3b2d29',inkWidth:.0041,shadowStrength:.23});
  useEffect(()=>()=>{body.dispose();membrane.dispose();[...legs,...antennae].forEach(g=>g.dispose());},
    [body,membrane,legs,antennae]);
  if(pose.size===0)return null;
  return <group position={pose.position} rotation={pose.rotation} scale={pose.size}>
    <PaintedSurface geometry={body} style={finish}/>
    {sides.map((side,index)=><group key={side}>
      <mesh geometry={antennae[index]} dispose={null} rotation={[0,side*.07*pose.alert,0]}>
        <meshToonMaterial color="#724832"/>
      </mesh>
      <mesh position={[.192,.172,.073*side]} scale={[.066,.063,.034]} castShadow>
        <sphereGeometry args={[1,25,19]}/><meshToonMaterial color="#9b4638"/>
      </mesh>
      <mesh position={[.211,.200,.100*side]} scale={[.013,.012,.005]}>
        <sphereGeometry args={[1,14,11]}/><meshBasicMaterial color="#f6cf9c"/>
      </mesh>
      <group position={[-.015,.012,.02*side]} rotation={[side*(pose.wing+pose.amplitude*Math.sin(pose.phase)),
        side*(.45+.8*pose.feet),side*.06]} scale={[1,1,side]}>
        <mesh geometry={membrane} dispose={null} castShadow>
          <meshToonMaterial vertexColors side={DoubleSide} transparent opacity={.87} depthWrite={false}/>
        </mesh>
      </group>
    </group>)}
    {legs.map((geometry,i)=><group key={i} position={[0,.135,0]}
      rotation={[Math.sign(flyFeet[i][2])*(1-pose.feet)*.72,0,(1-pose.feet)*.18]}>
      <mesh position={[0,-.135,0]} geometry={geometry} castShadow dispose={null}>
        <meshToonMaterial color="#4d382c"/>
      </mesh>
    </group>)}
  </group>;
}
