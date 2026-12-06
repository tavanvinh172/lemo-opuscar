import React from 'react';
import {Color} from 'three';

export function BackdropGradient({position=[0,3,-22],size=[64,22],
  bottom='#4f7066',horizon='#8db39f',top='#bccdaa',range=[-1.6,2.6]}){
  return <mesh position={position} renderOrder={-1000} frustumCulled={false}>
    <planeGeometry args={size}/>
    <shaderMaterial depthWrite={false}
      uniforms={{bottom:{value:new Color(bottom)},horizon:{value:new Color(horizon)},
        top:{value:new Color(top)},range:{value:range}}}
      vertexShader="varying float worldY; void main(){vec4 world=modelMatrix*vec4(position,1.0);worldY=world.y;gl_Position=projectionMatrix*viewMatrix*world;}"
      fragmentShader="varying float worldY; uniform vec3 bottom; uniform vec3 horizon; uniform vec3 top; uniform vec2 range; void main(){vec3 color=mix(bottom,horizon,smoothstep(range.x,0.0,worldY));color=mix(color,top,smoothstep(0.0,range.y,worldY));gl_FragColor=vec4(color,1.0);
        #include <colorspace_fragment>
      }"/>
  </mesh>;
}
