import React,{useEffect,useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {NoToneMapping,PCFShadowMap} from 'three';
import {ArtCamera} from './camera.jsx';
import {Daylight} from './lighting.jsx';
import {createCelPaint} from './materials.jsx';
import {createHullInk} from './outline.jsx';

export function useSurfaceStyle({bands,ink,thickness}){
  const paint=useMemo(()=>createCelPaint({bands,thresholds:[.09,.55],vertexColors:true,shadowStrength:.30}),[bands]);
  const outline=useMemo(()=>createHullInk({color:ink,thickness}),[ink,thickness]);
  useEffect(()=>()=>{paint.dispose();outline.dispose();},[paint,outline]);
  return {paint,outline};
}

export function PaintedSurface({geometry,style,...props}){
  return <group {...props}>
    <mesh geometry={geometry} material={style.paint} dispose={null} castShadow receiveShadow/>
    {style.outline&&<mesh geometry={geometry} material={style.outline} dispose={null}/>}
  </group>;
}

export function ShowcaseCanvas({view,orthographic,width,height,background,children,lightProfile}){
  return <ThreeCanvas width={width} height={height} orthographic={orthographic} dpr={1}
    shadows={{type:PCFShadowMap}} gl={{antialias:true,toneMapping:NoToneMapping}}>
    <color attach="background" args={[background]}/><ArtCamera view={view}/><Daylight profile={lightProfile}/>{children}
  </ThreeCanvas>;
}

export function CharacterFilm({Actor,Stage,poseAt,viewAt,background}){
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const pose=poseAt(frame);
  return <AbsoluteFill><ShowcaseCanvas width={width} height={height} view={viewAt(frame,pose)} background={background}>
    <Stage/><Actor pose={pose}/>
  </ShowcaseCanvas></AbsoluteFill>;
}

export function CharacterSheet({Actor,Stage,pose,panels,title,subtitle,background}){
  return <AbsoluteFill style={{background,color:'#273b38',fontFamily:'Arial'}}>
    <div style={{padding:'25px 36px',fontWeight:800,fontSize:40}}>{title} <span style={{fontWeight:400,fontSize:25}}>{subtitle}</span></div>
    <div style={{display:'flex',flexWrap:'wrap'}}>
      {panels.map(({view,label,width,height,stage=false})=><div key={label} style={{position:'relative',overflow:'hidden',width,height}}>
        <ShowcaseCanvas width={width} height={height} view={view} background={background} orthographic>
          {stage&&<Stage/>}<Actor pose={pose}/>
        </ShowcaseCanvas>
        <div style={{position:'absolute',bottom:12,left:32,fontWeight:700,fontSize:19,
          background:'rgba(248,247,232,.9)',borderRadius:7,padding:'5px 9px'}}>{label}</div>
      </div>)}
    </div>
  </AbsoluteFill>;
}
