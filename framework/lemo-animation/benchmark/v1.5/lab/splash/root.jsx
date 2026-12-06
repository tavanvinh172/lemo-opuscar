import React,{useMemo} from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {BufferGeometry,Float32BufferAttribute} from 'three';
import {ShowcaseCanvas,DropletField,SplashCrown,splashState,crownSurface} from '../../../../runtime/index.jsx';

// Standalone lab: a neutral water plane, a fixed camera and one impact at age 0.
// before = DropletField only (what the framework could do before PoC 07);
// after  = the same droplets plus the SplashCrown sheet.
const water='#b0e5db',background='#dfe6d2',fps=24;
const view={target:[0,.07,0],position:[0,.44,2.3],fov:34};
const crown={duration:1.1,height:.22,radius:.16,spread:.34,lobes:9,seed:11,segments:72,rows:12};
const drops={count:22,seed:29,speed:1.6,spread:.9,gravity:6.4,size:.02,lifetime:1.1};

function Water({mask}){
  return <mesh rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[8,8]}/>
    {mask?<meshBasicMaterial color="#000000"/>:<meshStandardMaterial color={water} roughness={.55}/>}
  </mesh>;
}

// Mask twin of SplashCrown: same geometry function, white on black for silhouette measurement.
function CrownMask({age}){
  const geometry=useMemo(()=>{
    const state=splashState(age,crown);
    if(!state)return null;
    const surface=crownSurface(state,crown);
    const mesh=new BufferGeometry();
    mesh.setAttribute('position',new Float32BufferAttribute(surface.positions,3));
    mesh.setIndex(surface.indices);
    return mesh;
  },[age]);
  if(!geometry)return null;
  return <mesh geometry={geometry} frustumCulled={false}><meshBasicMaterial color="#ffffff" fog={false}/></mesh>;
}

function Lab({variant,mask}){
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const age=frame/fps;
  return <AbsoluteFill style={{backgroundColor:mask?'#000000':background}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={mask?'#000000':background}>
      <Water mask={mask}/>
      {variant==='after'&&(mask?<CrownMask age={age}/>:<SplashCrown origin={[0,0,0]} age={age} {...crown}/>)}
      <DropletField origin={[0,0,0]} age={age} {...drops} color={mask?'#ffffff':'#e2f4d9'}/>
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

const entry=(id,variant,mask)=><Composition key={id} id={id} component={()=> <Lab variant={variant} mask={mask}/>}
  width={1080} height={1920} fps={fps} durationInFrames={30}/>;

registerRoot(()=> <>
  {entry('SplashBefore','before',false)}
  {entry('SplashAfter','after',false)}
  {entry('SplashBeforeMask','before',true)}
  {entry('SplashAfterMask','after',true)}
</>);
