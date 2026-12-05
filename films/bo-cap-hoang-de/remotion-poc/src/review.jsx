import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Composition, registerRoot, useVideoConfig} from 'remotion';
import {NoToneMapping} from 'three';
import {reviewViews, terrariumView} from './camera.mjs';
import {ScorpionModel} from './scorpion-model.jsx';
import {Terrarium} from './stage.jsx';

export function Camera({view}) {
  const camera = useThree((state) => state.camera);
  const {width,height} = useVideoConfig();
  useLayoutEffect(() => {
    camera.position.set(...view.position);
    camera.up.set(...(view.up ?? [0,1,0]));
    camera.near = 0.05;
    camera.far = 70;
    camera.lookAt(...view.target);
    if (camera.isOrthographicCamera) {
      const span = view.vertical;
      camera.top = span/2;
      camera.bottom = -span/2;
      camera.left = -span*width/height/2;
      camera.right = span*width/height/2;
    } else {
      camera.fov = view.fov;
    }
    camera.updateProjectionMatrix();
  }, [camera, view, width, height]);
  return null;
}

function Lights({studio = false}) {
  return <>
    <ambientLight intensity={studio ? 1.15 : 1.25} color={studio ? '#e6e8ef' : '#e2f3ea'} />
    <directionalLight position={[-3.5,7,3]} intensity={2.50} color={studio ? '#ffe5d0' : '#ffe0b9'} />
    <directionalLight position={[5,3,-5]} intensity={0.68} color="#c8e1f4" />
  </>;
}

function SubjectSheet({view}) {
  const {width,height}=useVideoConfig();
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} orthographic dpr={1}
      gl={{antialias:true,toneMapping:NoToneMapping}}>
      <color attach="background" args={['#ede5d4']} />
      <Camera view={view} />
      <Lights studio />
      <ScorpionModel shadows={!view.up && view.id === 'KepThreeQuarter'} />
    </ThreeCanvas>
    <div style={{position:'absolute',top:67,left:73,color:'#263641',font:'800 70px Arial,sans-serif'}}>Kẹp</div>
    <div style={{position:'absolute',bottom:64,left:74,color:'#415563',font:'600 39px Arial,sans-serif'}}>{view.label}</div>
  </AbsoluteFill>;
}

function LookFrame() {
  const {width,height}=useVideoConfig();
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} dpr={1}
      gl={{antialias:true,toneMapping:NoToneMapping}}>
      <color attach="background" args={['#a0c0af']} />
      <Camera view={terrariumView} />
      <Lights />
      <Terrarium wide />
      <group position={[-.72,0,.19]} rotation={[0,.15,0]} scale={.83}>
        <ScorpionModel />
      </group>
    </ThreeCanvas>
  </AbsoluteFill>;
}

function ReviewRoot() {
  return <>
    {reviewViews.map((view) => <Composition key={view.id} id={view.id} component={SubjectSheet}
      durationInFrames={1} fps={24} width={1600} height={1200} defaultProps={{view}} />)}
    <Composition id="BeNuoi" component={LookFrame} durationInFrames={1} fps={24} width={1080} height={1920} />
  </>;
}

registerRoot(ReviewRoot);
