import React,{useLayoutEffect,useMemo} from 'react';
import {Color,DoubleSide} from 'three';

const vertex=`varying vec3 worldPoint; varying vec2 localUV;
void main(){localUV=uv;vec4 world=modelMatrix*vec4(position,1.);worldPoint=world.xyz;
gl_Position=projectionMatrix*viewMatrix*world;}`;

const fragment=`varying vec3 worldPoint; varying vec2 localUV;
uniform float phase; uniform float waterOpacity; uniform vec3 shallow; uniform vec3 glint; uniform vec3 lower;
void main(){
  vec3 ray=normalize(cameraPosition-worldPoint);
  vec2 p=worldPoint.xz;
  vec3 normal=normalize(vec3(.055*cos(p.x*3.0+p.y*.8+phase),1.0,.074*sin(p.y*3.6-p.x+phase*.91)));
  float edge=pow(1.-abs(dot(ray,normal)),3.0);
  float crest=sin(p.y*5.2+sin(p.x*1.18-phase*.48)+phase*.93);
  float quiet=.40+.60*pow(.5+.5*cos(p.x*.92-p.y*1.81),2.);
  float falloff=1.-smoothstep(8.,19.,distance(worldPoint,cameraPosition));
  float line=smoothstep(.96,.998,crest)*quiet*falloff;
  vec3 water=mix(shallow,glint,.48*edge+.28*line);
  if(ray.y<0.0) water=mix(lower,glint,.28*edge+.16*line);
  #ifdef CINEMATIC_WATER
    float reflected=.5+.5*sin(p.x*.58+sin(p.y*.95+phase*.31)*.82);
    float streaks=pow(max(0.,sin(p.y*8.+sin(p.x*1.8-phase*.67)+phase*1.2)),12.);
    float facing=smoothstep(.02,.43,abs(ray.y));
    vec3 depthTint=mix(shallow,lower,.64+reflected*.23);
    water=mix(water,depthTint,.46*facing);
    water=mix(water,glint,streaks*reflected*falloff*(ray.y>0.0?.38:.22));
    gl_FragColor=vec4(water,waterOpacity*(.37+.46*edge+.38*line+.15*streaks));
  #else
  gl_FragColor=vec4(water,waterOpacity*(.20+.64*edge+.52*line));
  #endif
  #include <colorspace_fragment>
}`;

export function FresnelWaterline({origin=[0,0,0],size=[20,19],time=0,opacity=.48,
  shallow='#438d82',lower='#276d75',glint='#c9edcb',cinematic=false}){
  const uniforms=useMemo(()=>({phase:{value:0},waterOpacity:{value:opacity},
    shallow:{value:new Color(shallow)},lower:{value:new Color(lower)},glint:{value:new Color(glint)}}),
  [shallow,lower,glint,opacity]);
  useLayoutEffect(()=>{uniforms.phase.value=time;},[time,uniforms]);
  const defines=useMemo(()=>cinematic?{CINEMATIC_WATER:1}:{},[cinematic]);
  return <mesh position={origin} rotation={[-Math.PI/2,0,0]} renderOrder={7} frustumCulled={false}>
    <planeGeometry args={size}/><shaderMaterial uniforms={uniforms} vertexShader={vertex} defines={defines}
      fragmentShader={fragment} side={DoubleSide} transparent depthWrite={false}/>
  </mesh>;
}

export function ContactFoam({origin,age,radius=.28,color='#d3eece'}){
  const uniforms=useMemo(()=>({age:{value:0},radius:{value:radius},color:{value:new Color(color)}}),[radius,color]);
  useLayoutEffect(()=>{uniforms.age.value=age;},[age,uniforms]);
  if(age<0||age>1.08)return null;
  return <mesh position={[origin[0],origin[1]+.018,origin[2]]} rotation={[-Math.PI/2,0,0]}
    renderOrder={9}>
    <planeGeometry args={[2.3,2.3]}/>
    <shaderMaterial uniforms={uniforms} vertexShader={vertex} side={DoubleSide} transparent depthWrite={false}
      fragmentShader={`varying vec2 localUV; uniform float age; uniform float radius; uniform vec3 color;
        void main(){
          vec2 p=(localUV-.5)*2.3;float d=length(p);float a=atan(p.y,p.x);
          float ripple=radius+age*.52+.024*cos(a*7.+age*8.);
          float band=1.-smoothstep(.013,.046,abs(d-ripple));
          float crest=smoothstep(.23,.79,.5+.5*cos(a*13.-age*4.));
          gl_FragColor=vec4(color,band*crest*(1.-smoothstep(.16,1.04,age))*.77);
          #include <colorspace_fragment>
        }`}/>
  </mesh>;
}

export function UnderwaterShaft({position,angle=-.30,width=.77,length=3.4,opacity=.13}){
  const uniforms=useMemo(()=>({opacity:{value:opacity}}),[opacity]);
  return <mesh position={position} rotation={[0,0,angle]} renderOrder={5}>
    <planeGeometry args={[width,length]}/>
    <shaderMaterial uniforms={uniforms} vertexShader={vertex} side={DoubleSide} transparent depthWrite={false}
      fragmentShader={`varying vec2 localUV; varying vec3 worldPoint; uniform float opacity;
        void main(){
          float span=1.-smoothstep(.02,.50,abs(localUV.x-.5));
          float fade=smoothstep(.0,.58,localUV.y)*(1.-smoothstep(.74,1.0,localUV.y));
          float inWater=1.-smoothstep(-.32,-.01,worldPoint.y);
          gl_FragColor=vec4(.53,.82,.70,opacity*span*fade*inWater);
          #include <colorspace_fragment>
        }`}/>
  </mesh>;
}
