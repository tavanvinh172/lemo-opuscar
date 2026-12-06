import React from 'react';
import {Audio, AbsoluteFill, Composition, Sequence, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {NoToneMapping, PCFShadowMap} from 'three';
import {ArtCamera} from '../../art-style-kit/camera.jsx';
import {Daylight} from '../../art-style-kit/lighting.jsx';
import {Habitat} from '../../v3/habitat.jsx';
import {ArticulatedKep} from '../asset.jsx';
import {cameraAt,CUT_FRAME,FLOOR,FPS,framePose,hideProfile,LENGTH,SCALE,TRACK_Z} from '../motion.mjs';

function TerrariumTake({wide=false, start=0}) {
  const frame=useCurrentFrame()+start;
  const {width,height}=useVideoConfig();
  const movement=framePose(frame);
  return <ThreeCanvas width={width} height={height} dpr={1} shadows={{type:PCFShadowMap}}
    gl={{antialias:true,toneMapping:NoToneMapping}}>
    <color attach="background" args={['#b9d4c8']} />
    <ArtCamera view={cameraAt(movement,wide)} />
    <Daylight />
    <Habitat exterior={wide} hide={hideProfile} floorChips />
    <ArticulatedKep pose={movement.pose} scale={SCALE} position={[movement.x,FLOOR,TRACK_Z]}
      shadowStrength={.55} softenClaws />
  </ThreeCanvas>;
}

function Captions() {
  const frame=useCurrentFrame();
  if (frame<5 || (frame>=65 && frame<105) || frame>=180) return null;
  const intro=frame<65;
  return <div style={{
    position:'absolute', left:0, right:0, top:intro ? 151 : undefined,
    bottom:intro ? undefined : 260, textAlign:'center',
    font:'900 52px Arial, sans-serif', color:'#fff4e1', letterSpacing:.3,
    WebkitTextStroke:'7px #242c2d', paintOrder:'stroke fill', textShadow:'0 3px 0 #242c2d',
  }}>
    {intro ? 'Kẹp đi đâu thế?' : 'Vào chỗ trú thôi.'}
  </div>;
}

export function KepFilm() {
  return <AbsoluteFill>
    <Sequence durationInFrames={CUT_FRAME} name="Toàn bể">
      <TerrariumTake wide />
    </Sequence>
    <Sequence from={CUT_FRAME} durationInFrames={LENGTH-CUT_FRAME} name="Sát nền">
      <TerrariumTake start={CUT_FRAME} />
    </Sequence>
    <Audio src={staticFile('kep-duong-vao.wav')} />
    <Captions />
  </AbsoluteFill>;
}

function Root() {
  return <Composition id="KepVaoHang" component={KepFilm}
    durationInFrames={LENGTH} fps={FPS} width={1080} height={1920} />;
}

registerRoot(Root);
