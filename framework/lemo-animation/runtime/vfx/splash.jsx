import React,{useEffect,useMemo} from 'react';
import {BackSide,BufferGeometry,Color,Float32BufferAttribute,FrontSide} from 'three';
import {crownSurface,splashState} from './splash.mjs';

export function SplashCrown({origin=[0,0,0],age,duration=1.1,height=.22,radius=.16,spread=.34,lobes=9,
  seed=11,segments=72,rows=12,color='#bfe9dd',foam='#f7fffa',opacity=.92}){
  const geometry=useMemo(()=>{
    const state=splashState(age,{duration,height,radius,spread,lobes,seed});
    if(!state)return null;
    const surface=crownSurface(state,{segments,rows,lobes,seed,height});
    const base=new Color(color),crest=new Color(foam),colors=[];
    surface.rim.forEach(v=>{
      const tint=base.clone().lerp(crest,Math.pow(v,1.6));
      colors.push(tint.r,tint.g,tint.b);
    });
    const mesh=new BufferGeometry();
    mesh.setAttribute('position',new Float32BufferAttribute(surface.positions,3));
    mesh.setAttribute('color',new Float32BufferAttribute(colors,3));
    mesh.setIndex(surface.indices);
    mesh.computeVertexNormals();
    mesh.userData.opacity=state.opacity;
    return mesh;
  },[age,duration,height,radius,spread,lobes,seed,segments,rows,color,foam]);
  useEffect(()=>()=>geometry?.dispose(),[geometry]);
  if(!geometry)return null;
  // Back faces first, then front faces: with depthWrite off this keeps the far wall behind the near one.
  return <group position={origin}>
    <mesh geometry={geometry} frustumCulled={false} renderOrder={10}>
      <meshStandardMaterial vertexColors transparent opacity={opacity*geometry.userData.opacity}
        roughness={.32} metalness={.02} depthWrite={false} side={BackSide}/>
    </mesh>
    <mesh geometry={geometry} frustumCulled={false} renderOrder={11}>
      <meshStandardMaterial vertexColors transparent opacity={opacity*geometry.userData.opacity}
        roughness={.32} metalness={.02} depthWrite={false} side={FrontSide}/>
    </mesh>
  </group>;
}
