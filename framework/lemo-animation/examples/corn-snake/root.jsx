import React,{useLayoutEffect,useMemo,useEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,NoToneMapping,PCFShadowMap} from 'three';
import {ArtCamera} from '../../runtime/art/camera.jsx';
import {StagePaint,createCelPaint} from '../../runtime/art/materials.jsx';
import {Daylight} from '../../runtime/art/lighting.jsx';
import {createHullInk} from '../../runtime/art/outline.jsx';
import {storyCameras} from '../../runtime/cameras.mjs';
import {createBody,deformBody,ease,frameAt,mouthPartSpecs,storyState} from './model.mjs';

function Snake({state}){
  const geometry=useMemo(createBody,[]);
  const paint=useMemo(()=>createCelPaint({bands:['#a98a77','#e4c9b0','#fff2dd'],
    thresholds:[.12,.56],shadowStrength:.42,vertexColors:true}),[]);
  const ink=useMemo(()=>createHullInk({color:'#543833',thickness:.0027}),[]);
  const head=frameAt(.047,state);
  const tongue=state.flick;
  useLayoutEffect(()=>{deformBody(geometry,state);},[geometry,state]);
  useEffect(()=>()=>{geometry.dispose();paint.dispose();ink.dispose();},[geometry,paint,ink]);
  return <>
    <mesh geometry={geometry} material={paint} frustumCulled={false} castShadow receiveShadow dispose={null}/>
    <mesh geometry={geometry} material={ink} frustumCulled={false} dispose={null}/>
    <group position={head.center} quaternion={head.rotation}>
      {mouthPartSpecs.map((part,i)=><mesh key={i} position={part.at} scale={part.size}>
        <sphereGeometry args={[1,16,10]}/><meshBasicMaterial color={part.color}/>
      </mesh>)}
      {tongue>.08&&<group position={[.120,-.020,0]} scale={[tongue,1,tongue]}>
        <mesh position={[.056,0,0]}><boxGeometry args={[.121,.006,.012]}/><meshBasicMaterial color="#773b52"/></mesh>
        {[-1,1].map(side=><mesh key={side} position={[.126,0,side*.012]} rotation={[0,-side*.48,0]}>
          <boxGeometry args={[.040,.004,.0043]}/><meshBasicMaterial color="#773b52"/>
        </mesh>)}
      </group>}
    </group>
  </>;
}

function floatGeometry(positions,colors,triangles){
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function shelterShape(){
  const rings=46,sides=52;
  const p=[],c=[],indices=[];
  const stride=sides+1;
  const layer=(rings+1)*stride;
  for(const skin of [0,1]){
    for(let i=0;i<=rings;i++){
      for(let j=0;j<=sides;j++){
        const u=i/rings,v=j/sides,angle=v*Math.PI;
        const grain=Math.sin(angle*24+u*2)+.54*Math.sin(angle*51-u*3);
        const ridge=skin===0 ? .060+.019*grain+.015*Math.sin(u*7+angle*2.5) : 0;
        const lip=(.028*Math.sin(angle*7)+.015*Math.cos(angle*25))*((1-u)**3);
        p.push(.84+1.35*u+lip,(.33+ridge)*Math.sin(angle),-.13+(.43+ridge)*Math.cos(angle));
        const tint=new Color(skin===0?'#91634e':'#574435').lerp(new Color(skin===0?'#c58b63':'#8b6650'),
          .44+.20*Math.sin(angle*12+u)+.16*Math.cos(angle*29+u*1.5));
        c.push(tint.r,tint.g,tint.b);
        if(i<rings&&j<sides){
          const a=skin*layer+i*stride+j;
          indices.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);
        }
      }
    }
  }
  for(let j=0;j<sides;j++)indices.push(j,j+1,j+layer,j+1,j+layer+1,j+layer);
  return floatGeometry(p,c,indices);
}

function Soil(){
  const chips=useMemo(()=>{
    let seed=78;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const p=[],c=[],index=[];
    const colors=['#b88b60','#dfbe8d','#bc976a','#ad8d68','#d2ac7d','#bda576'];
    for(let i=0;i<740;i++){
      const x=rand()*6.65-3.8,z=rand()*2.85-1.43;
      const radius=.009+.046*rand()**2;
      if(rand()>.50+.39*Math.cos(x*4+z*9))continue;
      const tint=new Color(colors[Math.floor(rand()*colors.length)]);
      const j=p.length/3;
      const phase=rand()*Math.PI;
      p.push(x,.007,z);
      c.push(tint.r,tint.g,tint.b);
      for(let k=0;k<5;k++){
        const a=phase+k*Math.PI*2/5;
        p.push(x+Math.cos(a)*radius,.001,z+Math.sin(a)*radius*.71);
        c.push(tint.r,tint.g,tint.b);
        index.push(j,j+1+(k+1)%5,j+1+k);
      }
    }
    return floatGeometry(p,c,index);
  },[]);
  return <>
    <mesh position={[-.52,-.15,0]} receiveShadow><boxGeometry args={[7.0,.30,3.0]}/><StagePaint color="#c7a477"/></mesh>
    <mesh geometry={chips} receiveShadow><StagePaint vertexColors side={DoubleSide}/></mesh>
  </>;
}

function Tray(){
  const shelter=useMemo(shelterShape,[]);
  return <>
    <mesh position={[0,1.15,-2.3]}><planeGeometry args={[18,8]}/><meshBasicMaterial color="#aec2b3"/></mesh>
    <mesh position={[-.58,-.34,0]}><boxGeometry args={[7.23,.13,3.13]}/><StagePaint color="#56746a"/></mesh>
    <mesh position={[-.58,-.72,0]}><boxGeometry args={[7.4,.63,3.24]}/><StagePaint color="#98745b"/></mesh>
    <Soil/>
    <mesh geometry={shelter} receiveShadow castShadow><StagePaint side={DoubleSide} vertexColors/></mesh>
    <mesh position={[2.20,.15,-.13]}><boxGeometry args={[.05,.32,.85]}/><StagePaint color="#554136"/></mesh>
    {[[.32,.025,-.89],[.62,.025,-.78],[1.86,.025,.61],[-1.91,.025,.92]].map(([x,y,z],i)=>
      <mesh key={i} position={[x,y,z]} scale={[.15+i*.015,.045,.085]} rotation={[0,i*.83,0]} castShadow>
        <dodecahedronGeometry args={[1,0]}/><StagePaint color={i%2?'#ac8b6b':'#a49176'}/>
      </mesh>)}
  </>;
}

function Canvas({view,children,orthographic=false,width,height,background='#b7c8b9'}){
  return <ThreeCanvas width={width} height={height} orthographic={orthographic} dpr={1}
    shadows={{type:PCFShadowMap}} gl={{antialias:true,toneMapping:NoToneMapping}}>
    <color attach="background" args={[background]}/><ArtCamera view={view}/><Daylight/>{children}
  </ThreeCanvas>;
}

function sceneCamera(frame,state){
  const t=frame/24;
  const point=frameAt(0,state).center;
  if(frame<72)return storyCameras.dolly({target:[-1.02,.15,.02],from:[-2.38,4.08,6.42],to:[-2.22,4.02,6.19],
    progress:t/3.0,fov:42});
  if(frame<144)return storyCameras.macro({target:[.62,.19,-.05],offset:[.24,.37,1.50],fov:47});
  const follow=ease((t-6)/2.5);
  return storyCameras.tracking({target:[.41+.46*follow,.15,point.z],offset:[-.97,.67,2.75],fov:39});
}

function Film(){
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const state=storyState(frame);
  return <AbsoluteFill data-pilot-frame={frame}>
    <Canvas view={sceneCamera(frame,state)} width={width} height={height}>
      <Tray/><Snake state={state}/>
    </Canvas>
  </AbsoluteFill>;
}

const targets={top:[-.91,0,.02], belly:[-.91,0,.02]};
function Panel({kind,label,width,height}){
  const state=storyState(112);
  const head=frameAt(0,state).center;
  const view=kind==='head'?{position:[head.x+.60,.45,head.z+.76],target:[head.x-.04,.16,head.z],vertical:.53}
    :{position:[-.91,kind==='top'?4:-4,.02],target:targets[kind],up:[0,0,-1],vertical:2.16};
  return <div style={{position:'relative',height,width,overflow:'hidden'}}>
    <Canvas view={view} width={width} height={height} orthographic background="#f1e5cf"><Snake state={state}/></Canvas>
    <div style={{position:'absolute',bottom:24,left:30,font:'bold 24px Arial',color:'#513b37'}}>{label}</div>
  </div>;
}

function Sheet(){
  return <AbsoluteFill style={{background:'#f1e5cf',color:'#493835',fontFamily:'Arial'}}>
    <div style={{height:85,padding:'20px 30px',fontSize:35,fontWeight:800}}>MƠ <span style={{fontSize:24,fontWeight:400}}>· Rắn ngô / Pantherophis guttatus</span></div>
    <div style={{display:'flex'}}><Panel kind="top" label="Dáng lưng và đốm" width={660} height={420}/>
      <Panel kind="head" label="Đầu thuôn · đồng tử tròn" width={660} height={420}/></div>
    <Panel kind="belly" label="Bụng bẹt · họa tiết caro" width={1320} height={420}/>
  </AbsoluteFill>;
}

function Root(){
  return <>
    <Composition id="CornSnakePilot" component={Film} width={1080} height={1920} fps={24} durationInFrames={216}/>
    <Composition id="CornSnakeSheet" component={Sheet} width={1320} height={925} fps={24} durationInFrames={1}/>
  </>;
}
registerRoot(Root);
