import React from 'react';
import {Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {Branch,RuntimeCharacter,ShowcaseCanvas,createBranch,getLightingPreset,sampleCharacter} from '../../framework/lemo-animation/runtime/index.jsx';
import {BackdropGradient} from '../../framework/lemo-animation/runtime/art/backdrop.jsx';

const studio=getLightingPreset('macro-educational');
const branch=createBranch({points:[[.12,-.64,-1.05],[.09,-.60,-.40],[.115,-.60,.18],[.12,-.58,.84]],radius:.100});
const styles=['A','B','C',null];
const cameras={
  perch:{position:[3.1,1.38,5.6],target:[.15,.14,0],vertical:1.57},
  side:{position:[0,1.12,5.8],target:[.18,.13,0],vertical:1.62},
  wing:{position:[-.24,5.3,2.2],target:[-.04,.10,0],vertical:3.43},
  grip:{position:[2.7,-.12,4.8],target:[.10,-.479,.02],vertical:.47},
};
function Bench({angle}){
  const frame=useCurrentFrame(),{width,height}=useVideoConfig();
  const sample=sampleCharacter(styles[frame]?'boi-art':'boi',{behavior:angle==='wing'?'hover':'perch',frame:0,params:{
    art:styles[frame],position:[0,styles[frame]&&angle!=='wing'?-.078:0,0],perch:[.115,-.501,0],amplitude:0,pitch:angle==='wing'?.06:.28,gaze:-.22,
  }});
  // Reset the scene between independent looks so the previous actor leaves no render state.
  return <ShowcaseCanvas key={frame} width={width} height={height} view={cameras[angle]} orthographic
    lightProfile={studio} background="#acb5a6">
    <BackdropGradient position={[0,2,-12]} size={[35,17]} bottom="#858c76" horizon="#aab7a6" top="#d4d8bf" range={[-2,4]}/>
    <RuntimeCharacter sample={sample}/>
    {angle!=='wing'&&<Branch surface={branch} color="#c39a68" detail={56}/>}
  </ShowcaseCanvas>;
}
registerRoot(()=> <>{Object.keys(cameras).map(angle=><Composition key={angle} id={'BoiStudio-'+angle} defaultProps={{angle}}
  component={Bench} width={1440} height={960} fps={24} durationInFrames={4}/>)}</>);
