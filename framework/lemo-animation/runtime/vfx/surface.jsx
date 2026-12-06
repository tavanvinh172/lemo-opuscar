import React,{useMemo} from 'react';
import {Color,DoubleSide} from 'three';
import {surfaceUniforms} from './surface.mjs';

const vertexShader=`varying vec3 wp; varying vec3 wn; varying vec2 uv2;
  void main(){
    vec4 world=modelMatrix*vec4(position,1.0);wp=world.xyz;
    wn=normalize(mat3(modelMatrix)*vec3(0.0,0.0,1.0));
    uv2=uv*2.0-1.0;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`;

const fragmentShader=`uniform float uTime; uniform float uScale; uniform float uCaustic; uniform float uFresnel;
  uniform float uGlint; uniform float uHole; uniform float uOpacity;
  uniform vec3 uColor; uniform vec3 uSky; uniform vec3 uGlintColor;
  varying vec3 wp; varying vec3 wn; varying vec2 uv2;

  vec2 hash2(vec2 p){
    p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
    return fract(sin(p)*43758.5453);
  }

  // Voronoi with the two nearest cells: the gap between them draws the network of light lines.
  float gap(vec2 x){
    vec2 cell=floor(x),part=fract(x);
    float first=8.0,second=8.0;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 offset=vec2(float(i),float(j));
      vec2 point=offset+hash2(cell+offset)-part;
      float d=dot(point,point);
      if(d<first){second=first;first=d;}else if(d<second){second=d;}
    }
    return sqrt(second)-sqrt(first);
  }

  float band(float g,float width){ return 1.0-smoothstep(0.0,width,g); }

  // A wide soft halo carries the light; a thin core only sharpens it, so the network never reads as wire.
  float lightLines(vec2 x,float halo,float core){
    float g=gap(x);
    return band(g,halo)*.42+band(g,core);
  }

  void main(){
    float radial=length(uv2);
    float mask=(1.0-smoothstep(.55,1.0,radial))*smoothstep(uHole*.6,uHole,radial);
    if(mask<=0.001)discard;

    vec2 p=wp.xz*uScale;
    vec2 warp=vec2(sin(p.y*1.7+uTime*.6),cos(p.x*1.3-uTime*.5))*.22;
    vec2 q=p+warp;
    float a=lightLines(q+vec2(uTime*.11,uTime*.07),.42,.14);
    float b=band(gap(q*1.9-vec2(uTime*.09,-uTime*.12)),.34)*.62;
    float islands=smoothstep(-.45,.8,cos(p.x*.9-p.y*1.3+uTime*.4));
    float caustic=pow(max(a,b*.7),2.2)*(.22+.78*islands);

    vec3 view=normalize(cameraPosition-wp);
    float fresnel=pow(1.0-clamp(dot(normalize(wn),view),0.0,1.0),3.0);
    float sparkle=smoothstep(.72,1.0,caustic)*uCaustic*(.25+.75*fresnel);

    float light=clamp(caustic*uCaustic+fresnel*uFresnel+sparkle*uGlint,0.0,1.0);
    float alpha=light*uOpacity*mask;
    if(alpha<=0.001)discard;
    vec3 color=uColor*caustic*uCaustic+uSky*fresnel*uFresnel+uGlintColor*sparkle*uGlint;
    color/=max(light,1e-4);
    gl_FragColor=vec4(color,alpha);
    #include <colorspace_fragment>
  }`;

export function WaterSurfaceFx({origin=[0,0,0],size=3.2,time=0,scale=2.2,caustic=.6,fresnel=.25,glint=.5,hole=0,
  color='#d6f7ea',sky='#dff3ea',glintColor='#ffffff',opacity=.9}){
  const uniforms=useMemo(()=>{
    const values=surfaceUniforms({time,scale,caustic,fresnel,glint,hole,opacity});
    return {
      ...Object.fromEntries(Object.entries(values).map(([name,value])=>[name,{value}])),
      uColor:{value:new Color(color)},uSky:{value:new Color(sky)},uGlintColor:{value:new Color(glintColor)},
    };
  },[time,scale,caustic,fresnel,glint,hole,opacity,color,sky,glintColor]);
  return <mesh position={origin} rotation={[-Math.PI/2,0,0]} renderOrder={7} frustumCulled={false}>
    <planeGeometry args={[size,size]}/>
    <shaderMaterial transparent depthWrite={false} side={DoubleSide} uniforms={uniforms}
      vertexShader={vertexShader} fragmentShader={fragmentShader}/>
  </mesh>;
}
