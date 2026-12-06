import React from 'react';
import {AbsoluteFill,Audio,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Character} from '../../framework/lemo-animation/runtime/characters/registry.jsx';
import {Environment,getEnvironment} from '../../framework/lemo-animation/runtime/environments/registry.jsx';
import {ShowcaseCanvas} from '../../framework/lemo-animation/runtime/art/showcase.jsx';
import {storyCameras} from '../../framework/lemo-animation/runtime/cameras.mjs';
import {captions,filmState,fps,length} from './timeline.mjs';

const id='reef-shallows', env=getEnvironment(id);
const blend=(from,to,progress)=>from.map((x,i)=>x+(to[i]-x)*Math.min(1,Math.max(0,progress)));
function cameraAt(state){
  const {t,position:[x,y,z]}=state;
  if(t<6)return storyCameras.dolly({target:[-.82,-.13,0],from:[-.5,1.89,6.55],to:[-.31,1.61,5.84],progress:t/6,fov:41});
  if(t<14)return storyCameras.tracking({target:[x-.17,y-.11,z*.40],offset:[.43,.69,4.41],lookAhead:[-.24,-.08,0],fov:43});
  if(t<22)return storyCameras.tracking({target:[Math.max(-1.70,x-.33),-.23,0],offset:[-1.43,.64,4.32],lookAhead:[-.13,-.03,0],fov:42});
  if(t<32)return storyCameras.dolly({target:[x-.44,y-.02,z-.05],from:[-.64,.31,3.19],to:[-.52,.37,2.93],progress:(t-22)/10,fov:38});
  if(t<37)return storyCameras.topDown({target:[-1.27,-.08,.09],height:4.38,up:[0,0,-1],fov:42});
  return {target:[-1.18,-.22,.08],position:blend([-1.77,1.40,4.29],[-2.13,2.05,5.72],(t-37)/5),fov:40};
}

function MucusIllustration({state}){
  const [x,y,z]=state.position;
  return <group position={[x-.17,y+.055,z+.24]} rotation={[0,0,.12]}>
    {[.55,.63].map((radius,i)=><mesh key={radius} scale={[1,.52,1]} rotation={[0,0,.12+i*.49]}>
      <torusGeometry args={[radius,.0115,8,70,1.29+i*.49]}/>
      <meshBasicMaterial color={i?'#eff9d0':'#caf3e6'} transparent opacity={state.mucus*.87} depthWrite={false}/>
    </mesh>)}
  </group>;
}
const font='Arial, sans-serif';
function Overlay({state}){
  const {t,mucus}=state;
  const cue=captions.find(([from,to])=>t>=from&&t<to);
  const title=t<4.22;
  const titleOpacity=Math.min(1,t*3.7,Math.max(0,(4.22-t)*2.5));
  const palette='#eaf6de';
  return <>
    {title&&<div style={{position:'absolute',top:65,left:72,opacity:titleOpacity,color:palette,
      fontFamily:font,textShadow:'0 3px 21px #1d4c5d',letterSpacing:-1.1}}>
      <div style={{fontSize:23,fontWeight:700,letterSpacing:3.9,color:'#d4eee2'}}>ĐỜI SỐNG DƯỚI RẠN</div>
      <div style={{fontSize:68,fontWeight:800,marginTop:7,lineHeight:1.03}}>Vì sao Cam<br/>ở gần hải quỳ?</div>
    </div>}
    {mucus>0&&<div style={{position:'absolute',right:77,top:119,opacity:mucus,color:palette,
      borderLeft:'4px solid #c3f4dd',background:'#214f58e8',padding:'10px 15px',font:'bold 26px '+font}}>
      Lớp nhầy trên da <span style={{fontSize:19,fontWeight:400}}>(minh họa)</span>
    </div>}
    {cue&&<div style={{position:'absolute',bottom:54,left:60,right:60,textAlign:'center',
      color:'#fff9e7',font:'bold 30px '+font}}>
      <span style={{display:'inline-block',borderRadius:10,background:'#183f4be8',padding:'10px 23px'}}>{cue[2]}</span>
    </div>}
  </>;
}
function Film(){
  const frame=useCurrentFrame(),{width,height}=useVideoConfig(),state=filmState(frame);
  return <AbsoluteFill>
    <ShowcaseCanvas width={width} height={height} view={cameraAt(state)} background={env.background}>
      <Environment id={id} frame={frame} fps={fps} reactivity={state.reactivity} shadow={state.shadow}/>
      <Character id="cam" behavior={state.behavior} frame={frame} fps={fps} progress={state.progress}
        position={state.position} rotation={[0,state.wrapperYaw,0]}/>
      {state.mucus>0&&<MucusIllustration state={state}/>}
    </ShowcaseCanvas>
    <Overlay state={state}/>
    <Audio src={staticFile('cam-mix.wav')}/>
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="CamHaiQuy" component={Film} width={1440} height={900} fps={fps} durationInFrames={fps*length}/>);
