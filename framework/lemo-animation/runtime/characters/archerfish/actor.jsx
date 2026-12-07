import React,{useEffect,useLayoutEffect,useMemo} from 'react';
import {CatmullRomCurve3,DoubleSide,TubeGeometry,Vector3} from 'three';
import {PaintedSurface} from '../../art/showcase.jsx';
import {useSpeciesFinish} from '../../art/surface.jsx';
import {archerBody,archerDeform,archerFin,tailFlex} from './model.mjs';

const bands=['#7a9692','#d6e4c4','#fff3d6'],cuts=[.04,.55];
const fins=['tail','dorsal','anal','pectoral'];
const eyes=[-1,1];
const jawPath=[[.71,.026,.119],[.86,.056,.103],[1.01,.10,.069],[1.115,.141,.027]];

export default function Archerfish({pose}){
  const body=useMemo(archerBody,[]);
  const rest=useMemo(()=>body.attributes.position.array.slice(),[body]);
  const membranes=useMemo(()=>Object.fromEntries(fins.map(name=>[name,archerFin(name)])),[]);
  const jawLine=useMemo(()=>new TubeGeometry(new CatmullRomCurve3(jawPath.map(p=>new Vector3(...p))),16,.009,8),[]);
  const finish=useSpeciesFinish({bands,thresholds:cuts,ink:'#273e40',inkWidth:.0055,shadowStrength:.24});
  useLayoutEffect(()=>{finish.paint.side=DoubleSide;},[finish.paint]);
  useLayoutEffect(()=>{archerDeform(body,rest,pose);},[body,rest,pose]);
  useEffect(()=>()=>{body.dispose();jawLine.dispose();Object.values(membranes).forEach(geometry=>geometry.dispose());},
    [body,jawLine,membranes]);
  const tail=tailFlex(-1.085,pose.phase,pose.effort);
  const freeFin=pose.finEffort??1;
  return <group position={pose.position} rotation={[0,pose.yaw,pose.pitch,'YXZ']}>
    <PaintedSurface geometry={body} style={finish}/>
    <PaintedSurface geometry={membranes.tail} style={{paint:finish.paint}}
      position={[-1.105,0,tail]} rotation={[.03,.45*Math.sin(pose.phase-.46)*pose.effort,0]}/>
    <PaintedSurface geometry={membranes.dorsal} style={{paint:finish.paint}} position={[-.21,.331,0]}
      rotation={[.063*Math.sin(pose.phase)*freeFin,0,.034]}/>
    <PaintedSurface geometry={membranes.anal} style={{paint:finish.paint}} position={[-.21,-.258,0]}
      rotation={[.14*Math.sin(pose.phase-.38)*freeFin,0,0]}/>
    {eyes.map(side=><group key={side}>
      <group position={[.37,-.099,.161*side]} rotation={[side*.3,side*.21*Math.sin(pose.phase+side*.91)*freeFin,
        .15+.11*Math.sin(pose.phase-.41)*pose.effort]} scale={[1,1,side]}>
        <PaintedSurface geometry={membranes.pectoral} style={{paint:finish.paint}}/>
      </group>
      <group position={[.729,.205,.154*side]} rotation={[.09*side,-.16*side,0]}>
        <mesh scale={[.118,.107,.041]}><sphereGeometry args={[1,32,24]}/><meshBasicMaterial color="#344943"/></mesh>
        <mesh position={[.012,.006,.036*side]} scale={[.076,.074,.017]}>
          <sphereGeometry args={[1,32,24]}/><meshBasicMaterial color="#d1a665"/>
        </mesh>
        <mesh position={[.02+.019*pose.gaze,.011+.027*pose.gaze,.052*side]} scale={[.055,.060,.009]}>
          <sphereGeometry args={[1,28,20]}/><meshBasicMaterial color="#182f33"/>
        </mesh>
        <mesh position={[.014+.018*pose.gaze,.038+.029*pose.gaze,.061*side]} scale={[.018,.016,.0045]}>
          <sphereGeometry args={[1,20,14]}/><meshBasicMaterial color="#f6efc9"/>
        </mesh>
      </group>
      <group position={[.71,0,0]} rotation={[0,0,-pose.jaw]}>
        <mesh position={[-.71,0,0]} scale={[1,1,side]} geometry={jawLine} dispose={null}>
          <meshBasicMaterial color="#41544a"/>
        </mesh>
      </group>
    </group>)}
  </group>;
}
