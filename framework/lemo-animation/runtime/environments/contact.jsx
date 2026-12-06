import React from 'react';
import {Color,DoubleSide,PlaneGeometry} from 'three';
import {useGeometry} from './assets/geometry.jsx';

export function ContactShadow({position=[0,0,0],radius=.4,opacity=.3,color='#173b37',
  inner=.18,rotation=[-Math.PI/2,0,0],heightAt,segments=20,lift=.007}){
  const geometry=useGeometry(()=>{
    if(heightAt){
      const g=new PlaneGeometry(2,2,segments,segments).rotateX(-Math.PI/2);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=position[0]+p.getX(i)*radius,z=position[2]+p.getZ(i)*radius;
        p.setXYZ(i,x,heightAt(x,z)+lift,z);
      }
      p.needsUpdate=true;
      return g;
    }
    return new PlaneGeometry(2,2,segments,segments).scale(radius,radius,1);
  },[position[0],position[2],radius,heightAt,segments,lift]);
  return <mesh geometry={geometry} position={heightAt?[0,0,0]:position}
    rotation={heightAt?[0,0,0]:rotation} renderOrder={2} frustumCulled={false}>
    <shaderMaterial transparent depthWrite={false} side={DoubleSide}
      uniforms={{opacity:{value:opacity},inner:{value:inner},tint:{value:new Color(color)}}}
      vertexShader="varying vec2 coords; void main(){coords=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
      fragmentShader="varying vec2 coords; uniform float opacity; uniform float inner; uniform vec3 tint; void main(){float a=(1.0-smoothstep(inner,1.0,length(coords)))*opacity;gl_FragColor=vec4(tint,a);}"/>
  </mesh>;
}
