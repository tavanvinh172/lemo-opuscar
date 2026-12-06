import {RuntimeCharacter} from '../../runtime/characters/registry.jsx';
import React,{useEffect,useMemo} from 'react';
import {Composition,registerRoot} from 'remotion';
import {CatmullRomCurve3,Color,Float32BufferAttribute,TubeGeometry,Vector3} from 'three';
import {CharacterFilm,CharacterSheet} from '../../runtime/art/showcase.jsx';
import {StagePaint} from '../../runtime/art/materials.jsx';
import {storyCameras} from '../../runtime/cameras.mjs';
import {branch,poseAt} from './model.mjs';

function Stage(){
  const wood=useMemo(()=>{
    const points=[[-4,-.66,-.09],[-2,branch.y,0],[0,branch.y,0],[1.7,branch.y,0],[3.8,-.73,.1]];
    const geometry=new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),95,branch.radius,36);
    const p=geometry.attributes.position,colors=[];
    const dark=new Color('#645041'),light=new Color('#997253');
    for(let i=0;i<p.count;i++){
      const shade=.64+.22*Math.sin(p.getY(i)*79+p.getZ(i)*44+Math.sin(p.getX(i)*1.5))+.108*Math.sin(p.getY(i)*284+p.getX(i)*4);
      colors.push(...dark.clone().lerp(light,shade).toArray());
    }
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    return geometry;
  },[]);
  useEffect(()=>()=>wood.dispose(),[wood]);
  return <>
    <mesh geometry={wood} castShadow receiveShadow><StagePaint vertexColors/></mesh>
    {Array.from({length:17},(_,i)=>{
      const x=(i*1.37)%7-3.5,y=1.42*Math.sin(i*3.13+.65)+.13;
      return <mesh key={i} position={[x,y,-1.32-(i%4)*.26]} rotation={[.23,0,i*2.2]} scale={[.12+.07*(i%4),.33+(i%3)*.10,.029]}>
        <sphereGeometry args={[1,22,12]}/><meshBasicMaterial color={['#9aae79','#8f9e68','#a8ac79'][i%3]}/>
      </mesh>;
    })}
  </>;
}
const sheetPose=poseAt(13);
const panels=[
  {label:'Hông · mào, thân dẹp bên và đuôi cuộn',width:680,height:370,view:{position:[-.1,.13,5],target:[-.55,-.07,0],vertical:1.68}},
  {label:'Góc 3/4 · mắt tháp và đường hàm',width:680,height:370,view:{position:[3.4,1.45,4.3],target:[-.16,.02,0],vertical:1.69}},
  {label:'Cận chân · hai bó ngón bám cành',width:1360,height:385,stage:true,view:{position:[.82,.31,3.6],target:[.15,-.37,0],vertical:.91}},
];
const viewAt=(frame,pose)=>frame<36
  ? {position:[-.3,1.10,4.90],target:[-.33,-.06,0],fov:37}
  : frame<101
    ? storyCameras.tracking({target:[pose.x-.06,-.19,0],offset:[1.25,.63,3.2],fov:40})
    : storyCameras.macro({target:[pose.x+.68,.26,0],offset:[1.18,.38,2.16],fov:36});
const Actor=({pose})=><RuntimeCharacter sample={{id:'la',pose}}/>;
const Film=()=> <CharacterFilm Actor={Actor} Stage={Stage} poseAt={poseAt} viewAt={viewAt} background="#bec897"/>;
const Sheet=()=> <CharacterSheet Actor={Actor} Stage={Stage} pose={sheetPose} panels={panels} title="LÁ" subtitle="· Tắc kè hoa Panther / Furcifer pardalis" background="#dae4c5"/>;
registerRoot(()=> <>
  <Composition id="ChameleonFilm" component={Film} width={1440} height={900} fps={24} durationInFrames={144}/>
  <Composition id="ChameleonSheet" component={Sheet} width={1360} height={840} fps={24} durationInFrames={1}/>
</>);
