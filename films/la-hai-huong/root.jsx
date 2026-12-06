import React from 'react';
import {registerRoot} from 'remotion';
import {Euler,PerspectiveCamera,Vector3} from 'three';
import {FilmComposition,DirectionMark,ExplanatoryGraphics,SafeArea} from '../../framework/lemo-animation/runtime/index.jsx';
import {eyePosition,eyeRotation} from '../../framework/lemo-animation/runtime/characters/panther-chameleon/model.mjs';
import {duration,fps,scene,captions} from './timeline.mjs';

function Midge({position,time,tint='#e7a84b',scale=1}){
  return <group position={position} scale={scale} rotation={[.4,time*.48,.21]}>
    <mesh scale={[.11,.054,.059]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={tint} roughness={.85}/></mesh>
    <mesh position={[.082,.006,0]} scale={[.045,.041,.045]}>
      <sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#503a21"/>
    </mesh>
    {[-1,1].map(side=><mesh key={side} position={[-.012,.030,side*.063]}
      rotation={[side*(.6+.52*Math.sin(time*48)),-.42*side,.22]} scale={[.103,.012,.052]}>
      <sphereGeometry args={[1,14,8]}/><meshBasicMaterial color="#fff2c3" transparent opacity={.82}/>
    </mesh>)}
  </group>;
}

function ForestLife({frame,interactions}){
  const t=frame/fps;
  return <>
    <Midge position={interactions.near} time={t}/>
    {t<22.9&&<Midge position={interactions.far} time={t+.38} tint="#78bac2" scale={.86}/>}
  </>;
}

const colors=['#9ce2ea','#ffc36c'];
function GazeGraphics({frame,actors,interactions,view,profile,width,height}){
  const t=frame/fps;
  const split=t>=15&&t<23;
  const together=t>=37.6&&t<42;
  const intro=t>=6&&t<15;
  if(!split&&!together&&!intro)return null;
  const pose=actors[0].sample.pose;
  const camera=new PerspectiveCamera(view.fov,width/height,.04,80);
  camera.position.set(...view.position);
  camera.up.set(...(view.up??[0,1,0]));
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();
  const project=(point)=>{
    const p=point.clone().project(camera);
    return [Math.round((p.x+1)*width/2),Math.round((1-p.y)*height/2)];
  };
  const label=intro?'Mắt tháp':split?'Hai hướng nhìn':'Cùng một mục tiêu';
  return <>
    <SafeArea profile={profile} style={{pointerEvents:'none'}}>
      <div style={{display:'inline-block',border:'2px solid #95ad8d',borderRadius:12,background:'#173729ee',
        padding:'12px 20px',color:'#fff5d8',font:'700 34px Arial',letterSpacing:1}}>{label}</div>
    </SafeArea>
    {(split||together)&&<ExplanatoryGraphics key={frame} width={width} height={height}>
      {[-1,1].map((side,i)=>{
        const eye=new Vector3(.005,.012,side*.108).applyEuler(new Euler(...eyeRotation(side,pose)))
          .add(new Vector3(...eyePosition(side))).applyQuaternion(pose.orientation).add(new Vector3(pose.x,pose.y,pose.z));
        const target=new Vector3(...(split&&side===-1?interactions.far:interactions.near));
        const from=project(eye),end=project(target),to=[end[0]+(from[0]-end[0])*.13,end[1]+(from[1]-end[1])*.13];
        return <DirectionMark key={side} from={from} to={to} color={colors[i]}/>;
      })}
    </ExplanatoryGraphics>}
  </>;
}

const production={
  profile:'shorts',frames:duration*fps,narration:false,
  scenes:[{...scene,Props:ForestLife,Graphics:GazeGraphics}],
  captions,
  titles:[{start:0,end:5.6*fps,eyebrow:'LÁ · TẮC KÈ HOA',content:<>Vì sao Lá nhìn<br/>hai hướng<br/>cùng lúc?</>}],
  audio:[{id:'forest',kind:'ambience',file:'forest.wav',volume:.96}],
};
registerRoot(()=> <FilmComposition id="LaHaiHuong" production={production}/>);
