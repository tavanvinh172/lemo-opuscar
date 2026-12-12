import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption, SafeArea, ShowcaseCanvas, getProductionProfile} from
  '../../framework/lemo-animation/runtime/index.jsx';
import {activeCue} from '../../framework/lemo-animation/runtime/film/schedule.mjs';
import {cameraAt} from './camera.mjs';
import {Shot, lightProfile} from './shot.jsx';
import {captions, fps, frames} from './timeline.mjs';

const portrait = {width: 1080, height: 1920};
const profile = getProductionProfile('shorts');
const background = '#d8c7a5';

function Film({clean = false}) {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const view = cameraAt(frame);
  const caption = activeCue(captions, frame);
  return <AbsoluteFill style={{backgroundColor: background}}>
    <ShowcaseCanvas width={width} height={height} view={view} lightProfile={lightProfile}
      background={background}>
      <Shot frame={frame}/>
    </ShowcaseCanvas>
    {!clean && <SafeArea profile={profile}>
      {caption && <Caption profile={profile}>{caption.content}</Caption>}
    </SafeArea>}
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="CaKoiRaBe" component={Film} {...portrait} durationInFrames={frames} fps={fps}/>
    <Composition id="CaKoiRaBeClean" component={Film} width={540} height={960} durationInFrames={frames}
      fps={fps} defaultProps={{clean: true}}/>
  </>;
}
registerRoot(Root);
