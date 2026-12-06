import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {Branch,RuntimeCharacter,ShowcaseCanvas,createBranch,getLightingPreset,sampleCharacter}
  from '../../runtime/index.jsx';

const light=getLightingPreset('macro-educational');
const background='#dfe6d2';
const perchAxis=[1,0,0];
const hoverPoint=[0,.32,0];

const sample=frame=>{
  if(frame<48) return sampleCharacter('boi',{behavior:'perch',frame,fps:24,params:{position:[0,0,0],perchAxis}});
  if(frame<96) return sampleCharacter('boi',{behavior:'bob',frame,fps:24,params:{position:[0,0,0],perchAxis}});
  if(frame<144) return sampleCharacter('boi',{behavior:'hover',frame:frame-96,fps:24,params:{position:hoverPoint}});
  return sampleCharacter('boi',{behavior:'dive',frame:frame-144,fps:24,progress:(frame-144)/47,
    params:{from:hoverPoint,to:[.9,-2.6,0],startPitch:.5}});
};

// The bird's own behaviour puts the perch under its hips; the example only draws a branch there.
const perchPoint=(()=>{
  const {pose}=sampleCharacter('boi',{behavior:'perch',frame:0,fps:24,params:{position:[0,0,0],perchAxis}});
  return pose.feet.left.map((value,index)=>(value+pose.feet.right[index])/2);
})();
const branch=createBranch({points:[[-2.2,perchPoint[1]-.085,0],[0,perchPoint[1]-.085,0],[2.2,perchPoint[1]-.085,0]],
  radius:.085,up:[0,1,0]});

function KingfisherExample(){
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const bird=sample(frame);
  const body=bird.landmarks.body;
  // Hover and dive cut away from the perch, so the camera follows the body landmark instead of the branch.
  const view=frame<96?{target:[.05,-.05,0],position:[.05,-.05,8],fov:30}
    :frame<144?{target:[0,hoverPoint[1],0],position:[0,hoverPoint[1],8],fov:30}
    :{target:body,position:[body[0],body[1],8],fov:30};
  return <AbsoluteFill style={{backgroundColor:background}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={background} lightProfile={light}>
      <Branch surface={branch} color="#b88c62"/>
      <RuntimeCharacter sample={bird}/>
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id="KingfisherExample" component={KingfisherExample}
  width={1080} height={1920} fps={24} durationInFrames={192}/>);
