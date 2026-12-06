import React,{useEffect,useMemo,useRef,useLayoutEffect} from 'react';
import {CatmullRomCurve3,Color,DoubleSide,Float32BufferAttribute,PlaneGeometry,Shape,ShapeGeometry,TubeGeometry,Vector3} from 'three';
import {StagePaint} from '../art/materials.jsx';
import {daylight} from '../art/lighting.jsx';
import {getEnvironment,environments} from './catalog.mjs';
import {reefStoneRadius,tentacleGeometry,tentacleLine} from './reef.mjs';
export {getEnvironment,environments} from './catalog.mjs';
const lightProfiles={
  saltwater:daylight,
  forest:{...daylight,fill:'#e5e7c0',keyColor:'#fcf0c9'},
  tank:{...daylight,fill:'#f4e8d7',keyColor:'#fff2d9'},
  meadow:{...daylight,fill:'#e8f0cf',keyColor:'#fff3c5'},
};
export function environmentLight(id){return lightProfiles[getEnvironment(id).theme];}

function useGeometry(factory,deps){
  const geometry=useMemo(factory,deps);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return geometry;
}

function Terrain({environment}){
  const {theme,floorBounds:[width,depth],heightAt}=environment;
  const colors={
    saltwater:['#a2ad82','#beb592','#7ca69a','#e1cea0'],
    forest:['#465b49','#7d7953','#696247','#9b9063'],
    tank:['#895f4c','#b38765','#d2a57b','#e1ba8b'],
    meadow:['#637b55','#88a266','#acaa71','#bfc080'],
  }[theme];
  const geometry=useGeometry(()=>{
    const g=new PlaneGeometry(width,depth,96,78).rotateX(-Math.PI/2);
    const p=g.attributes.position,tint=colors.map(c=>new Color(c)),values=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      p.setY(i,heightAt(x,z));
      const band=.5+.24*Math.sin(x*.86+z*.93)+.14*Math.cos(x*2.2-z*1.32);
      const fleck=.62+.38*Math.sin(x*18.7+Math.sin(z*23.6))*Math.cos(z*20.1+x*6.2);
      const crest=theme==='saltwater'?Math.pow(Math.max(0,Math.sin(x*3.2+z*3.1+.9*Math.sin(z*2.8))),13):0;
      values.push(...tint[0].clone().lerp(tint[2],band*.69).lerp(tint[1],fleck*.38).lerp(tint[3],crest*.13).toArray());
    }
    g.setAttribute('color',new Float32BufferAttribute(values,3));
    g.computeVertexNormals();
    return g;
  },[environment]);
  return <mesh geometry={geometry} receiveShadow><StagePaint vertexColors/></mesh>;
}

function Stones({environment,seed=0,quantity=13}){
  const {heightAt,theme}=environment;
  return <>
    {Array.from({length:quantity},(_,i)=>{
      const j=i+seed,a=j*2.399963,r=2.25+(j%8)*.60,x=r*Math.sin(a),z=r*Math.cos(a)-1.2;
      if((theme==='tank'&&(Math.abs(x)>2.76||Math.abs(z)>1.74||z>.14&&x>-.9&&x<2.0))||(theme==='saltwater'&&x<.7&&x>-2.3&&Math.abs(z)<1.2))return null;
      const s=theme==='tank'?.12+.24*Math.sin(j*3.7+1.02)**2:.17+.37*Math.sin(j*3.7+1.02)**2;
      return <mesh key={i} position={[x,heightAt(x,z)+s*.21,z]} rotation={[.05,j*.83,0]}
        scale={[s*1.25,s*.63,s*.88]} castShadow receiveShadow>
        <icosahedronGeometry args={[1,j%3===0?1:2]}/><StagePaint color={(theme==='saltwater'?['#77948a','#9ba39a','#79918c']:['#857665','#978474','#7d8170'])[j%3]}/>
      </mesh>;
    })}
  </>;
}
function Stem({points,radius,color}){
  const geom=useGeometry(()=>new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),20,radius,9),[points,radius]);
  return <mesh geometry={geom} castShadow receiveShadow><StagePaint color={color}/></mesh>;
}
function Leaf({position,rotation,scale,color,aquatic=false}){
  const shape=useGeometry(()=>{
    const s=new Shape();
    s.moveTo(0,0);
    s.bezierCurveTo(-.27,.23,-.28,.72,.13,.99);
    s.bezierCurveTo(.43,.66,.30,.19,0,0);
    const g=new ShapeGeometry(s,20),p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,.29*Math.sin(p.getY(i)*3)-.64*p.getX(i)**2);
    g.computeVertexNormals();
    return g;
  },[]);
  return <mesh position={position} rotation={rotation} scale={scale} geometry={shape}
    castShadow={!aquatic} receiveShadow><StagePaint color={color} side={DoubleSide}/></mesh>;
}
function Plant({position,index,aquatic=false}){
  return <group position={position}>
    {[0,1,2,3,4].map(n=>{
      const a=n*2.35+index*.77,s=.56+.44*Math.sin(n*1.8+index)**2;
      return <Leaf key={n} position={[0,.013*n,.03*n]} rotation={[.20*Math.sin(a),a,-.57*Math.cos(a)]}
        scale={aquatic?[.31+s*.49,s*1.35,1]:[s*.58,s,1]} aquatic={aquatic}
        color={(aquatic?['#3e8c84','#72a89a','#3f797d']:['#497b4d','#6e9958','#859d5b'])[(index+n)%3]}/>;
    })}
  </group>;
}
const reefDecor=[[-4.3,-2],[-3.1,-2.9],[.11,-3.50],[1.62,-2.54],[3.86,-1.4],[4.55,-2.43],[-5.4,-.74],[3.5,-4.4]];
const forestDecor=[[-4,-2.4],[-2.8,-1.80],[-2,-3.7],[.4,-2.9],[2.25,-2.9],[3.4,-1.7],[4.2,-3.5],[-3.9,.2],[3.4,1.7]];
const meadowDecor=[[-3.2,-2.6],[-1.9,-2.5],[.3,-3.1],[1.4,-2.3],[2.7,-2.8],[-3.0,1.1],[3.6,.5]];
function Grass({environment}){
  return Array.from({length:31},(_,i)=>{
    const a=i*2.3999,x=Math.cos(a)*(2.2+.60*Math.sin(i*2.2))+(i%3===0?1.35:-.61);
    const z=Math.sin(a)*(1.1+.41*Math.cos(i))-1.2;
    if(Math.abs(x)<.65&&z>.2)return null;
    const size=.21+.18*Math.sin(i*2.01)**2;
    return <Leaf key={i} position={[x,environment.heightAt(x,z),z]} scale={[size*.61,size,1]}
      rotation={[.11,a,-.51*Math.cos(i)]} color={['#759154','#99aa68','#a7aa61'][i%3]}/>;
  });
}
function Plants({environment,places,aquatic=false}){
  return places.map(([x,z],i)=><Plant key={i} position={[x,environment.heightAt(x,z),z]} index={i} aquatic={aquatic}/>);
}

const anemoneCount=39;
function Tentacle({i,time,reactivity}){
  const geometry=useGeometry(()=>tentacleGeometry(i,0),[i]);
  const node=useRef();
  const phase=i*2.39996323;
  const base=tentacleLine(i,0).getPoint(0);
  useLayoutEffect(()=>{
    const amount=.034*Math.sin(phase+time*2.6)+.021*Math.cos(i+time*1.4);
    node.current.position.set(-base.x,0,-base.z);
    node.current.parent.rotation.set(amount+reactivity*.12*Math.sin(phase),0,amount-reactivity*.12*Math.cos(phase));
  },[time,i,phase,base,reactivity]);
  return <group position={base}><group><mesh ref={node} geometry={geometry} castShadow receiveShadow><StagePaint vertexColors/></mesh></group></group>;
}
function Anemone({position,time,reactivity}){
  return <group position={position}>
    <mesh scale={[.83,.20,.79]} position={[0,.03,0]} castShadow receiveShadow>
      <sphereGeometry args={[1,32,16]}/><StagePaint color="#875f81"/>
    </mesh>
    {Array.from({length:anemoneCount},(_,i)=><Tentacle key={i} i={i} time={time} reactivity={reactivity}/>)}
  </group>;
}
const outcrops=[
  [-5.8,-7.6,1.72,.92,1.23],[-3.6,-6.8,1.35,.66,1.05],
  [-.9,-7.9,1.65,.60,1.23],[1.4,-8.4,1.88,.98,1.55],[4.8,-6.9,1.53,1.13,1.51],
];
function Reef({environment,time,reactivity,shadow}){
  const {reefStone,shelter}=environment.anchors;
  return <>
    {outcrops.map(([x,z,w,h,d],i)=><mesh key={i} position={[x,environment.heightAt(x,z)+h*.18,z]}
      scale={[w,h,d]} rotation={[.11,i*.78,.14]}>
      <icosahedronGeometry args={[1,2]}/><StagePaint color={i%2?'#648f8d':'#709c95'}/>
    </mesh>)}
    <Plants environment={environment} places={reefDecor} aquatic/>
    <mesh position={reefStone} scale={reefStoneRadius} castShadow receiveShadow><icosahedronGeometry args={[1,2]}/><StagePaint color="#7c8f88"/></mesh>
    <Anemone position={shelter} time={time} reactivity={reactivity}/>
    {shadow?.opacity>0&&<ProjectedShadow position={shadow.position} opacity={shadow.opacity} heightAt={environment.heightAt}/>}
  </>;
}
function ProjectedShadow({position:[x,z],opacity,heightAt}){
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
const branchRoute=[[-5,-.71,-.2],[-2,-.56,0],[0,-.56,0],[2,-.56,0],[5,-.74,.12]];
const secondaryBranch=[[-3.8,-1,-1.8],[-2.7,-.04,-1.6],[-1.5,.77,-1.63],[.3,1.63,-1.7]];
function Forest({environment}){
  return <>
    <Plants environment={environment} places={forestDecor}/>
    <Stem points={branchRoute} radius={.155} color="#89644c"/>
    <Stem points={secondaryBranch} radius={.085} color="#856650"/>
    {[-4, -2.25,.72,2.74,4.2].map((x,i)=><mesh key={i} position={[x,1,-3.9-i*.2]}
      scale={[.18+i*.021,2.7,.21]} rotation={[.04,0,.10*Math.sin(i*2.3)]}><cylinderGeometry args={[1,.97,1.9,11]}/><StagePaint color="#75815c"/></mesh>)}
  </>;
}
function Tank({environment}){
  const {shelter,dish}=environment.anchors;
  const cork=useGeometry(()=>{
    const geom=new PlaneGeometry(1.84,1.54,43,39);
    const p=geom.attributes.position,values=[],a=new Color('#674c3e'),b=new Color('#b38262');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),u=p.getY(i)/1.54+.5,angle=Math.PI*u;
      const profile=1+.052*Math.sin(u*77+x*3)+.027*Math.cos(x*27-u*21);
      p.setXYZ(i,x+.043*Math.sin(u*24)*Math.abs(x),.59*Math.sin(angle)*profile,.73*Math.cos(angle)*profile);
      values.push(...a.clone().lerp(b,.45+.15*Math.cos(angle*20+x)+.24*Math.sin(angle*12)).toArray());
    }
    geom.setAttribute('color',new Float32BufferAttribute(values,3));geom.computeVertexNormals();return geom;
  },[]);
  return <>
    <mesh position={[0,-.91,0]} receiveShadow><boxGeometry args={[6.14,.28,3.94]}/><StagePaint color="#465952"/></mesh>
    <mesh position={shelter} geometry={cork} castShadow receiveShadow><StagePaint vertexColors side={DoubleSide}/></mesh>
    <mesh position={dish} rotation={[Math.PI/2,0,0]} scale={[1,.77,1]} receiveShadow>
      <torusGeometry args={[.43,.048,18,48]}/><StagePaint color="#698d85"/>
    </mesh>
    <mesh position={[dish[0],dish[1]-.026,dish[2]]} rotation={[-Math.PI/2,0,0]} scale={[1,.77,1]} receiveShadow>
      <circleGeometry args={[.43,48]}/><StagePaint color="#8db7a5"/>
    </mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*3.04,-.355,0]}>
      <boxGeometry args={[.027,.84,3.88]}/><meshBasicMaterial color="#a2c4ae" transparent opacity={.21} depthWrite={false}/>
    </mesh>)}
    <mesh position={[0,-.355,-1.94]}><boxGeometry args={[6.09,.84,.027]}/><meshBasicMaterial color="#a2c4ae" transparent opacity={.24}/></mesh>
  </>;
}
function Meadow({environment}){
  const {rock}=environment.anchors;
  return <>
    <Plants environment={environment} places={meadowDecor}/><Grass environment={environment}/>
    <mesh position={rock} scale={[.74,.39,.52]} castShadow receiveShadow><dodecahedronGeometry args={[1,1]}/><StagePaint color="#8c8b78"/></mesh>
    <mesh position={[.2,-.36,-6.4]} scale={[3.5,1.4,1.5]}><sphereGeometry args={[1,30,18]}/><StagePaint color="#88a47e"/></mesh>
  </>;
}
const sets={saltwater:Reef,forest:Forest,tank:Tank,meadow:Meadow};
export function Environment({id,frame=0,fps=24,reactivity=0,shadow}){
  const environment=getEnvironment(id),Set=sets[environment.theme];
  return <>
    <fogExp2 attach="fog" args={[environment.background,environment.fog]}/>
    <Terrain environment={environment}/><Stones environment={environment} quantity={environment.theme==='tank'?27:17}/>
    <Set environment={environment} time={frame/fps} reactivity={reactivity} shadow={shadow}/>
  </>;
}
