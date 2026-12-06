import React,{useRef,useLayoutEffect} from 'react';
import {DoubleSide,PlaneGeometry} from 'three';
import {useGeometry} from './geometry.jsx';

export function ProjectedShadow({position:[x,z],opacity,heightAt}){
  const geom=useGeometry(()=>{
    const g=new PlaneGeometry(3.4,1.5,28,20).rotateX(-Math.PI/2);
    return g;
  },[]);
  const mesh=useRef();
  useLayoutEffect(()=>{
    const p=geom.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,heightAt(x+p.getX(i),z+p.getZ(i))+.009);
    p.needsUpdate=true;
  },[geom,x,z,heightAt]);
  return <mesh ref={mesh} position={[x,0,z]} geometry={geom} frustumCulled={false}>
    <shaderMaterial transparent depthWrite={false} side={DoubleSide}
      uniforms={{opacity:{value:opacity}}}
      vertexShader="varying vec2 coords; void main(){coords=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
      fragmentShader="varying vec2 coords; uniform float opacity; void main(){float a=(1.0-smoothstep(.09,1.0,length(coords)))*opacity;gl_FragColor=vec4(.10,.18,.25,a);}"/>
  </mesh>;
}

export function WaterShimmer({position=[0,1,0],scale=[2,1,1],time=0,opacity=.12}){
  return <group position={position} scale={scale}>
    {Array.from({length:7},(_,i)=><mesh key={i} position={[Math.sin(i*2.38+time*.32),
      Math.cos(i*1.63+time*.45)*.25,0]} scale={[.23+i*.051,.011,1]} rotation={[0,0,.09]}>
      <planeGeometry/><meshBasicMaterial color="#dbfff1" transparent opacity={opacity} depthWrite={false}
        side={DoubleSide}/>
    </mesh>)}
  </group>;
}
