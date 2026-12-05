import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Composition, registerRoot, useVideoConfig} from 'remotion';
import {NoToneMapping, PCFShadowMap} from 'three';
import {ArtCamera} from '../art-style-kit/camera.jsx';
import {Daylight} from '../art-style-kit/lighting.jsx';
import {Habitat} from './habitat.jsx';
import {Kep, looks} from './kep.jsx';
import {portraits, stageShots} from './views.mjs';

function ReviewCanvas({view, orthographic = false, children}) {
  const {width,height} = useVideoConfig();
  return <ThreeCanvas width={width} height={height} dpr={1} orthographic={orthographic}
    shadows={orthographic ? false : {type:PCFShadowMap}} gl={{antialias:true, toneMapping:NoToneMapping}}>
    <color attach="background" args={[orthographic ? '#f3ecda' : '#b9d4c8']} />
    <ArtCamera view={view} />
    <Daylight />
    {children}
  </ThreeCanvas>;
}

function ModelSheet({view, look = 'b', comparison = false}) {
  return <AbsoluteFill>
    <ReviewCanvas view={view} orthographic><Kep look={look} /></ReviewCanvas>
    {!comparison && <>
      <div style={{position:'absolute',top:54,left:65,color:'#253142',font:'bold 58px Arial'}}>Kẹp</div>
      <div style={{position:'absolute',bottom:54,left:65,color:'#405361',font:'bold 30px Arial'}}>{view.label}</div>
    </>}
  </AbsoluteFill>;
}

function HabitatShot({shot}) {
  return <AbsoluteFill>
    <ReviewCanvas view={shot}>
      <Habitat exterior={shot.exterior} />
      <Kep scale={12.0} position={[-.38,.004,.22]} rotation={.10} />
    </ReviewCanvas>
  </AbsoluteFill>;
}

function Root() {
  return <>
    {Object.keys(looks).map(look => <Composition key={look} id={`V3Paint-${look}`}
      component={ModelSheet} durationInFrames={1} fps={24} width={1200} height={900}
      defaultProps={{view:portraits[3], look, comparison:true}} />)}
    {portraits.map(view => <Composition key={view.id} id={view.id}
      component={ModelSheet} durationInFrames={1} fps={24} width={1600} height={1200} defaultProps={{view}} />)}
    {stageShots.map(shot => <Composition key={shot.id} id={shot.id}
      component={HabitatShot} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={{shot}} />)}
  </>;
}

registerRoot(Root);
