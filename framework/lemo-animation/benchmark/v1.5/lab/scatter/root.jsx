import React,{useLayoutEffect,useRef} from 'react';
import {registerRoot,AbsoluteFill,Composition,useCurrentFrame,useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {BackSide,MeshBasicMaterial} from 'three';
import {Character,Environment,environmentLight,configureEnvironment,RuntimeCharacter,ShowcaseCanvas,
  getProductionProfile,resolveActors,resolveCamera} from '../../../../runtime/index.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';
import variety from './variety.json';

const overrides=new Map();
function overrideMaterial(kind,side){
  const key=`${kind}:${side}`;
  if(!overrides.has(key)){
    overrides.set(key,new MeshBasicMaterial({color:kind==='white'?'#ffffff':'#000000',fog:false,toneMapped:false,side}));
  }
  return overrides.get(key);
}

function applyOverride(object,kind){
  const side=object.material?.side;
  if(side===BackSide){object.visible=false;return;}
  if(object.material?.transparent){object.visible=false;return;}
  object.material=overrideMaterial(kind,side);
}

// The root pass paints everything that no layer claimed.
function Override({kind}){
  const {scene:three}=useThree();
  useLayoutEffect(()=>{
    three.traverse(object=>{
      if(object.isMesh&&!object.userData.layered)applyOverride(object,kind);
    });
  });
  return null;
}

// A layer claims its own subtree, so an actor mask keeps the occlusion of the environment behind it.
function Layer({kind,children}){
  const group=useRef();
  useLayoutEffect(()=>{
    group.current.traverse(object=>{
      if(!object.isMesh)return;
      object.userData.layered=true;
      applyOverride(object,kind);
    });
  });
  return <group ref={group}>{children}</group>;
}

const sets={
  Mangrove:{id:'mangrove-tide',options:scene.options,film:true},
  Reef:{id:'reef-garden',options:{seed:16,density:1},
    view:{position:[-.87,1.7,5.9],target:[-.8,-.23,-.24],fov:43},
    actor:{id:'cam',behavior:'swim',frame:31,position:[-.6,.07,.31]}},
  Forest:{id:'canopy-ravine',options:{seed:16,density:1},
    view:{position:[1.34,1.82,4.41],target:[-.03,-.14,-.25],fov:48},
    actor:{id:'la',behavior:'step-perch',frame:50,position:[0,-.42,0]}},
};

function LabScene({set,variant,mode}){
  const frame=useCurrentFrame(),{width,height,fps:rate}=useVideoConfig();
  const entry=sets[set];
  const options={...entry.options,...(variant==='After'?{variety:variety[set]}:{})};
  const environment=configureEnvironment(entry.id,options);
  const fill=mode==='actors'?'#000000':environment.background;
  const profile=getProductionProfile('shorts');
  const interactions=scene.interactions?.({frame,fps:rate})??{};
  const filmActors=entry.film?resolveActors(scene.actors??[],{frame,fps:rate,interactions}):null;
  const view=entry.film?resolveCamera(scene.shots,{frame,fps:rate,actors:filmActors,interactions,profile,width,height},profile)
    :entry.view;
  const nodes=filmActors?filmActors.map(({key,sample,transform})=>
    <RuntimeCharacter key={key} sample={sample} {...transform}/>)
    :<Character {...entry.actor} fps={rate}/>;
  return <AbsoluteFill style={{backgroundColor:fill}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={fill}
      lightProfile={environmentLight(entry.id,scene.lighting)}>
      <Environment id={entry.id} options={options} frame={frame} fps={rate}
        reactivity={interactions.reactivity} shadow={interactions.shadow}/>
      {mode==='actors'?<Layer kind="white">{nodes}</Layer>:nodes}
      {mode==='actors'&&<Override kind="black"/>}
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

function Lab({id,set,variant,mode}){
  return <Composition id={id} component={LabScene} defaultProps={{set,variant,mode}}
    width={1080} height={1920} fps={fps} durationInFrames={seconds*fps}/>;
}

registerRoot(()=> <>
  {Object.keys(sets).flatMap(set=>['Before','After'].flatMap(variant=>[
    <Lab key={set+variant} id={`Scatter${set}${variant}`} set={set} variant={variant} mode="beauty"/>,
    <Lab key={set+variant+'Actors'} id={`Scatter${set}${variant}Actors`} set={set} variant={variant} mode="actors"/>,
  ]))}
</>);
