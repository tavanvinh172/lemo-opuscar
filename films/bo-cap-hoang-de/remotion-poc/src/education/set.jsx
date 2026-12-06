import React,{useMemo} from 'react';
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Quaternion,Vector3} from 'three';
import {StagePaint} from '../art-style-kit/materials.jsx';
import {Habitat} from '../v3/habitat.jsx';

export const hide=Object.freeze({mouth:.46,length:1.76,height:.67,radius:.77,z:-.13,backing:true,rugged:true});

function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}

function coloredMesh(points,colors,index){
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(points,3));
  geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function soilSurface(){
  const samples=64;
  const rnd=rng(714);
  const points=[],colors=[],indices=[];
  for(let j=0;j<=samples;j++){
    for(let i=0;i<=samples;i++){
      const x=i/samples*4.46-2.23;
      const z=j/samples*2.44-1.22;
      const wave=(Math.sin(x*5.1+z*9)+Math.cos(x*8.0-z*3.3))*.25+.5;
      const color=new Color('#7c513b').lerp(new Color('#c09565'),.31+wave*.41+rnd()*.16);
      const ridge=Math.max(0,Math.abs(z+.13)-.72);
      points.push(x,-.008+ridge*.046*wave,z);
      colors.push(color.r,color.g,color.b);
      if(i<samples&&j<samples){
        const a=j*(samples+1)+i;
        indices.push(a,a+samples+1,a+1,a+1,a+samples+1,a+samples+2);
      }
    }
  }
  return coloredMesh(points,colors,indices);
}

function detritus(count){
  const rnd=rng(21714);
  const points=[],colors=[],indices=[];
  const hues=['#674331','#ae764c','#816449','#b2895b','#d1a570','#886548','#8c7c53'];
  for(let i=0;i<count;i++){
    const x=rnd()*4.42-2.21,z=rnd()*2.38-1.19;
    const patch=.48+.40*Math.sin(x*5+z*7)*Math.cos(x*2-z*6);
    if(rnd()>patch+.17)continue;
    const size=.012+rnd()**2*.058;
    const angle=rnd()*Math.PI*2;
    const color=new Color(hues[Math.floor(rnd()*hues.length)]);
    const edge=Math.max(0,Math.abs(z+.13)-.72);
    const base=-.004+edge*.038;
    const index=points.length/3;
    points.push(x,base+.009+rnd()*.007,z);
    colors.push(color.r,color.g,color.b);
    for(let n=0;n<5;n++){
      const phase=angle+n*Math.PI*2/5;
      const radius=size*(.65+rnd()*.62);
      points.push(x+Math.cos(phase)*radius,base,z+Math.sin(phase)*radius*.41);
      colors.push(color.r*.76,color.g*.76,color.b*.76);
      indices.push(index,index+1+(n+1)%5,index+1+n);
    }
  }
  return coloredMesh(points,colors,indices);
}

function Soil({rich}){
  const floor=useMemo(soilSurface,[]);
  const mulch=useMemo(()=>detritus(rich?2450:620),[rich]);
  return <>
    <mesh position={[0,-.126,0]} receiveShadow>
      <boxGeometry args={[4.46,.235,2.44]} /><StagePaint color="#835b44" />
    </mesh>
    <mesh geometry={floor} receiveShadow><StagePaint vertexColors /></mesh>
    <mesh geometry={mulch} receiveShadow><StagePaint vertexColors side={DoubleSide} /></mesh>
  </>;
}

export function EducationSet({exterior=false,rich=true,cutaway=false}){
  return <Habitat exterior={exterior} hide={hide} hideCutaway={cutaway} substrate={<Soil rich={rich}/>} />;
}

const axis=new Vector3(0,1,0);
function Rod({from,to,radius,color,flat=false}){
  const a=new Vector3(...from);
  const b=new Vector3(...to);
  const delta=b.clone().sub(a);
  const rotation=new Quaternion().setFromUnitVectors(axis,delta.clone().normalize());
  return <mesh position={a.lerp(b,.5)} quaternion={rotation}>
    {flat ? <boxGeometry args={[radius,delta.length(),radius*.40]} /> :
      <cylinderGeometry args={[radius*.60,radius,delta.length(),7]} />}
    <StagePaint color={color} />
  </mesh>;
}

function Oval({at,size,color}){
  return <mesh position={at} scale={size} castShadow>
    <sphereGeometry args={[1,18,10]} /><StagePaint color={color} />
  </mesh>;
}

export function Cricket({at,clock=0,alive=true}){
  const phase=alive?clock:0;
  return <group position={at} rotation={[0,-.18,0]}>
    <Oval at={[-.038,.076,0]} size={[.111,.048,.043]} color="#885538" />
    <Oval at={[.062,.081,0]} size={[.058,.046,.044]} color="#a4703f" />
    <Oval at={[.113,.082,0]} size={[.037,.036,.035]} color="#6a4532" />
    {[-1,1].map(side=><group key={side}>
      <Oval at={[.125,.098,.023*side]} size={[.016,.019,.013]} color="#322b2b" />
      <Rod from={[.128,.103,.022*side]} to={[.188,.151,.042*side]} radius={.004} color="#584434" />
      <Rod from={[.188,.151,.042*side]} to={[.27,.17+.018*Math.sin(phase*9+side),.083*side]} radius={.0027} color="#584434" />
      <Rod from={[-.047,.117,.021*side]} to={[-.134,.088,.034*side]} radius={.018} color="#b2814f" />
      {[0,1,2].map(index=>{
        const x=.050-index*.049;
        const kick=alive ? Math.sin(phase*12+index*2.2+side)*.014 : 0;
        const joint=[x-.039,.054,side*(.066+index*.010)];
        return <group key={index}>
          <Rod from={[x,.063,.025*side]} to={joint} radius={index===2?.014:.007} color="#795035" />
          <Rod from={joint} to={[x-.053+kick,.008,side*(.090+index*.019)]} radius={.005} color="#5e4333" />
        </group>;
      })}
    </group>)}
  </group>;
}

export function Tweezers({at,spread}){
  return <group position={at}>
    {[-1,1].map(side=><group key={side}>
      <Rod from={[-.53,1.55,side*.035]} to={[-.19,.56,side*.065]} radius={.072} color={side<0?'#536b72':'#7e949b'} flat />
      <Rod from={[-.19,.56,side*.065]} to={[0,.091,side*spread]} radius={.048} color="#879fa4" flat />
      <Rod from={[-.025,.153,side*(spread+.010)]} to={[.023,.075,side*spread]} radius={.020} color="#465d66" flat />
    </group>)}
    <Rod from={[-.53,1.55,-.035]} to={[-.53,1.55,.035]} radius={.078} color="#405966" flat />
  </group>;
}
