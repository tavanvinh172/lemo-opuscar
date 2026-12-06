import {RuntimeCharacter} from '../../runtime/characters/registry.jsx';
import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {CharacterFilm,CharacterSheet} from '../../runtime/art/showcase.jsx';
import {StagePaint} from '../../runtime/art/materials.jsx';
import {storyCameras} from '../../runtime/cameras.mjs';
import {poseAt} from './model.mjs';

const stillPose={x:0,y:0,z:0,yaw:0,roll:0,t:0,speed:0};
function Stage(){
  return <>
    <fogExp2 attach="fog" args={['#94bec0',.090]}/>
    <mesh position={[0,-1.05,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[40,34]}/><StagePaint color="#9fae87"/></mesh>
    <mesh position={[-1.8,-.91,.0]} scale={[1,.18,.65]}><icosahedronGeometry args={[1,2]}/><StagePaint color="#798982"/></mesh>
    {Array.from({length:29},(_,i)=>{
      const angle=i*2.39996,r=.14+.71*Math.sqrt((i+1)/29),h=.60+.57*Math.sin(i*1.66)**2+(i%5===0?.24:0);
      return <mesh key={i} position={[-1.88+r*Math.cos(angle),-.95+h*.49,r*Math.sin(angle)]}
        rotation={[Math.sin(angle)*.19,0,-Math.cos(angle)*.20]} scale={[.070,h*.57,.075]} castShadow>
        <sphereGeometry args={[1,28,18]}/><StagePaint color={['#a994b3','#d0a8bc','#b293ad'][i%3]}/>
      </mesh>;
    })}
    {[[1.8,-.87,-.71],[2.43,-.93,-.28],[.89,-.96,-.87],[-3,-.93,-1.16]].map((p,i)=><mesh key={i} position={p} scale={[.42,.16,.31]} rotation={[0,i+.1,0]}>
      <dodecahedronGeometry args={[1,1]}/><StagePaint color={i%2?'#9aa89a':'#819993'}/></mesh>)}
  </>;
}
const panels=[
  {label:'Hông · ba dải màu và các vây',width:680,height:370,view:{position:[.1,.13,5],target:[-.30,0,0],vertical:1.87}},
  {label:'Góc 3/4 · mõm, mắt, vây ngực',width:680,height:370,view:{position:[3,.9,4.2],target:[.02,.01,0],vertical:1.63}},
  {label:'Lưng · mặt cắt thân dẹp bên',width:1360,height:385,view:{position:[.1,5,.08],target:[-.28,0,0],up:[0,0,-1],vertical:1.49}},
];
const viewAt=(frame,pose)=>frame<36
  ? {position:[.12,1.10,6.2],target:[-.52,-.02,0],fov:37}
  : frame<86
    ? storyCameras.tracking({target:[pose.x,pose.y,.2],offset:[1.04,.85,3.04],fov:43})
    : {position:[-.93,.94,5.25],target:[-.93,-.19,.02],fov:38};
const Actor=({pose})=><RuntimeCharacter sample={{id:'cam',pose}}/>;
const Film=()=> <CharacterFilm Actor={Actor} Stage={Stage} poseAt={poseAt} viewAt={viewAt} background="#94bec0"/>;
const Sheet=()=> <CharacterSheet Actor={Actor} Stage={Stage} pose={stillPose} panels={panels} title="CAM" subtitle="· Cá hề ocellaris / Amphiprion ocellaris" background="#dce8de"/>;
registerRoot(()=> <>
  <Composition id="ClownfishFilm" component={Film} width={1440} height={900} fps={24} durationInFrames={144}/>
  <Composition id="ClownfishSheet" component={Sheet} width={1360} height={840} fps={24} durationInFrames={1}/>
</>);
