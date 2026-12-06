import React,{useLayoutEffect,useRef} from 'react';
import {registerRoot,AbsoluteFill,Composition,useCurrentFrame,useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {BackSide,MeshBasicMaterial} from 'three';
import {CanopyLeaf,Environment,environmentLight,RuntimeCharacter,ShowcaseCanvas,
  getProductionProfile,resolveActors,resolveCamera} from '../../../../runtime/index.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';

// The same overrides as the other labs: facing is kept, transparent meshes are hidden, everything
// that no layer claimed is painted black so an actor mask keeps the occlusion of the set behind it.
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

function Override({kind}){
  const {scene:three}=useThree();
  useLayoutEffect(()=>{
    three.traverse(object=>{
      if(object.isMesh&&!object.userData.layered)applyOverride(object,kind);
    });
  });
  return null;
}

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

// The film's own leaf, reproduced so the mask keeps the same occlusion as the film.
const leafColors=['#2d6b46','#c5ba68'];
function Leaf({interactions:q}){
  const y=1.401+(q.focus[1]-1.53);
  return <CanopyLeaf position={[1.51,y,-.015]} scale={[1.09,1,.59]}
    rotation={[-Math.PI/2+q.leafKick*.13,0,Math.PI/2]} shape="broad" palette={leafColors}/>;
}

function LabScene({mode}){
  const frame=useCurrentFrame(),{width,height,fps:rate}=useVideoConfig();
  const profile=getProductionProfile('shorts');
  const interactions=scene.interactions?.({frame,fps:rate})??{};
  const actors=resolveActors(scene.actors??[],{frame,fps:rate,interactions});
  const view=resolveCamera(scene.shots,{frame,fps:rate,actors,interactions,profile,width,height},profile);
  const claimed=mode==='all'?actors:actors.filter(({key})=>key===mode);
  return <AbsoluteFill style={{backgroundColor:'#000000'}}>
    <ShowcaseCanvas width={width} height={height} view={view} background="#000000"
      lightProfile={environmentLight(scene.environment,scene.lighting)}>
      <Environment id={scene.environment} options={scene.options} frame={frame} fps={rate}
        reactivity={interactions.reactivity} shadow={interactions.shadow}/>
      <Layer kind="white">{claimed.map(({key,sample,transform})=>
        <RuntimeCharacter key={key} sample={sample} {...transform}/>)}</Layer>
      <Leaf interactions={interactions}/>
      <Override kind="black"/>
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

function Lab({id,mode}){
  return <Composition id={id} component={LabScene} defaultProps={{mode}} width={1080} height={1920} fps={fps}
    durationInFrames={seconds*fps}/>;
}

registerRoot(()=> <>
  <Lab id="CinemaMaskAll" mode="all"/>
  <Lab id="CinemaMaskFish" mode="fish"/>
  <Lab id="CinemaMaskFly" mode="fly"/>
</>);
