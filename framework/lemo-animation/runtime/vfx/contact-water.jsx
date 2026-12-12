import React,{useLayoutEffect,useMemo} from 'react';
import {Color,DoubleSide,Vector3} from 'three';
import {ContactFoam} from './waterline.jsx';
import {DropletField} from './water.jsx';

const vertex = `
varying vec2 plane;
void main(){
  plane=position.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

const wakeFragment = `
varying vec2 plane;
uniform float age;
uniform float strength;
uniform vec3 tint;
void main(){
  float distanceToCenter=length(plane*vec2(.88,1.12));
  float radius=.07+age*(.70+.32*strength);
  float window=1.-smoothstep(.03,.32,abs(distanceToCenter-radius));
  float fronts=.5+.5*cos((distanceToCenter-radius)*45.);
  float broken=.55+.45*sin(plane.x*12.+plane.y*6.-age*7.);
  float alpha=window*fronts*broken*(1.-smoothstep(.1,1.9,age))*strength*.52;
  gl_FragColor=vec4(tint,alpha);
  #include <colorspace_fragment>
}`;

function WakeRing({event,age}){
  const uniforms=useMemo(()=>({age:{value:0},strength:{value:0},tint:{value:new Color('#b6dfbc')}}),[]);
  useLayoutEffect(()=>{
    uniforms.age.value=age;
    uniforms.strength.value=event.strength;
  },[uniforms,age,event.strength]);
  return <mesh position={[event.center[0],event.center[1]+.014,event.center[2]]}
    rotation={[-Math.PI/2,0,0]} renderOrder={8}>
    <planeGeometry args={[5,5]}/>
    <shaderMaterial vertexShader={vertex} fragmentShader={wakeFragment} uniforms={uniforms}
      transparent depthWrite={false} side={DoubleSide}/>
  </mesh>;
}

export function ContactWater({events,time}){
  return events.map((event,i)=>{
    const age=time-event.time;
    if(age<0||age>=1.9)return null;
    const entering=event.direction==='down';
    return <React.Fragment key={event.time}>
      <WakeRing event={event} age={age}/>
      <ContactFoam origin={event.center} age={age} radius={entering?.12:.19}/>
      <DropletField origin={event.center} age={age} seed={77+i} count={entering?24:16}
        speed={entering?2.12:1.72} spread={entering?1.21:.79} gravity={5.65}
        size={entering?.031:.025} color="#c4e8cf"/>
    </React.Fragment>;
  });
}

const causticFragment = `
varying vec2 plane;
uniform float time;
uniform vec3 tint;
uniform float strength;
void main(){
  vec2 p=plane*2.1;
  float a=sin(p.x*1.8+sin(p.y*1.15+time*.64)+time*.81);
  float b=cos(p.y*2.45+sin(p.x*.93-time*.59)-time*.66);
  float bend=sin(p.x*2.27+p.y*1.48+time*.3);
  float ray=smoothstep(.79,1.,abs((a+b*.66+bend*.21)/1.63));
  float fade=1.-smoothstep(.48,1.,length(plane*vec2(.24,.33)));
  gl_FragColor=vec4(tint,ray*fade*.24*strength);
  #include <colorspace_fragment>
}`;

// A bounded caustic patch in world space. Place on a clear bottom plane beneath the action.
export function WaterCaustics({position,time,strength=1,size=[8.4,6.1]}){
  const uniforms=useMemo(()=>({time:{value:0},strength:{value:1},tint:{value:new Color('#9fe6c5')}}),[]);
  useLayoutEffect(()=>{uniforms.time.value=time;},[uniforms,time]);
  return <mesh position={position} rotation={[-Math.PI/2,0,0]} renderOrder={3}>
    <planeGeometry args={size}/>
    <shaderMaterial vertexShader={vertex} fragmentShader={causticFragment} uniforms={uniforms}
      transparent depthWrite={false}/>
  </mesh>;
}

const coldFill = '#73b7bd';
const warmFill = '#a5bf9d';
const waterKey = new Vector3(-2.1,6.2,4.5).normalize();
export function waterCameraLight(profile, elevation, height=0){
  const ratio=Math.min(1,Math.max(0,(height+.30-elevation)/.60));
  const wet=ratio*ratio*(3-2*ratio);
  return {...profile,key:profile.key.clone().lerp(waterKey,wet).normalize(),
    keyColor:new Color(profile.keyColor).lerp(new Color('#b6e9d8'),wet),
    fill:new Color(warmFill).lerp(new Color(coldFill),wet),
    keyIntensity:profile.keyIntensity*(1-.39*wet),ambient:profile.ambient+.15*wet,
    rimIntensity:profile.rimIntensity+.16*wet};
}
