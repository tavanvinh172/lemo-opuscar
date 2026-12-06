import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {BackSide,MeshBasicMaterial} from 'three';
import {RuntimeCharacter,ShowcaseCanvas,sampleCharacter} from '../../../../runtime/index.jsx';

const background='#dfe6d2';
const views={
  side:{target:[.05,-.05,0],position:[.05,-.05,8],fov:30},
  threeQuarter:{target:[.05,-.05,0],position:[4.6,1.5,6.4],fov:30},
  front:{target:[0,-.05,0],position:[7.6,.6,0],fov:30},
  top:{target:[.05,0,0],position:[.05,8,.01],fov:30},
};
const perchAxis=[1,0,0];
// The bird's own behaviour puts the perch under its hips; the lab only draws the branch there.
const perchPoint=(()=>{
  const {pose}=sampleCharacter('boi',{behavior:'perch',frame:0,fps:24,params:{position:[0,0,0],perchAxis}});
  return pose.feet.left.map((value,index)=>(value+pose.feet.right[index])/2);
})();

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
function Layer({kind,children}){
  const group=useRef();
  useLayoutEffect(()=>{
    group.current.traverse(object=>{
      if(!object.isMesh)return;
      applyOverride(object,kind);
    });
  });
  return <group ref={group}>{children}</group>;
}

function Branch(){
  return <mesh position={[0,perchPoint[1]-.085,0]} rotation={[0,0,Math.PI/2]}>
    <cylinderGeometry args={[.085,.085,3.4,24]}/><meshToonMaterial color="#7b5b3d"/>
  </mesh>;
}

const poses={
  perch:frame=>sampleCharacter('boi',{behavior:'perch',frame,fps:24,params:{position:[0,0,0],perchAxis}}),
  bob:frame=>sampleCharacter('boi',{behavior:'bob',frame,fps:24,params:{position:[0,0,0],perchAxis}}),
  dive:frame=>sampleCharacter('boi',{behavior:'dive',frame,fps:24,progress:.42,params:{from:[0,0,0],to:[1.1,-3.2,0]}}),
  hover:frame=>sampleCharacter('boi',{behavior:'hover',frame,fps:24,params:{position:[0,0,0]}}),
};

function Still({pose,view,mask,branch=true}){
  const {width,height}=useVideoConfig();
  const bird=<RuntimeCharacter sample={pose}/>;
  return <AbsoluteFill style={{backgroundColor:mask?'#000000':background}}>
    <ShowcaseCanvas width={width} height={height} view={views[view]} background={mask?'#000000':background}>
      {mask?<Layer kind="white">{bird}</Layer>:<>{branch&&<Branch/>}{bird}</>}
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

function Sheet(){
  const frame=useCurrentFrame();
  const panels=[['perch','side',true],['bob','side',true],['dive','side',false],['hover','threeQuarter',false]];
  return <AbsoluteFill style={{backgroundColor:background}}>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',width:'100%',height:'100%'}}>
      {panels.map(([name,view,branch])=><div key={name} style={{position:'relative',overflow:'hidden'}}>
        <ShowcaseCanvas width={540} height={960} view={views[view]} background={background}>
          {branch&&<Branch/>}<RuntimeCharacter sample={poses[name](frame)}/>
        </ShowcaseCanvas>
        <div style={{position:'absolute',bottom:14,left:18,fontWeight:700,fontSize:26,fontFamily:'Arial',
          color:'#273b38',background:'rgba(248,247,232,.9)',borderRadius:8,padding:'6px 10px'}}>{name} · {view}</div>
      </div>)}
    </div>
  </AbsoluteFill>;
}

function Clip(){
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const progress=Math.min(1,Math.max(0,(frame-72)/47));
  const perched=frame<48?poses.perch(frame):poses.bob(frame);
  const sample=frame<72?perched
    :sampleCharacter('boi',{behavior:'dive',frame:frame-72,fps:24,progress,params:{from:[0,0,0],to:[.9,-2.4,0]}});
  const follow=[.05+.9*progress,-.05-2.4*progress*progress,0];
  const view=frame<72?views.side:{target:follow,position:[follow[0],follow[1],8]};
  return <AbsoluteFill style={{backgroundColor:background}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={background}>
      {frame<72&&<Branch/>}<RuntimeCharacter sample={sample}/>
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

const still=(id,props)=><Composition key={id} id={id} component={()=> <Still {...props}/>}
  width={1080} height={1920} fps={24} durationInFrames={1}/>;

registerRoot(()=> <>
  {still('RigPerchSide',{pose:poses.perch(0),view:'side'})}
  {still('RigPerchThreeQuarter',{pose:poses.perch(0),view:'threeQuarter'})}
  {still('RigPerchFront',{pose:poses.perch(0),view:'front'})}
  {still('RigPerchTop',{pose:poses.perch(0),view:'top'})}
  {still('RigMaskSide',{pose:poses.perch(0),view:'side',mask:true})}
  {still('RigMaskThreeQuarter',{pose:poses.perch(0),view:'threeQuarter',mask:true})}
  {still('RigDiveSide',{pose:poses.dive(0),view:'side',branch:false})}
  {still('RigDiveThreeQuarter',{pose:poses.dive(0),view:'threeQuarter',branch:false})}
  {still('RigHoverSide',{pose:poses.hover(3),view:'side',branch:false})}
  {still('RigHoverThreeQuarter',{pose:poses.hover(3),view:'threeQuarter',branch:false})}
  {still('RigHoverTop',{pose:poses.hover(3),view:'top',branch:false})}
  <Composition id="RigSheet" component={Sheet} width={1080} height={1920} fps={24} durationInFrames={1}/>
  <Composition id="RigClip" component={Clip} width={1080} height={1920} fps={24} durationInFrames={120}/>
</>);
