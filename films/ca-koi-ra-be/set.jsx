// Film-local set for "Lớn hơn chiếc bể": one continuous world (room, window wall, yard, pond),
// built from primitives in the studio's cel palette. Only what a shot can see is kept low-cost.
import React,{useLayoutEffect,useMemo,useRef} from 'react';
import {CatmullRomCurve3,DoubleSide,Object3D,Shape,ShapeGeometry,Vector3} from 'three';
import {StagePaint} from '../../framework/lemo-animation/runtime/art/materials.jsx';
import {WaterSurfaceFx} from '../../framework/lemo-animation/runtime/vfx/surface.jsx';
import {DropletField,RippleRings,WaterJet,WaterRipples} from
  '../../framework/lemo-animation/runtime/vfx/water.jsx';
import {waterContactEffects} from '../../framework/lemo-animation/runtime/vfx/contact-effects.mjs';
import {WaterCaustics} from '../../framework/lemo-animation/runtime/vfx/contact-water.jsx';
import {SplashCrown} from '../../framework/lemo-animation/runtime/vfx/splash.jsx';
import {UnderwaterShaft} from '../../framework/lemo-animation/runtime/vfx/waterline.jsx';
import {WORLD,largeTankTransform,largeTankWater,pondStateAt,pondProps,pondFootprint,POND_HOSE,RELEASE_BUCKET,releaseBucketAt,
  smallTankTransform,waterEvents} from './stage.mjs';
import {beats,build,fillAt,fps,filterAt,jump,pondStageAt,release,surfaceBeat,swap} from './timeline.mjs';

const POND = WORLD.pond;
const POND_RIM = {rx: 1.78, rz: 1.28};
const POND_HOLE = {rx: 1.82, rz: 1.32};

const C = {
  lawn: '#7f9d5c', lawnLight: '#89a765', lawnPatch: '#83a160',
  soil: '#71513a', soilDark: '#543b2b', liner: '#333936',
  water: '#2e6b5e', waterDeep: '#235348', glass: '#d3e7de',
  wall: '#e8d5b0', trim: '#f7edd8', roof: '#b47f56',
  cabinet: '#a97b4f', cabinetDark: '#8a613c', brass: '#c9a35c',
  hedge: '#4f7245', hedgeDark: '#43633d', trunk: '#7a5a3f', canopy: '#5f8a4d',
  stone: '#9d9c8b', stoneDark: '#8b8a79', stoneUnder: '#7f8578',
  tub: '#8fb0a6', bucket: '#7f9c93', rope: '#d9843d',
  filter: '#3c4a45', plant: '#4f7c4c', plantLight: '#69945a',
};

function Mat({color,...props}){
  return <StagePaint color={color} {...props}/>;
}

function Box({size,position,color,rotation,cast,receive,...rest}){
  return <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow={receive} {...rest}>
    <boxGeometry args={size}/><Mat color={color}/>
  </mesh>;
}

function Cyl({args,position,rotation,color,cast,receive,side,...rest}){
  return <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow={receive} {...rest}>
    <cylinderGeometry args={args}/><Mat color={color} side={side}/>
  </mesh>;
}

// ---------------------------------------------------------------- house and room

function House(){
  const wall=0.18, z=-wall/2;
  const {window}=WORLD;
  return <group>
    <Box size={[4.2+window.x0,2.8,wall]} position={[(window.x0-4.2)/2,1.4,z]} color={C.wall} cast receive/>
    <Box size={[4.2-window.x1,2.8,wall]} position={[(window.x1+4.2)/2,1.4,z]} color={C.wall} cast receive/>
    <Box size={[window.x1-window.x0,window.y0,wall]} position={[1.0,window.y0/2,z]} color={C.wall} cast receive/>
    <Box size={[window.x1-window.x0,2.8-window.y1,wall]} position={[1.0,(window.y1+2.8)/2,z]} color={C.wall} cast receive/>
    {/* window frame, both faces, plus the sill the film keeps re-reading */}
    <Box size={[.07,window.y1-window.y0+.14,.27]} position={[window.x0-.015,(window.y0+window.y1)/2,-.075]} color={C.trim} cast/>
    <Box size={[.07,window.y1-window.y0+.14,.27]} position={[window.x1+.015,(window.y0+window.y1)/2,-.075]} color={C.trim} cast/>
    <Box size={[window.x1-window.x0+.18,.07,.27]} position={[1.0,window.y1+.035,-.075]} color={C.trim} cast/>
    <Box size={[window.x1-window.x0+.18,.06,.34]} position={[1.0,window.y0-.03,-.02]} color={C.trim} cast receive/>
    <Box size={[8.6,.16,1.35]} position={[0,2.9,.32]} color={C.roof} cast/>
    <Cyl args={[.05,.05,2.55,10]} position={[3.15,1.28,.09]} color="#c9b391"/>
    {/* room */}
    <Box size={[8.4,.06,4.3]} position={[0,-.03,-2.12]} color="#8a6a4b" receive/>
    <Box size={[8.4,2.8,.12]} position={[0,1.4,-4.28]} color="#d7c3a0" receive/>
    <Box size={[.12,2.8,4.2]} position={[-4.16,1.4,-2.1]} color="#d0bb97"/>
    <Box size={[.12,2.8,4.2]} position={[4.16,1.4,-2.1]} color="#d0bb97"/>
    <Box size={[2.2,.05,.24]} position={[.1,1.86,-4.19]} color="#9b7a52" cast/>
    {[-.62,-.30,.02].map((x,index)=><Box key={index} size={[.07,.24,.16]}
      position={[x+ .5,1.99,-4.17]} rotation={[0,0,index===1?-.08:0]}
      color={['#7c8f68','#b08356','#6e7d8e'][index]} cast/>)}
    <Box size={[.74,.02,.03]} position={[2.7,1.34,-4.2]} color="#6e5137"/>
    <Box size={[.62,.44,.03]} position={[2.7,1.56,-4.2]} color="#b7a98b"/>
  </group>;
}

// ---------------------------------------------------------------- cabinet, tanks, tub

function Cabinet(){
  return <group>
    <Box size={[1.02,.82,.55]} position={[1.0,.47,-1.55]} color={C.cabinet} cast receive/>
    <Box size={[1.06,.05,.59]} position={[1.0,.905,-1.55]} color={C.cabinetDark} cast/>
    <Box size={[.46,.56,.02]} position={[.75,.50,-1.272]} color={C.cabinetDark}/>
    <Box size={[.46,.56,.02]} position={[1.25,.50,-1.272]} color={C.cabinetDark}/>
    {[.75,1.25].map(x=><Box key={x} size={[.09,.02,.025]} position={[x,.72,-1.26]} color={C.brass}/>)}
    {[[.55,-1.30],[1.45,-1.30],[.55,-1.80],[1.45,-1.80]].map(([x,z],i)=>
      <Cyl key={i} args={[.024,.024,.12,8]} position={[x,.06,z]} color={C.cabinetDark}/>)}
  </group>;
}

function Bubbles({origin,count=7,radius=.05,bottom,top,frame,speed=.55,color='#e8f6ec'}){
  const mesh=useRef();
  const drops=useMemo(()=>Array.from({length:count},(_,index)=>({
    phase:index/count,
    drift:index*2.3,
  })),[count]);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const dummy=new Object3D();
    drops.forEach((drop,index)=>{
      const t=((frame/fps)*speed+drop.phase)%1;
      dummy.position.set(origin[0]+radius*Math.sin(drop.drift+frame*.06),
        bottom+(top-bottom)*t, origin[2]+radius*.6*Math.cos(drop.drift+frame*.05));
      dummy.scale.setScalar(.006+ .004*Math.sin(frame*.1+index));
      dummy.updateMatrix();
      mesh.current.setMatrixAt(index,dummy.matrix);
    });
    mesh.current.count=drops.length;
    mesh.current.instanceMatrix.needsUpdate=true;
  },[drops,frame,origin,bottom,top,radius,speed]);
  return <instancedMesh ref={mesh} args={[null,null,count]} frustumCulled={false} renderOrder={6}>
    <sphereGeometry args={[1,8,6]}/>
    <meshBasicMaterial color={color} transparent opacity={.7} depthWrite={false}/>
  </instancedMesh>;
}

function Rim({w,d,y,rim=.034,thickness=.022}){
  const z=d/2-thickness/2, x=w/2-thickness/2;
  return <group position={[0,y,0]}>
    <Box size={[w,rim,thickness]} position={[0,0,z]} color="#2c3a37"/>
    <Box size={[w,rim,thickness]} position={[0,0,-z]} color="#2c3a37"/>
    <Box size={[thickness,rim,d-2*thickness]} position={[x,0,0]} color="#2c3a37"/>
    <Box size={[thickness,rim,d-2*thickness]} position={[-x,0,0]} color="#2c3a37"/>
  </group>;
}

function GlassPanes({w,d,h,y,thickness=.007}){
  const front=d/2-thickness/2, side=w/2-thickness/2;
  const panes=[
    {size:[w,h,thickness],position:[0,y,front]},
    {size:[w,h,thickness],position:[0,y,-front]},
    {size:[thickness,h,d],position:[side,y,0]},
    {size:[thickness,h,d],position:[-side,y,0]},
    {size:[w,thickness,d],position:[0,y-h/2+thickness/2,0]},
  ];
  return <>{panes.map((pane,index)=><mesh key={index} position={pane.position} renderOrder={2}>
    <boxGeometry args={pane.size}/>
    <meshPhysicalMaterial color={C.glass} transparent opacity={.14} roughness={.08} metalness={.02}
      depthWrite={false} side={DoubleSide}/>
  </mesh>)}</>;
}

function Thermometer({x,z,y,scale=1}){
  return <group position={[x,y,z]} scale={scale}>
    <Cyl args={[.010,.010,.21,8]} position={[0,0,0]} color="#f4f1e4"/>
    <Cyl args={[.004,.004,.12,6]} position={[0,-.03,.008]} color="#c94f3c"/>
    <mesh position={[0,-.118,0]}><sphereGeometry args={[.012,10,8]}/><Mat color="#f4f1e4"/></mesh>
  </group>;
}

function GrowthStone({x,z,y}){
  return <mesh position={[x,y,z]} scale={[.055,.038,.048]} castShadow receiveShadow>
    <sphereGeometry args={[1,22,14]}/><Mat color="#9b9d8e"/>
  </mesh>;
}

function TankPlants({x,z,y}){
  return <>{[[0,0,.16],[.05,-.03,.20],[-.05,.02,.13]].map(([dx,dz,h],index)=>
    <mesh key={index} position={[x+dx,y+h/2,z+dz]} rotation={[0,index*.9,.07*index]}>
      <coneGeometry args={[.035,h,6]}/><Mat color={index===1?C.plantLight:C.plant}/>
    </mesh>)}</>;
}

function SmallTank({frame}){
  const transform=smallTankTransform(frame);
  if(!transform.visible)return null;
  const {w,d,h,water}=WORLD.smallTank;
  const baseY=WORLD.smallTank.y;
  const rim=.034;
  return <group position={[transform.x,transform.y,transform.z]} rotation={[0,0,transform.tilt]}>
    <group position={[1.0,0,-1.55]}>
      <GlassPanes w={w} d={d} h={h-.04} y={baseY+h/2-.02}/>
      <Rim w={w-.02} d={d-.02} y={baseY+rim/2}/>
      <Rim w={w-.04} d={d-.04} y={baseY+h-rim/2}/>
      <Box size={[w-.08,.05,d-.08]} position={[0,baseY+.05,0]} color="#3d3a31" receive/>
      <TankPlants x={-.24} z={-.07} y={baseY+.078}/>
      <GrowthStone x={-.21} z={.02} y={baseY+.09}/>
      <Thermometer x={.30} z={-.145} y={baseY+.16}/>
      <Box size={[.05,.16,.05]} position={[-.30,baseY+.15,-.11]} color="#232522" cast/>
      <Cyl args={[.004,.004,.34,6]} position={[-.30,baseY+.28,-.11]} color="#cfd8cf"/>
      <Box size={[.46,.028,.07]} position={[0,baseY+.57,0]} color="#33322c"/>
      <Box size={[.44,.014,.055]} position={[0,baseY+.553,0]} color="#ffe6b0"/>
      <Cyl args={[.003,.003,.185,6]} position={[-.19,baseY+.462,.045]} color="#4a4a42"/>
      <Cyl args={[.003,.003,.185,6]} position={[.19,baseY+.462,.045]} color="#4a4a42"/>
      <mesh position={[0,water-.11,0]} renderOrder={3}>
        <boxGeometry args={[w-.03,water-baseY-.08,d-.03]}/>
        <meshPhysicalMaterial color={C.water} transparent opacity={.20} roughness={.2}
          depthWrite={false} side={DoubleSide}/>
      </mesh>
      <mesh position={[0,water+.002,0]} rotation={[-Math.PI/2,0,0]} scale={[w/2-.015,d/2-.015,1]} renderOrder={4}>
        <circleGeometry args={[1,40]}/>
        <meshPhysicalMaterial color="#4d8a7c" transparent opacity={.34} roughness={.12}
          metalness={.05} depthWrite={false} side={DoubleSide}/>
      </mesh>
      <Bubbles origin={[-.30,0,-.11]} bottom={baseY+.12} top={water-.01} frame={frame} radius={.012} color="#e8f6ec"/>
    </group>
  </group>;
}

function LargeTank({frame}){
  const transform=largeTankTransform(frame);
  if(!transform.visible)return null;
  const {w,d,h}=WORLD.largeTank;
  const baseY=WORLD.largeTank.y;
  const water=largeTankWater(frame);
  const rim=.036;
  const waterVisible=water>baseY+.11;
  return <group position={[transform.x,transform.y,transform.z]}>
    <group position={[1.0,0,-1.55]}>
    <GlassPanes w={w} d={d} h={h-.04} y={baseY+h/2-.02}/>
    <Rim w={w-.02} d={d-.02} y={baseY+rim/2}/>
    <Rim w={w-.04} d={d-.04} y={baseY+h-rim/2}/>
    <Box size={[w-.08,.06,d-.08]} position={[0,baseY+.06,0]} color="#3d3a31" receive/>
    <TankPlants x={-.38} z={-.15} y={baseY+.09}/>
    <GrowthStone x={-.30} z={-.05} y={baseY+.105}/>
    <Thermometer x={.42} z={-.235} y={baseY+.17}/>
    <Box size={[.08,.24,.08]} position={[-.34,baseY+.18,-.17]} color="#232522" cast/>
    <Cyl args={[.005,.005,.44,6]} position={[-.34,baseY+.36,-.17]} color="#cfd8cf"/>
    <Box size={[.82,.03,.09]} position={[0,baseY+.70,0]} color="#33322c"/>
    <Box size={[.80,.016,.07]} position={[0,baseY+.68,0]} color="#ffe6b0"/>
    <Cyl args={[.0035,.0035,.23,6]} position={[-.36,baseY+.573,.055]} color="#4a4a42"/>
    <Cyl args={[.0035,.0035,.23,6]} position={[.36,baseY+.573,.055]} color="#4a4a42"/>
    {waterVisible&&<mesh position={[0,(baseY+.09+water)/2,0]} renderOrder={3}>
      <boxGeometry args={[w-.03,water-baseY-.09,d-.03]}/>
      <meshPhysicalMaterial color={C.water} transparent opacity={.20} roughness={.2}
        depthWrite={false} side={DoubleSide}/>
    </mesh>}
    {waterVisible&&<mesh position={[0,water+.002,0]} rotation={[-Math.PI/2,0,0]} scale={[w/2-.02,d/2-.02,1]} renderOrder={4}>
      <circleGeometry args={[1,44]}/>
      <meshPhysicalMaterial color="#4d8a7c" transparent opacity={.34} roughness={.12}
        metalness={.05} depthWrite={false} side={DoubleSide}/>
    </mesh>}
    {waterVisible&&<Bubbles origin={[-.34,0,-.17]} bottom={baseY+.15} top={water-.01} frame={frame} radius={.02} color="#e8f6ec"/>}
    </group>
  </group>;
}

function HoldingTub({frame}){
  if(frame<swap.tub[0]||frame>=swap.tub[1])return null;
  return <group position={[WORLD.tub.x,0,WORLD.tub.z]}>
    <Cyl args={[.34,.31,.24,28,1,true]} position={[0,.12,0]} color={C.tub} cast receive/>
    <mesh position={[0,.02,0]} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <circleGeometry args={[.31,28]}/><Mat color="#6f9188"/>
    </mesh>
    <mesh position={[0,.205,0]} rotation={[-Math.PI/2,0,0]} renderOrder={4}>
      <circleGeometry args={[.325,32]}/>
      <meshPhysicalMaterial color="#4f8b7e" transparent opacity={.5} roughness={.14} depthWrite={false}/>
    </mesh>
    <mesh position={[0,.24,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.33,.018,10,36]}/><Mat color="#7fa196"/>
    </mesh>
  </group>;
}

// ---------------------------------------------------------------- yard and pond

const lawnShape=()=>{
  const shape=new Shape();
  shape.moveTo(-8,-12);
  shape.lineTo(8,-12);
  shape.lineTo(8,-.02);
  shape.lineTo(-8,-.02);
  shape.lineTo(-8,-12);
  const hole=new Shape();
  hole.absellipse(POND.x,-POND.z,POND_HOLE.rx,POND_HOLE.rz,0,Math.PI*2,true);
  shape.holes.push(hole);
  return shape;
};

const tufts=Array.from({length:44},(_,index)=>{
  const angle=index*2.399, radius=2.2+((index*37)%53)/9;
  const x=Math.cos(angle)*radius, z=4.1+Math.sin(angle)*radius*1.6;
  return {x,z,h:.10+.05*((index*13)%7)/6};
}).filter(tuft=>{
  const nx=(tuft.x-POND.x)/2.12, nz=(tuft.z-POND.z)/1.55;
  return nx*nx+nz*nz>1.12&&tuft.z>1.2&&tuft.z<11.6;
});

function YardTab({frame}){
  const state=pondStateAt(frame);
  const geometry=useMemo(()=>new ShapeGeometry(lawnShape()),[]);
  return <group>
    <mesh geometry={geometry} rotation={[-Math.PI/2,0,0]} position={[0,.004,0]} receiveShadow>
      <Mat color={C.lawn}/>
    </mesh>
    {(state.stage==='lawn'||state.stage==='outline')&&
      <mesh rotation={[-Math.PI/2,0,0]} position={[POND.x,.006,POND.z]} scale={[POND_HOLE.rx,POND_HOLE.rz,1]} receiveShadow>
        <circleGeometry args={[1,48]}/><Mat color={C.lawnPatch}/>
      </mesh>}
    {tufts.map((tuft,index)=><mesh key={index} position={[tuft.x,.004,tuft.z]}>
      <coneGeometry args={[.026,tuft.h,5]}/><Mat color={index%3?C.lawnLight:C.plant}/>
    </mesh>)}
  </group>;
}

function PondShell({frame}){
  const state=pondStateAt(frame);
  if(state.stage==='lawn')return null;
  const floor=state.holeFloor;
  const height=Math.max(0.001,-floor);
  const level=state.level;
  return <group>
    {state.stage==='outline'&&<mesh>
      <tubeGeometry args={[new CatmullRomCurve3(Array.from({length:49},(_,index)=>{
        const angle=index/48*Math.PI*2;
        return new Vector3(POND.x+1.95*Math.cos(angle),.018,POND.z+1.45*Math.sin(angle));
      }),true),120,.018,8,true]}/>
      <Mat color={C.rope}/>
    </mesh>}
    {floor<-.01&&<>
      <group position={[POND.x,0,POND.z]} scale={[1.8,1,1.3]}>
        <Cyl args={[1,.9,height,48,1,true]} position={[0,floor+height/2,0]} color={C.soil} receive side={DoubleSide}/>
        <mesh position={[0,floor+.015,0]} rotation={[-Math.PI/2,0,0]} scale={[.89,.89,1]} receiveShadow>
          <circleGeometry args={[1,48]}/><Mat color={C.soilDark}/>
        </mesh>
      </group>
    </>}
    {state.liner>0.01&&<group position={[POND.x,0,POND.z]} scale={[1.8,1,1.3]}>
      <Cyl args={[.97,.90,Math.max(.01,height*state.liner),48,1,true]}
        position={[0,floor+(height*state.liner)/2,0]} color={C.liner} side={DoubleSide}/>
      <mesh position={[0,floor+.03,0]} rotation={[-Math.PI/2,0,0]} scale={[.95,.95,1]}>
        <circleGeometry args={[1,48]}/><Mat color="#2b302d"/>
      </mesh>
    </group>}
    {level!==null&&<>
      <mesh position={[POND.x,(floor+.05+level)/2,POND.z]} renderOrder={3} scale={[1.62,1,1.14]}>
        <cylinderGeometry args={[1,.98,Math.max(.02,level-floor-.05),48,1,true]}/>
        <meshPhysicalMaterial color={C.water} transparent opacity={.34} roughness={.22}
          depthWrite={false} side={DoubleSide}/>
      </mesh>
      <mesh position={[POND.x,level+.004,POND.z]} rotation={[-Math.PI/2,0,0]} renderOrder={4}
        scale={[1.62,1.14,1]}>
        <circleGeometry args={[1,52]}/>
        <meshPhysicalMaterial color={C.waterDeep} transparent opacity={.46} roughness={.12}
          metalness={.08} depthWrite={false} side={DoubleSide}/>
      </mesh>
      <group position={[POND.x,level+.012,POND.z]} scale={[.9,1,.633]}>
        <WaterSurfaceFx origin={[0,0,0]} size={3.6} time={frame/fps} scale={1.1} caustic={.38}
          fresnel={.24} glint={.35} opacity={.85} color="#cfe8da" sky="#edf6df"/>
      </group>
      <WaterRipples origin={[POND.x,level+.02,POND.z]} time={frame/fps} size={3.4}
        events={[...waterEvents.releaseSplashes,...waterEvents.surfacePlips].map(event=>({
          x:event.at[0], z:event.at[2], at:event.frame/fps, strength:.65,
        }))}/>
    </>}
    {(state.liner>.5||state.stage==='fill'||state.stage==='full')&&<RimStones/>}
    <PondProps frame={frame} state={state}/>
    <PondLife frame={frame} level={level}/>
  </group>;
}

function RimStones(){
  return <>{Array.from({length:18},(_,index)=>{
    const angle=index/18*Math.PI*2;
    const x=POND.x+POND_RIM.rx*Math.cos(angle), z=POND.z+POND_RIM.rz*Math.sin(angle);
    return <mesh key={index} position={[x,.055,z]} rotation={[index*.37,index*.81,index*.19]}
      scale={[.24,.11,.19]} castShadow receiveShadow>
      <icosahedronGeometry args={[1,0]}/><Mat color={index%2?C.stone:C.stoneDark}/>
    </mesh>;
  })}</>;
}

function Shovel({position,rotation}){
  return <group position={position} rotation={rotation}>
    <Cyl args={[.016,.016,.95,8]} position={[0,.5,0]} color="#a5794b" cast/>
    <Box size={[.20,.26,.02]} position={[0,.13,0]} color="#8b9296" cast/>
  </group>;
}

function Wheelbarrow({position}){
  return <group position={position}>
    <Box size={[.66,.26,.42]} position={[0,.44,0]} color="#7d8b7e" cast/>
    <Box size={[.5,.03,.34]} position={[0,.58,0]} color="#5f6d63"/>
    <Cyl args={[.16,.16,.07,16]} position={[.34,.16,0]} rotation={[Math.PI/2,0,0]} color="#44443e" cast/>
    {[-.12,.12].map((z,i)=><Cyl key={i} args={[.02,.02,.7,8]} position={[-.34,.32,z]}
      rotation={[0,0,1.22]} color="#6d5539"/>)}
  </group>;
}

function PondProps({frame,state}){
  const props=pondProps(frame);
  const level=state.level;
  return <group>
    {state.construction.dig.tool&&<Shovel position={state.construction.dig.tool.tip} rotation={[0,.5,-.64]}/>}
    {props.wheelbarrow&&<Wheelbarrow position={[-1.2,0,2.45]}/>}
    {props.linerRoll&&<mesh position={state.construction.liner.tool
      ? state.construction.liner.tool.tip.map((value,axis)=>value+(axis===1?.17:0)) : [-.95,.17,2.85]}
      rotation={[Math.PI/2,0,0]} castShadow>
      <cylinderGeometry args={[.16,.16,.9,18]}/><Mat color="#3c3d38"/>
    </mesh>}
    {props.hose&&<>
      <mesh>
        <tubeGeometry args={[new CatmullRomCurve3([
          new Vector3(2.5,.55,.08),new Vector3(2.4,.30,1.2),new Vector3(1.7,.2,2.5),
          new Vector3(1.25,.3,2.85),new Vector3(1.2,.12,2.95)]),40,.022,8,false]}/>
        <Mat color="#4c7f5c"/>
      </mesh>
      {state.construction.fill.tool&&<WaterJet from={POND_HOSE.outlet}
        to={level===null ? state.construction.fill.tool.tip : [POND_HOSE.landing[0],level,POND_HOSE.landing[1]]}
        lift={[0,.14,0]} color="#d8f3e6" opacity={.55}/>}
    </>}
    {level!==null&&<DepthStick level={level}/>}
    {props.filter&&level!==null&&<FilterUnit level={level} frame={frame}/>}
    {props.buckets&&[[1.98,2.02],[2.18,2.46]].map(([x,z],index)=><Bucket key={index} x={x} z={z}/>)}
    {props.releaseBucket&&<Bucket x={RELEASE_BUCKET.x} z={RELEASE_BUCKET.z} transfer={releaseBucketAt(frame)}/>}
  </group>;
}

function Bucket({x,z,transfer}){
  const radius=transfer?RELEASE_BUCKET.radius:.155;
  const half=transfer?RELEASE_BUCKET.height/2:.14;
  return <group position={transfer?.position??[x,.13,z]} rotation={[0,0,transfer?.rotation??0]}>
    <Cyl args={[radius,radius*.84,2*half,24,1,true]} position={[0,0,0]}
      color={C.bucket} side={DoubleSide} cast receive/>
    <mesh position={[0,-half+.01,0]} rotation={[-Math.PI/2,0,0]}>
      <circleGeometry args={[radius*.84,24]}/><Mat color="#6f8b83" side={DoubleSide}/>
    </mesh>
    {(!transfer||transfer.rotation<.35)&&<mesh position={[0,half-.05,0]} rotation={[-Math.PI/2,0,0]} renderOrder={4}>
      <circleGeometry args={[radius*.96,24]}/>
      <meshPhysicalMaterial color="#4f8b7e" transparent opacity={.5} roughness={.16} depthWrite={false}/>
    </mesh>}
    <mesh position={[0,half,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[radius,.012,8,24]}/><Mat color="#68847b"/>
    </mesh>
  </group>;
}

function DepthStick({level}){
  const floor=WORLD.pond.floor;
  return <group position={[-0.85,0,2.85]}>
    <Box size={[.05,1.5,.05]} position={[0,floor+.75,0]} color="#efe6cd" cast/>
    {[.3,.6,.9,1.2].map(mark=><Box key={mark} size={[.058,.09,.058]}
      position={[0,floor+mark,0]} color="#2f3a33"/>)}
    <Box size={[.09,.04,.09]} position={[0,floor+1.54,0]} color="#d9843d"/>
    <mesh position={[0,level+.01,0]} rotation={[-Math.PI/2,0,0]} renderOrder={5}>
      <ringGeometry args={[.07,.10,20]}/>
      <meshBasicMaterial color="#f0e3be" transparent opacity={.8} depthWrite={false}/>
    </mesh>
  </group>;
}

function FilterUnit({level,frame}){
  return <group position={[1.88,0,2.62]}>
    <Box size={[.30,.50,.26]} position={[0,.30,0]} color={C.filter} cast/>
    <Box size={[.32,.04,.28]} position={[0,.56,0]} color="#2b3531"/>
    <Cyl args={[.028,.028,.42,10]} position={[-.11,.44,.14]} color="#2b3531"/>
    <Cyl args={[.022,.022,.36,10]} position={[.11,.44,.14]} color="#2b3531"/>
    <mesh position={[0,.61,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.04,.07,16]}/><Mat color="#5d6b64"/></mesh>
    <mesh>
      <tubeGeometry args={[new CatmullRomCurve3([
        new Vector3(-.08,.56,-.06),new Vector3(-.22,.62,.14),
        new Vector3(-.38,.45,.34),new Vector3(-.46,.16,.48)]),24,.022,8,false]}/>
      <Mat color="#2b3531"/>
    </mesh>
    <Bubbles origin={[-.42,0,.40]} bottom={level-0.9} top={level-.02} frame={frame} radius={.05} color="#e8f6ec"/>
  </group>;
}

function PondLife({frame,level}){
  if(level===null)return null;
  const floor=pondStateAt(frame).holeFloor;
  return <group>
    {[[.5,3.0],[-.75,3.45],[.1,3.85]].map(([x,z],index)=>
      <mesh key={index} position={[x,floor+.14,z]} rotation={[.2,index*1.2,.1]}
        scale={[.32,.16,.26]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1,1]}/><Mat color={index===1?C.stoneUnder:'#767f70'}/>
      </mesh>)}
    {[[-1.25,3.55],[1.25,2.65]].map(([x,z],index)=>{
      return <group key={index} position={[x,floor,z]}>
        {[0,1,2,3,4].map(blade=><mesh key={blade}
          position={[.05*Math.sin(blade*2.1),.35+blade*.04,.05*Math.cos(blade*1.7)]}
          rotation={[0,blade*.9,.12*Math.sin(blade)]}>
          <coneGeometry args={[.035,.75+blade*.13,6]}/><Mat color={blade%2?C.plant:C.plantLight}/>
        </mesh>)}
      </group>;
    })}
  </group>;
}

// ---------------------------------------------------------------- hedges, tree, skyline

function Garden(){
  return <group>
    {Array.from({length:7},(_,index)=><Box key={index} size={[1.55,1.15,.55]}
      position={[-4.8+index*1.6,.57,9.35]} color={index%2?C.hedge:C.hedgeDark} cast receive/>)}
    <Box size={[11.6,.55,.4]} position={[0,.27,9.75]} color="#d9c8a6" receive/>
    <group position={[-3.4,0,7.9]}>
      <Cyl args={[.18,.24,2.7,10]} position={[0,1.35,0]} color={C.trunk} cast/>
      {[[0,2.9,0,1.15],[.7,2.6,.3,.8],[-.6,2.5,-.25,.75]].map(([x,y,z,s],index)=>
        <mesh key={index} position={[x,y,z]} scale={[s,s*.82,s]} castShadow>
          <icosahedronGeometry args={[1,1]}/><Mat color={index===1?C.canopy:C.hedge}/>
        </mesh>)}
    </group>
    <mesh position={[4.6,.45,6.4]} scale={[.55,.5,.5]} castShadow><icosahedronGeometry args={[1,1]}/><Mat color={C.hedgeDark}/></mesh>
  </group>;
}

// ---------------------------------------------------------------- water effects

function WaterFx({frame}){
  const time=frame/fps;
  const jumpAge=waterEvents.jumpSplash ? (frame-waterEvents.jumpSplash.frame)/fps : -1;
  const releaseFx=waterContactEffects(waterEvents.releaseSplashes,frame,{
    fps,surfaceAt:instant=>pondStateAt(instant).level,contains:pondFootprint,
  });
  const gaspAge=(frame-beats.surface[0])/fps;
  return <>
    {jumpAge>=0&&frame<beats.jumpShot[1]&&<>
      <SplashCrown origin={waterEvents.jumpSplash.at} age={jumpAge} height={.20} radius={.09} spread={.30}
        color="#cfeade" foam="#fbfffa" opacity={.9}/>
      <DropletField origin={waterEvents.jumpSplash.at} age={jumpAge} count={10} speed={1.5} spread={.7}
        size={.012} color="#e8f6ea"/>
      <RippleRings origin={waterEvents.jumpSplash.at} age={jumpAge} delays={[0,.22,.44]} duration={1.4}
        speed={.34} startRadius={.03} color="#e6f4dc"/>
    </>}
    {releaseFx.map(effect=><group key={effect.id}>
      {effect.splash&&<>
        <SplashCrown origin={effect.at} age={effect.age} height={.12} radius={.08} spread={.26}
          color="#cfeade" foam="#fbfffa" opacity={.62}/>
        <DropletField origin={effect.at} age={effect.age} count={8} speed={1.1} spread={.7}
          size={.011} color="#e8f6ea"/>
      </>}
      {effect.bubbles.map(bubble=><mesh key={bubble.index} position={bubble.at}>
        <sphereGeometry args={[bubble.radius,8,6]}/>
        <meshBasicMaterial color="#d4f1e6" transparent opacity={.45} depthWrite={false}/>
      </mesh>)}
      <WaterCaustics position={[effect.at[0]-.17,POND.floor+.055,effect.at[2]]}
        time={time} strength={effect.causticStrength} size={[.9,.65]}/>
    </group>)}
    {frame>=beats.crowd[0]&&frame<beats.crowd[1]&&<RippleRings origin={[0.94,1.222,-1.47]} age={Math.max(0,gaspAge)}
      delays={[0,.55,1.1]} duration={2.4} speed={.045} startRadius={.02} fade={.3} color="#eaf6e0"/>}
  </>;
}

function UnderwaterFx({frame}){
  const time=frame/fps;
  return <group>
    <UnderwaterShaft position={[0.9,-0.4,3.9]} angle={.06} width={1.15} length={4.2} opacity={.16}/>
    <UnderwaterShaft position={[-0.8,-0.7,3.2]} angle={-.24} width={.85} length={3.4} opacity={.11}/>
    <UnderwaterShaft position={[1.8,-0.9,2.6]} angle={-.4} width={.7} length={3.0} opacity={.09}/>
  </group>;
}

export function Set({frame}){
  return <>
    <House/>
    <Cabinet/>
    <SmallTank frame={frame}/>
    <LargeTank frame={frame}/>
    <HoldingTub frame={frame}/>
    <YardTab frame={frame}/>
    <PondShell frame={frame}/>
    <Garden/>
    <WaterFx frame={frame}/>
    {frame>=beats.underwater[0]&&frame<beats.underwater[1]&&<UnderwaterFx frame={frame}/>}
  </>;
}
