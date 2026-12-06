import React,{useLayoutEffect,useMemo,useRef} from 'react';
import {Color,DoubleSide,Matrix4,Object3D,Vector3} from 'three';
import {useMatteSurface} from '../../art/surface.jsx';
import {useGeometry} from '../assets/geometry.jsx';
import {leafGeometry,reliefGeometry,stoneGeometry,woodGeometry} from './surfaces.mjs';
import {leafTints} from './variety.mjs';
import {seededRandom,windAt} from './layout.mjs';

const leafColors=['#254d38','#8cab62'];
const stoneColors=['#484f48','#a5a289'];
const barkColors=['#48372e','#a0815f'];
const rootPoints=[[0,0,0],[.04,.45,.05],[.14,1,.12],[.04,1.55,.14]];
const rootRadii=[.25,.21,.15,.08];
const noRotation=[0,0,0];
const coralRadii=[.042,.033,.023,.012];
const twigRadii=[.022,.014,.008];

export function ReliefTerrain({bounds,heightAt,palette,seed=0,position}){
  const geometry=useGeometry(()=>reliefGeometry({bounds,heightAt,palette,seed}),[bounds,heightAt,palette,seed]);
  const material=useMatteSurface({type:'sand'});
  return <mesh position={position} geometry={geometry} material={material} receiveShadow dispose={null}/>;
}

export function ErodedRock({position,rotation=noRotation,scale=1,seed=0,palette=stoneColors,form,detail=3,color}){
  const geometry=useGeometry(()=>stoneGeometry({seed,palette,detail,profile:form}),[seed,palette,detail,form]);
  const material=useMatteSurface({type:'stone',color});
  return <mesh position={position} rotation={rotation} scale={scale} geometry={geometry} material={material}
    castShadow receiveShadow dispose={null}/>;
}

export function OrganicWood({points=rootPoints,radii=rootRadii,palette=barkColors,seed=0,time=0,wind=0,
  position,rotation=noRotation,scale=1,finish='bark',roughness=1,color}){
  const geometry=useGeometry(()=>woodGeometry({points,radii,palette,seed,roughness}),[points,radii,palette,seed,roughness]);
  const material=useMatteSurface({type:finish,color});
  return <mesh geometry={geometry} material={material} position={position} scale={scale}
    rotation={[rotation[0],rotation[1],rotation[2]+.024*windAt(time,seed,wind)]}
    castShadow receiveShadow dispose={null}/>;
}

export function CanopyLeaf({position,rotation=noRotation,scale=1,shape='blade',palette=leafColors,seed=0,time=0,wind=0}){
  const geometry=useGeometry(()=>leafGeometry({shape,palette,seed}),[shape,palette,seed]);
  const material=useMatteSurface({type:'leaf',doubleSided:true});
  return <mesh position={position} rotation={[rotation[0]+.065*windAt(time,seed,wind),rotation[1],rotation[2]]}
    scale={scale} geometry={geometry} material={material} castShadow receiveShadow dispose={null}/>;
}

export function Foliage({position,rotation=noRotation,scale=1,shape='blade',palette=leafColors,seed=0,time=0,
  wind=1,density=1,spread=1,variant='rosette',castShadow=false,vary=0}){
  const count=Math.max(0,Math.min(56,Math.round((variant==='canopy'?22:11)*density)));
  const geometry=useGeometry(()=>leafGeometry({shape,palette,seed}),[shape,palette,seed]);
  const material=useMatteSurface({type:'leaf',doubleSided:true});
  const mesh=useRef();
  const tints=useMemo(()=>vary>0?leafTints(count,seed,vary):null,[count,seed,vary]);
  const leaves=useMemo(()=>{
    const random=seededRandom(seed);
    return Array.from({length:count},(_,i)=>{
      const azimuth=i*2.399963+random()*.58, radius=spread*random()*(variant==='canopy'?1.1:.13);
      const height=.50+.58*random();
      const base=[Math.cos(azimuth)*radius,variant==='canopy'?.24*Math.sin(i*2.4):0,Math.sin(azimuth)*radius];
      return {base,angles:[.30+random()*.77,azimuth,(random()-.5)*.88],length:height};
    });
  },[count,seed,spread,variant]);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const matrix=new Object3D();
    const tint=new Color();
    leaves.forEach(({base,angles,length},i)=>{
      matrix.position.set(...base);
      matrix.rotation.set(angles[0]+.125*windAt(time,seed+i*.42,wind),angles[1],
        angles[2]+.057*windAt(time,seed+i*.21,wind));
      matrix.scale.set(length,length,length);
      matrix.updateMatrix();
      mesh.current.setMatrixAt(i,matrix.matrix);
      if(tints)mesh.current.setColorAt(i,tint.setRGB(...tints[i]));
    });
    mesh.current.instanceMatrix.needsUpdate=true;
    if(mesh.current.instanceColor)mesh.current.instanceColor.needsUpdate=true;
  },[leaves,time,seed,wind,tints]);
  if(!count)return null;
  return <group position={position} rotation={rotation} scale={scale}>
    <instancedMesh key={count} ref={mesh} args={[geometry,material,count]} castShadow={castShadow}
      receiveShadow frustumCulled={false} dispose={null}/>
  </group>;
}

export function SoftCoral({position,rotation=noRotation,scale=1,seed=0,palette=['#734668','#e8a797'],
  density=1,time=0,shape='fan',color}){
  const branches=useMemo(()=>{
    const random=seededRandom(seed);
    return Array.from({length:Math.min(18,Math.max(1,Math.round(10*density)))},(_,i)=>{
      const s=(i-4.5)/4.5,x=s*(.32+random()*.25),y=.34+.38*(1-Math.abs(s))+.22*random();
      const z=(random()-.5)*(shape==='fan'?.25:.8);
      return {points:[[0,0,0],[x*.43,y*.40,z*.5],[x*.8,y*.79,z+.025],[x,y,z]],y,x,z};
    });
  },[seed,shape,density]);
  return <group position={position} rotation={rotation} scale={scale}>
    {branches.map(({points,x,y,z},i)=><group key={i} rotation={[.08*windAt(time,seed+i),0,.085*windAt(time,seed+i*.5)]}>
      <OrganicWood points={points} radii={coralRadii} palette={palette} seed={seed+i} color={color}/>
      {i%2===0&&<CoralTwig tip={[x,y,z]} palette={palette} side={i%4===0?-1:1} color={color}/>}
    </group>)}
  </group>;
}

function CoralTwig({tip:[x,y,z],palette,side,color}){
  const points=useMemo(()=>[[x*.76,y*.70,z*.8],[x+.13*side,y*.82,z+.04],[x+.17*side,y*.91,z+.04]],[x,y,z,side]);
  return <OrganicWood points={points} radii={twigRadii} palette={palette} color={color}/>;
}

export function DriftParticles({bounds=[9,3,6],center=[0,0,-1],seed=0,density=1,tint='#cde3bb',time=0}){
  const ref=useRef();
  const points=useMemo(()=>{
    const random=seededRandom(seed);
    return Array.from({length:Math.min(230,Math.round(136*density))},()=>Array.from({length:5},random));
  },[seed,density]);
  const [width,height,depth]=bounds;
  useLayoutEffect(()=>{
    if(!ref.current)return;
    const m=new Matrix4(), color=new Color(tint);
    points.forEach(([x,y,z,a,b],i)=>{
      const fade=.40+.60*Math.sin(a*6.28+time*.41)**2;
      const size=(.004+.012*b)*fade;
      const offset=new Vector3(center[0]+width*(x-.5)+.12*Math.sin(time*.6+a*10),
        center[1]+(y-.5)*height+.17*Math.sin(time*.43+z*5),center[2]+depth*(z-.5));
      m.makeScale(size,size,size).setPosition(offset);
      ref.current.setMatrixAt(i,m);
      ref.current.setColorAt(i,color.clone().multiplyScalar(.72+.28*a));
    });
    ref.current.instanceMatrix.needsUpdate=true;
    if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;
  },[time,points,width,height,depth,tint,center]);
  return <instancedMesh key={points.length} ref={ref} args={[undefined,undefined,points.length]} frustumCulled={false}>
    <icosahedronGeometry args={[1,0]}/><meshBasicMaterial transparent opacity={.55} depthWrite={false}/>
  </instancedMesh>;
}

export function TideSurface({size=[18,9],position=[0,0,-3],time=0,palette=['#588a83','#d6edd1'],opacity=.29}){
  const uniforms=useMemo(()=>({
    t:{value:0},base:{value:new Color(palette[0])},glint:{value:new Color(palette[1])},opacity:{value:opacity},
  }),[palette,opacity]);
  useLayoutEffect(()=>{uniforms.t.value=time;},[time,uniforms]);
  return <mesh position={position} rotation={[-Math.PI/2,0,0]} renderOrder={6}>
    <planeGeometry args={size}/>
    <shaderMaterial transparent depthWrite={false} side={DoubleSide} uniforms={uniforms}
      vertexShader={`varying vec3 p; varying float depth; void main(){
        p=position; vec4 eye=modelViewMatrix*vec4(position,1.0);
        depth=-eye.z; gl_Position=projectionMatrix*eye;
      }`}
      fragmentShader={`uniform float t; uniform float opacity; uniform vec3 base; uniform vec3 glint; varying vec3 p; varying float depth;
        void main(){
          float waveform=sin(p.y*8.2+p.x*.48+sin(p.x*1.17+p.y*.58-t*.91)+t*1.09);
          float islands=.65+.35*cos(p.x*1.36-p.y*2.1+t*.72);
          float wave=smoothstep(.88,.99,waveform)*islands*(1.0-smoothstep(4.0,12.0,depth));
          gl_FragColor=vec4(mix(base,glint,wave*.54),opacity*(.51+wave*.36));
          #include <colorspace_fragment>
        }`}/>
  </mesh>;
}

const anemoneBase=[[-.65,.11,-.08],[-.25,.14,.12],[.43,.13,.06],[.69,.08,-.05]];
const anemoneRadii=[.038,.22,.21,.036];
const anemonePalette=['#76476f','#e7a4b0'];
const anemoneTip=['#955583','#f6c1b7'];

export function FlowAnemone({position,scale=1,rotation=noRotation,time=0,seed=3,density=1.0,reactivity=0,palette=anemonePalette,tipPalette=anemoneTip}){
  const arms=useMemo(()=>{
    const random=seededRandom(seed);
    const count=Math.round(31*Math.min(1.8,Math.max(.2,density)));
    return Array.from({length:count},(_,i)=>{
      const angle=i*2.399963+.2*random(),radius=.11+.51*Math.sqrt((i+.5)/count);
      const height=.27+.63*random(),spread=.18+.37*random(),width=.038+random()*.024;
      const degrees=Math.cos(angle),side=Math.sin(angle);
      const points=[[0,0,0],[degrees*.07,height*.24,side*.06],
        [degrees*spread*.61,height*.66,side*spread*.57],
        [degrees*spread,height*.91,side*spread+.052],
        [degrees*(spread-.024),height,side*spread+.073]];
      return {position:[degrees*radius,.166,side*radius*.86],points,
        radii:[width*.61,width*.78,width*.88,width,width*.98,width*.76,.009]};
    });
  },[seed,density]);
  return <group position={position} scale={scale} rotation={rotation}>
    <OrganicWood points={anemoneBase} radii={anemoneRadii} palette={palette} finish="clay" roughness={.20} scale={[1,.74,2.13]}/>
    {arms.map(({position:root,points,radii},i)=>{
      const sway=windAt(time,seed+i*.61,.19+reactivity*.12);
      return <OrganicWood key={i} position={root} points={points} radii={radii} palette={i%3?tipPalette:palette} finish="clay" roughness={.13}
        seed={seed+i} rotation={[sway,0,sway*.71]}/>;
    })}
  </group>;
}
