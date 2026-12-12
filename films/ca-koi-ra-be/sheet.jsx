import React from 'react';
import {AbsoluteFill,Composition,registerRoot} from 'remotion';
import {ShowcaseCanvas} from '../../framework/lemo-animation/runtime/index.jsx';
import {sampleCharacter} from '../../framework/lemo-animation/runtime/characters/catalog.mjs';
import Koi from '../../framework/lemo-animation/runtime/characters/koi/actor.jsx';

const patterns=[
  ['Kohaku','kohaku'],
  ['Showa','showa'],
  ['Ogon','ogon'],
];
const frame=31;
const pose=sampleCharacter('koi',{behavior:'swim',frame,fps:24}).pose;

function Panel({pattern}){
  return <div style={{position:'relative',width:480,height:900,overflow:'hidden'}}>
    <ShowcaseCanvas width={480} height={900} background="#657d78"
      view={{target:[-.26,.03,0],position:[-.26,.12,7.8],fov:36}}>
      <group rotation={[0,0,0]} position={[0,0,0]}>
        <Koi pose={pose} pattern={pattern}/>
      </group>
    </ShowcaseCanvas>
  </div>;
}

function Sheet(){
  return <AbsoluteFill style={{background:'#4d625e',display:'flex',flexDirection:'row'}}>
    {patterns.map(([label,pattern])=><div key={pattern} style={{position:'relative',width:480,height:900,borderRight:'1px solid #7d8f88'}}>
      <Panel pattern={pattern}/>
      <div style={{position:'absolute',left:24,bottom:28,fontFamily:'Georgia, serif',fontSize:30,color:'#f1e8d5'}}>{label}</div>
    </div>)}
  </AbsoluteFill>;
}

function Root(){
  return <Composition id="KoiSheet" component={Sheet} width={1440} height={900} fps={24} durationInFrames={1}/>;
}
registerRoot(Root);
