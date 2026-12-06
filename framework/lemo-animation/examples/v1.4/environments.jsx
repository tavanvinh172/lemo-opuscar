import React from 'react';
import {Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {Environment,environmentLight,ShowcaseCanvas,storyCameras} from '../../runtime/index.jsx';

const options={seed:12,density:.92};
const stages=[
  {id:'reef-garden',target:[-.45,-.32,-.3],close:[-.76,-.37,.07],mid:[-.55,-.29,-.18],
    wide:[-2.28,1.88,6.63],track:[1.65,1.10,4.35],macro:[.88,.73,2.17]},
  {id:'canopy-ravine',target:[-.42,.21,-.64],close:[-1.76,.26,-.94],mid:[-.62,-.12,-.22],
    wide:[-2.34,1.8,7.5],track:[1.19,1.36,4.3],macro:[.35,.67,2.52]},
  {id:'terrarium-studio',target:[.1,-.11,-.14],close:[-.19,-.37,-.37],mid:[-.13,-.48,-.21],
    wide:[-2.65,1.76,7.67],track:[1.15,.92,4.62],macro:[-1.71,.55,1.52]},
];
const legacy=[{id:'reef-shallows',background:'#66a6ad'},{id:'tropical-perch',background:'#aab780'},
  {id:'cork-terrarium',background:'#b1c5ad'}];
const newBackgrounds=['#4a9a9d','#77a489','#b7c6ad'];
const stageFrames=192;

function look(stage,frame){
  if(frame<48)return storyCameras.establishing({target:stage.target,offset:stage.wide,fov:43});
  if(frame<96)return storyCameras.medium({target:stage.mid,offset:stage.track,fov:41});
  if(frame<144)return storyCameras.macro({target:stage.close,offset:stage.macro,fov:36});
  return storyCameras.dolly({target:stage.mid,from:[.9,.77,3.3],to:[-.43,1.43,5.33],
    progress:(frame-144)/47,fov:39});
}
function EnvironmentShow({previous=false}){
  const frame=useCurrentFrame(),{width,height,fps}=useVideoConfig(),index=Math.floor(frame/stageFrames);
  const stage=stages[index],id=previous?legacy[index].id:stage.id;
  return <ShowcaseCanvas width={width} height={height} view={look(stage,frame%stageFrames)}
    background={previous?legacy[index].background:newBackgrounds[index]} lightProfile={environmentLight(id)}>
    <Environment id={id} frame={frame%stageFrames} fps={fps} options={previous?undefined:options}/>
  </ShowcaseCanvas>;
}
registerRoot(()=> <>
  <Composition id="HabitatShowcase" component={EnvironmentShow} width={1440} height={900} fps={24} durationInFrames={576}/>
  <Composition id="HabitatBefore" component={EnvironmentShow} defaultProps={{previous:true}}
    width={1440} height={900} fps={24} durationInFrames={576}/>
</>);
