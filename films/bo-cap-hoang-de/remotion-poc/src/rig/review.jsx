import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {NoToneMapping} from 'three';
import {ArtCamera} from '../art-style-kit/camera.jsx';
import {Daylight} from '../art-style-kit/lighting.jsx';
import {ArticulatedKep} from './asset.jsx';
import {demoPose} from './solve.mjs';
import {actions, actionPose, START_X} from './motion.mjs';

const jointView={position:[3.6,2.65,5],target:[0,.28,0],vertical:1.48};

function Panel({detail,label,pose}) {
  return <div style={{position:'relative',height:530,width:700}}>
    <ThreeCanvas width={700} height={530} orthographic gl={{antialias:true,toneMapping:NoToneMapping}}>
      <color attach="background" args={['#f3ecda']} />
      <ArtCamera view={jointView} /><Daylight />
      <ArticulatedKep pose={pose} detail={detail} />
    </ThreeCanvas>
    <div style={{position:'absolute',top:28,left:30,font:'bold 28px Arial',color:'#263141'}}>{label}</div>
  </div>;
}

function Pilot() {
  const frame=useCurrentFrame();
  const pose=demoPose(frame/72);
  return <AbsoluteFill style={{background:'#f3ecda',color:'#263141',fontFamily:'Arial'}}>
    <div style={{display:'flex'}}>
      <Panel pose={pose} detail="full" label="GLB gốc · 400.000 tam giác" />
      <Panel pose={pose} detail="reduced" label="Decimate · 48.000 tam giác" />
    </div>
    <div style={{position:'absolute',left:30,bottom:28,fontSize:25}}>
      Thử khớp · chân trước, càng cùng bên và một khớp đuôi
    </div>
  </AbsoluteFill>;
}

function MotionPreview({action}) {
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const state=actionPose(action,frame);
  return <AbsoluteFill style={{background:'#f3ecda'}}>
    <ThreeCanvas width={width} height={height} orthographic gl={{antialias:true,toneMapping:NoToneMapping}}>
      <color attach="background" args={['#f3ecda']} />
      <ArtCamera view={{...jointView,vertical:1.75}} /><Daylight />
      <ArticulatedKep pose={state.pose} position={[state.x-START_X-.29,0,0]} softenClaws />
    </ThreeCanvas>
    <div style={{position:'absolute',top:40,left:50,font:'bold 44px Arial',color:'#263141'}}>{action}</div>
  </AbsoluteFill>;
}

export function RigReview() {
  return <>
    <Composition id="KepJointPilot" component={Pilot} width={1400} height={600} fps={24} durationInFrames={72} />
    {actions.map((action,index)=><Composition key={action} id={['Idle','Walk','Claw','Tail'][index]}
      component={MotionPreview} defaultProps={{action}} width={1200} height={900} fps={24} durationInFrames={48} />)}
  </>;
}
registerRoot(RigReview);
