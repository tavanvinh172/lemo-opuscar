import React,{useLayoutEffect,useRef} from 'react';
import {registerRoot,AbsoluteFill,Composition,useCurrentFrame,useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {BackSide,MeshBasicMaterial,ShaderMaterial} from 'three';
import {FilmComposition,CanopyLeaf,Environment,environmentLight,RuntimeCharacter,ShowcaseCanvas,
  getProductionProfile,resolveActors,resolveCamera} from '../../../../runtime/index.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';
import haze from './bands.json';

const far=24;

const depthShaders={
  vertexShader:`varying float depth;
    void main(){
      vec4 local=vec4(position,1.0);
      #ifdef USE_INSTANCING
        local=instanceMatrix*local;
      #endif
      vec4 mv=modelViewMatrix*local;
      depth=-mv.z;gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader:`varying float depth; uniform float uFar;
    void main(){gl_FragColor=vec4(vec3(.98*clamp(depth/uFar,0.0,1.0)),1.0);}`,
  uniforms:{uFar:{value:far}},fog:false,
};

// Overrides keep the facing of the material they replace, so a probe shows exactly what the film shows.
const overrides=new Map();
function overrideMaterial(kind,side){
  const key=`${kind}:${side}`;
  if(!overrides.has(key)){
    overrides.set(key,kind==='depth'?new ShaderMaterial({...depthShaders,side}):
      new MeshBasicMaterial({color:kind==='white'?'#ffffff':'#000000',fog:false,toneMapped:false,side}));
  }
  return overrides.get(key);
}

// `transparent` paints every transparent mesh white over black opaque geometry; the other kinds hide them.
function applyOverride(object,kind){
  const side=object.material?.side;
  if(side===BackSide){object.visible=false;return;}
  if(object.material?.transparent){
    if(kind==='transparent')object.material=overrideMaterial('white',side);else object.visible=false;
    return;
  }
  object.material=overrideMaterial(kind==='transparent'?'black':kind,side);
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

// A layer claims its own subtree, so an actor mask can sit over black environment geometry and keep occlusion.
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
  const depthMode=mode==='depth'||mode==='all';
  const background=depthMode?'#ffffff':'#000000';
  const actorNodes=actors.map(({key,sample,transform})=>
    <RuntimeCharacter key={key} sample={sample} {...transform}/>);
  const leaf=<Leaf interactions={interactions}/>;
  return <AbsoluteFill style={{backgroundColor:background}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={background}
      lightProfile={environmentLight(scene.environment,scene.lighting)}>
      <Environment id={scene.environment} options={scene.options} frame={frame} fps={rate}
        reactivity={interactions.reactivity} shadow={interactions.shadow}/>
      {mode==='actors'&&<Layer kind="white">{actorNodes}</Layer>}
      {mode==='props'&&<Layer kind="white">{leaf}</Layer>}
      {(mode==='all'||mode==='transparent')&&actorNodes}
      {(mode==='all'||mode==='transparent')&&leaf}
      <Override kind={depthMode?'depth':mode==='transparent'?'transparent':'black'}/>
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

function Lab({id,mode}){
  return <Composition id={id} component={LabScene} defaultProps={{mode}} width={1080} height={1920} fps={fps}
    durationInFrames={seconds*fps}/>;
}

const production=(options,Props)=>({
  profile:'shorts',frames:seconds*fps,narration:false,
  scenes:[{...scene,options,Props,Graphics:null}],titles:[],captions:[],audio:[],
});

registerRoot(()=> <>
  <FilmComposition id="CaCungHazeAfter" production={production({...scene.options,haze},Leaf)} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungHazeBefore" production={production(scene.options,Leaf)} defaultProps={{clean:true}}/>
  <Lab id="CaCungHazeDepth" mode="depth"/>
  <Lab id="CaCungHazeAll" mode="all"/>
  <Lab id="CaCungHazeActors" mode="actors"/>
  <Lab id="CaCungHazeProps" mode="props"/>
  <Lab id="CaCungHazeTransparent" mode="transparent"/>
</>);

export {far};
