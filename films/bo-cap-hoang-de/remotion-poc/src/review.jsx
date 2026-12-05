import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Composition, registerRoot, useVideoConfig} from 'remotion';
import {AgXToneMapping} from 'three';
import {reviewViews, terrariumShots} from './camera.mjs';
import {ScorpionModel} from './scorpion-model.jsx';
import {Terrarium} from './stage.jsx';
import {CinematicLighting} from './lighting.jsx';
import {GroundingPass} from './postfx.jsx';
import {ScorpionGLB} from './scorpion-glb.jsx';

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

function SubjectSheet({view}) {
  const {width,height}=useVideoConfig();
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} orthographic dpr={1.15} shadows
      gl={{antialias:true,toneMapping:AgXToneMapping,toneMappingExposure:1.05}}>
      <color attach="background" args={['#ede5d4']} />
      <Camera view={view} />
      <CinematicLighting portrait />
      <ScorpionModel shadows={!view.up && view.id === 'KepThreeQuarter'} />
    </ThreeCanvas>
    <div style={{position:'absolute',top:67,left:73,color:'#263641',font:'800 70px Arial,sans-serif'}}>Kẹp</div>
    <div style={{position:'absolute',bottom:64,left:74,color:'#415563',font:'600 39px Arial,sans-serif'}}>{view.label}</div>
  </AbsoluteFill>;
}

function TankReview({shot}) {
  const {width,height}=useVideoConfig();
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} dpr={1} shadows
      gl={{antialias:true,toneMapping:AgXToneMapping,toneMappingExposure:1.08}}>
      <color attach="background" args={['#536961']} />
      <fog attach="fog" args={['#536961',10,24]} />
      <Camera view={shot} />
      <CinematicLighting />
      <Terrarium wide />
      <group position={[-.48,0,.19]} rotation={[0,.15,0]} scale={1.08}>
        <ScorpionModel />
      </group>
      <GroundingPass />
    </ThreeCanvas>
    <div style={{position:'absolute',inset:0,pointerEvents:'none',background:'radial-gradient(ellipse at 50% 48%, transparent 46%, rgba(10,17,21,.30) 100%)'}} />
    <div style={{position:'absolute',left:56,bottom:70,color:'#f4e7cf',font:'700 38px Arial,sans-serif',letterSpacing:2,textShadow:'0 2px 12px #14231f'}}>{shot.label}</div>
  </AbsoluteFill>;
}

function GLBAssessment({view, asset, scale, caption}) {
  const {width,height}=useVideoConfig();
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} orthographic dpr={1.15} shadows
      gl={{antialias:true,toneMapping:AgXToneMapping,toneMappingExposure:1.0}}>
      <color attach="background" args={['#ede5d4']} />
      <Camera view={view} />
      <CinematicLighting portrait />
      <ScorpionGLB asset={asset} scale={scale} />
    </ThreeCanvas>
    <div style={{position:'absolute',top:67,left:73,color:'#263641',font:'800 65px Arial,sans-serif'}}>GLB · so sánh</div>
    <div style={{position:'absolute',bottom:64,left:74,color:'#415563',font:'600 36px Arial,sans-serif'}}>{caption}</div>
  </AbsoluteFill>;
}

function ReviewRoot() {
  return <>
    {reviewViews.map((view) => <Composition key={view.id} id={view.id} component={SubjectSheet}
      durationInFrames={1} fps={24} width={1600} height={1200} defaultProps={{view}} />)}
    {terrariumShots.map((shot) => <Composition key={shot.id} id={shot.id} component={TankReview}
      durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={{shot}} />)}
    <Composition id="KepGLB" component={GLBAssessment} durationInFrames={1} fps={24}
      width={1600} height={1200} defaultProps={{view:reviewViews[3],asset:'scorpion-light.glb',scale:17,caption:'Không rig · CC0 · 400k tam giác'}} />
    <Composition id="KepGLBRigged" component={GLBAssessment} durationInFrames={1} fps={24}
      width={1600} height={1200} defaultProps={{view:reviewViews[3],asset:'emperor-scorpion-rigged.glb',scale:9.5,caption:'Có rig · CC BY 4.0 · Idle / Walk / Strike'}} />
  </>;
}

registerRoot(ReviewRoot);
