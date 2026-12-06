import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Object3D,Vector4} from 'three';
import {crownDroplets,jetPoints,jetWidths,rippleState,tubeMesh} from './water.mjs';
import {waveEvents} from './ripple.mjs';

export function WaterJet({from,to,progress=1,segments=28,radial=12,lift=[.12,0,0],widths,
  color='#cdf1e4',opacity=.88,head=true}){
  const geometry=useMemo(()=>{
    const points=jetPoints(from,to,{segments,lift});
    const data=tubeMesh(points,widths??jetWidths(points.length),{radial});
    const mesh=new BufferGeometry();
    mesh.setAttribute('position',new Float32BufferAttribute(data.positions,3));
    mesh.setIndex(data.indices);
    mesh.computeVertexNormals();
    mesh.userData.indicesPerSegment=data.indicesPerSegment;
    mesh.userData.points=points;
    mesh.userData.widths=widths??jetWidths(points.length);
    return mesh;
  },[from,to,segments,radial,lift,widths]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  const visible=Math.max(0,Math.min(1,progress)),drawn=Math.floor(segments*visible);
  geometry.setDrawRange(0,drawn*geometry.userData.indicesPerSegment);
  const tip=geometry.userData.points[drawn],tipWidth=geometry.userData.widths[drawn];
  return <>
    <mesh geometry={geometry} renderOrder={8}>
      <meshStandardMaterial color={color} emissive="#3f7f74" emissiveIntensity={.22} roughness={.3}
        metalness={.02} transparent opacity={opacity} depthWrite={false} side={DoubleSide}/>
    </mesh>
    {head&&visible>0&&<mesh position={tip} scale={[tipWidth*1.5,tipWidth*2,tipWidth*1.5]} renderOrder={9}>
      <sphereGeometry args={[1,14,10]}/>
      <meshBasicMaterial color="#effbe8" transparent opacity={.94} depthWrite={false}/>
    </mesh>}
  </>;
}

export function DropletField({origin,age,count=12,seed=7,speed=1.6,spread=.9,gravity=6.4,
  size=.016,lifetime=1.1,color='#e2f4d9'}){
  const mesh=useRef(),drops=useMemo(()=>crownDroplets({origin,age,count,seed,speed,spread,gravity,size,lifetime}),
    [origin,age,count,seed,speed,spread,gravity,size,lifetime]);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const dummy=new Object3D();
    drops.forEach((drop,index)=>{
      dummy.position.set(drop.position[0],drop.position[1],drop.position[2]);
      dummy.scale.setScalar(drop.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(index,dummy.matrix);
    });
    mesh.current.count=drops.length;
    mesh.current.instanceMatrix.needsUpdate=true;
  },[drops]);
  if(!drops.length)return null;
  return <instancedMesh ref={mesh} args={[null,null,count]} frustumCulled={false} renderOrder={9}>
    <sphereGeometry args={[1,10,8]}/>
    <meshBasicMaterial color={color} transparent opacity={.92} depthWrite={false}/>
  </instancedMesh>;
}

export function RippleRings({origin,age,delays=[0,.32,.64],duration=3,speed=.28,startRadius=.055,
  fade=.26,color='#e1f2d6'}){
  return <>
    {delays.map((delay,index)=>{
      const state=rippleState(age,{delay,duration,speed,startRadius,fade});
      if(!state)return null;
      return <mesh key={index} position={[origin[0],origin[1]+.006,origin[2]]}
        rotation={[-Math.PI/2,0,0]} renderOrder={12}>
        <ringGeometry args={[Math.max(.008,state.radius-.022),state.radius,54]}/>
        <meshBasicMaterial color={color} transparent opacity={state.opacity} depthWrite={false}/>
      </mesh>;
    })}
  </>;
}

export function WaterRipples({origin=[0,0,0],events=[],time=0,size=5,lifetime=3,speed=.30,
  startRadius=.055,width=.02,decay=.7,color='#e8f7ee',foam='#fbfffa',trough='#1d4a43',opacity=.95}){
  const slots=4;
  const uniforms=useMemo(()=>({
    uEvents:{value:Array.from({length:slots},()=>new Vector4(0,0,0,0))},
    uSpeed:{value:speed},uStart:{value:startRadius},uWidth:{value:width},uDecay:{value:decay},
    uColor:{value:new Color(color)},uFoam:{value:new Color(foam)},uTrough:{value:new Color(trough)},
    uOpacity:{value:opacity},
  }),[speed,startRadius,width,decay,color,foam,trough,opacity]);
  useLayoutEffect(()=>{
    const active=waveEvents(events,time,{max:slots,lifetime});
    active.forEach((event,index)=>uniforms.uEvents.value[index].set(event[0],event[1],event[2],event[3]));
  },[events,time,lifetime,uniforms]);
  return <mesh position={origin} rotation={[-Math.PI/2,0,0]} renderOrder={12} frustumCulled={false}>
    <planeGeometry args={[size,size]}/>
    <shaderMaterial transparent depthWrite={false} side={DoubleSide} uniforms={uniforms}
      vertexShader={`varying vec3 wp; void main(){
        vec4 world=modelMatrix*vec4(position,1.0);wp=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`}
      fragmentShader={`uniform vec4 uEvents[4];
        uniform float uSpeed; uniform float uStart; uniform float uWidth; uniform float uDecay;
        uniform vec3 uColor; uniform vec3 uFoam; uniform vec3 uTrough; uniform float uOpacity; varying vec3 wp;
        void main(){
          float ring=0.0,foam=0.0,splash=0.0,hollow=0.0;
          for(int i=0;i<4;i++){
            vec4 e=uEvents[i];
            float age=max(0.0,e.z); float strength=e.w;
            float d=distance(wp.xz,e.xy);
            float radius=max(0.0,uStart+age*uSpeed);
            float w=max(.008,uWidth+radius*.02);
            float amp=exp(-age*uDecay)*strength;
            float delta=(d-radius)/w;
            float band=exp(-delta*delta);
            ring+=band*amp;
            foam=max(foam,band*band*amp);
            float dip=(d-(radius-w*2.3))/(w*1.5);
            hollow=max(hollow,exp(-dip*dip)*amp);
            float flash=smoothstep(.55,0.0,age)*exp(-d*d*12.0)*strength;
            splash=max(splash,flash);
          }
          float light=clamp(ring*1.15+splash*.95,0.0,1.0);
          float dark=clamp(hollow*.62,0.0,1.0)*(1.0-light);
          float alpha=max(light,dark)*uOpacity;
          if(alpha<=0.001)discard;
          vec3 color=mix(uColor,uFoam,clamp(foam*1.3+splash,0.0,1.0));
          color=mix(color,uTrough,dark/(max(light,dark)+1e-4));
          gl_FragColor=vec4(color,alpha);
          #include <colorspace_fragment>
        }`}/>
  </mesh>;
}
