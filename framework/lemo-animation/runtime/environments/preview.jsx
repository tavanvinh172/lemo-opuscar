import React from 'react';
import {AbsoluteFill,Composition,registerRoot} from 'remotion';
import {Character} from '../characters/registry.jsx';
import {ShowcaseCanvas} from '../art/showcase.jsx';
import {Environment,getEnvironment,environmentLight} from './registry.jsx';

const views=[
  {id:'cork-terrarium',actor:{id:'mo',behavior:'crawl',frame:20,position:[.65,-.69,0]},position:[-2.4,2.55,5.9],target:[-.5,-.48,0],fov:39},
  {id:'reef-shallows',actor:{id:'cam',behavior:'swim',frame:31,position:[-.6,.07,.31]},position:[-.87,1.7,5.9],target:[-.8,-.23,-.24],fov:43},
  {id:'tropical-perch',actor:{id:'la',behavior:'step-perch',frame:50},position:[1.34,1.82,4.41],target:[-.03,-.14,-.25],fov:48},
  {id:'sunlit-meadow',position:[-1.7,3.03,5.6],target:[.42,-.65,-.8],fov:43},
];
function Sheet(){
  return <AbsoluteFill style={{background:'#d9e1ce',display:'grid',gridTemplateColumns:'1fr 1fr',
    gridTemplateRows:'1fr 1fr',gap:12,padding:12}}>
    {views.map(({id,actor,...view})=>{
      const env=getEnvironment(id);
      return <div key={id} style={{position:'relative',overflow:'hidden'}}>
        <ShowcaseCanvas width={732} height={432} view={view} background={env.background} lightProfile={environmentLight(id)}>
          <Environment id={id} frame={40}/>{actor&&<Character {...actor} fps={24}/>}
        </ShowcaseCanvas>
        <div style={{position:'absolute',bottom:15,left:22,background:'#213c37e6',color:'#f7edda',
          borderRadius:5,padding:'8px 12px',font:'bold 24px Arial'}}>{env.label}</div>
      </div>;
    })}
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="EnvironmentLibrary" component={Sheet} width={1500} height={900} fps={24} durationInFrames={1}/>);
