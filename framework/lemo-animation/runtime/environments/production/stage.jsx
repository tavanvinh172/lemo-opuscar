import React,{useMemo} from 'react';
import {DappledMangrove} from './mangrove-art.jsx';
import {StagePaint} from '../../art/materials.jsx';
import {createBranch} from '../branch.mjs';
import {Branch} from '../assets/branch.jsx';
import {Shelter} from '../assets/shelter.jsx';
import {ReliefTerrain,ErodedRock,OrganicWood,Foliage,SoftCoral,DriftParticles,TideSurface,FlowAnemone} from './assets.jsx';
import {habitatScatter} from './layout.mjs';
import {objectTint,scatterVariety} from './variety.mjs';
import {DepthHaze} from './haze.jsx';
import {ContactShadow} from '../contact.jsx';

const palettes={
  reef:['#6b8270','#b3ae85','#b8ceb0'],
  forest:['#3b5444','#8c8d5e','#687553'],
  tank:['#5b4b3e','#a58558','#875d43'],
  mangrove:['#345950','#7d8260','#789473'],
  indoor:['#788171','#b0b3a0','#849181'],
};
const garden=['#244c42','#77aa77'], kelp=['#214e48','#8cb48b'], canopy=['#183e32','#7d9d50'];
const nearWood=['#3d3531','#916e50'], distantWood=['#456355','#98a47c'];
const reefColors=['#426b68','#a7b495'], tankStone=['#574f45','#9a8b6c'];
const mangroveDefaults={canopy,kelp,nearWood,distantWood,contactColor:'#173b37'};
const seaColors=[['#70526c','#ecb1a6'],['#8a584b','#e8a46f'],['#366e6b','#a4c7a0']];
const defaultPerch=createBranch({points:[[-4,-.61,.2],[-2,-.44,0],[0,-.41,0],[2,-.29,-.18],[4,-.18,-.4]],radius:.17});
const foreBranch=[[-2.5,0,0],[-1.5,.14,.16],[-.45,.47,.23],[.30,.81,.32]];
const foreRadii=[.18,.125,.083,.024];
const trunks=[
  {x:-3.9,z:-2.4,w:.38,lean:.74}, {x:3.28,z:-2.55,w:.53,lean:-1},
  {x:-1.7,z:-4.40,w:.36,lean:-.39}, {x:.33,z:-6.34,w:.48,lean:.38},
  {x:4.4,z:-5,w:.37,lean:-.43},{x:-5.2,z:-6.2,w:.52,lean:1.1},
];
const reefBoulders=[
  [-4.2,-5.7,2.1,1.36,1.48], [-1.85,-6.6,1.34,.66,1.3], [.18,-6.1,1.57,.89,1.2],
  [2.15,-5.26,1.31,1.31,1.28],[4.3,-5.82,2.11,1.50,1.55], [-2.77,-1.3,.79,.35,.52],
  [2.57,-1.27,.58,.48,.75],[-3.9,1.40,1.18,.57,.6],[3.6,.73,1.1,.66,.88],
];
const reefCorals=[[-2.62,-.76,.85],[-3.23,-1.65,.83],[1.93,-.88,.69],[2.41,-1.97,1.20],
  [-2.15,-3.8,1.02],[-.62,-3.66,.78],[.51,-4.21,1.03],[3.14,-3.33,1.42],[-3.83,.77,1.12]];
const crowns=[[-3.16,2,-2.1],[-2.17,2.84,-2.7],[-.84,2.25,-3.8],[.46,2.93,-5.25],[1.91,2.38,-2.8],
  [3.17,1.51,-1.7],[-4.6,.74,-1.03],[4.4,1.37,-4.5]];
const roots=[
  [[-3.65,2.92,-1.98],[-3,1.38,-1.89],[-2.83,.16,-1.23],[-3.26,-1.78,-.65]],
  [[2.96,4,-1.54],[2.39,1.58,-1.78],[2.10,.16,-1.12],[1.74,-1.88,-.25]],
  [[2.42,1.65,-1.47],[1.63,.15,-1.82],[1.26,-.69,-2.02],[1.01,-1.63,-2.5]],
  [[2.43,1.25,-1.55],[2.86,.73,-1.12],[3.18,-.13,-.66],[3.70,-1.81,.11]],
  [[-2.95,1.58,-1.8],[-1.97,.81,-1.9],[-1.51,.04,-2.41],[-1.07,-1.66,-2.86]],
  [[-.73,3.79,-5.63],[-.99,1.81,-5.72],[-1.36,.3,-5.53],[-2.23,-.54,-4.28]],
];
const rootRadii=[.43,.28,.14,.057];
const mangroveTwig=[[3.47,2.37,-.63],[2.50,2.09,-.41],[1.66,1.76,-.17],[.90,1.50,0]];
const mangroveRadii=[.16,.12,.068,.022];

function planted(environment,options,set){
  const {heightAt,focus}=environment;
  const {seed=16,density=1,variety}=options;
  const placements=habitatScatter({seed,density,quantity:set.quantity,bounds:set.bounds,heightAt,
    focus:[focus[0],focus[2]],clearance:set.clearance??1.12,clump:variety?.clump??0,sizeSkew:variety?.sizeSkew??0});
  return variety?.tufts?scatterVariety(placements,{seed,...variety.tufts}):placements;
}
const tintOf=(options,seed)=>options.variety?.objects?objectTint(seed,options.variety.objects):undefined;
const leafVary=options=>options.variety?.leaves??0;
const forestPatches={quantity:24,bounds:[-5.7,5.7,-7.5,-.76]};
const reefPatches={quantity:21,bounds:[-6.1,6.1,-7.42,-.9]};
const tankPatches={quantity:12,bounds:[-2.8,2.8,-1.78,1.31],clearance:1.05};
const rootPatches={quantity:14,bounds:[-5.6,5.6,-5.9,-1.5]};

function ReefGarden({environment,options,time,reactivity}){
  const tufts=useMemo(()=>planted(environment,options,reefPatches),[environment,options]);
  return <>
    {reefBoulders.map(([x,z,w,h,d],i)=><ErodedRock key={i} position={[x,environment.heightAt(x,z)+h*.38,z]}
      scale={[w,h,d]} rotation={[0,i*.39,.14]} seed={i+6} palette={reefColors} color={tintOf(options,i+6)}/>)}
    {tufts.map((item,i)=><Foliage key={i} {...item} shape={item.shape??'strap'} scale={item.scale*.92}
      palette={item.palette??kelp} density={item.density??.82} time={time} wind={1.21} vary={leafVary(options)}/>)}
    {reefCorals.map(([x,z,scale],i)=><SoftCoral key={i} seed={i+16} position={[x,environment.heightAt(x,z),z]}
      scale={scale} palette={seaColors[i%3]} density={i>3?.50:.74} rotation={[0,i*.43,.15]}
      time={time} shape={i%2?'fan':'cluster'} color={tintOf(options,i+16)}/>)}
    <ErodedRock position={environment.anchors.reefStone} scale={[.85,.44,.77]} palette={reefColors} seed={71}
      color={tintOf(options,71)}/>
    <FlowAnemone position={environment.anchors.shelter} time={time} reactivity={reactivity} scale={1.04}/>
    <DriftParticles bounds={[11,3.4,8]} center={[0,.40,-2]} time={time} seed={options.seed??8}/>
    <TideSurface position={environment.anchors.water} time={time} opacity={.32}/>
  </>;
}

function Tree({x,z,w,lean,seed,heightAt,color}){
  const y=heightAt(x,z);
  const points=useMemo(()=>[[0,0,0],[.18,.85,.12],[lean*.46,2.4,-.12],[lean,5.6,-.42]],[lean]);
  const roots=useMemo(()=>Array.from({length:3},(_,i)=>{
    const angle=i*2.39+seed;
    return [[0,.72,0],[.37*Math.cos(angle),.27,.37*Math.sin(angle)],[.94*Math.cos(angle),-.015,.94*Math.sin(angle)]];
  }),[seed]);
  const trunkRadii=useMemo(()=>[w*1.5,w,w*.72,w*.48],[w]);
  const footRadii=useMemo(()=>[w*.67,w*.48,.012],[w]);
  return <group position={[x,y,z]}>
    <OrganicWood points={points} radii={trunkRadii} palette={z<-4?distantWood:nearWood} seed={seed} color={color}/>
    {roots.map((points,index)=><OrganicWood key={index} points={points} radii={footRadii} seed={seed+index}
      color={color}/>)}
  </group>;
}

function Ravine({environment,options,time}){
  const tufts=useMemo(()=>planted(environment,options,forestPatches),[environment,options]);
  return <>
    {trunks.map((tree,i)=><Tree key={tree.x} {...tree} seed={i} heightAt={environment.heightAt}
      color={tintOf(options,i)}/>)}
    {tufts.map((item,i)=><Foliage key={i} {...item} shape={item.shape??(i%3?'blade':'broad')}
      palette={item.palette??(i%4?garden:canopy)} density={item.density??.9}
      time={time} wind={.83} vary={leafVary(options)}/>)}
    {crowns.map((point,i)=><Foliage key={i} position={point} shape="broad" scale={[1.3,1.43,1.24]}
      variant="canopy" spread={1.32} palette={canopy} time={time} wind={.72} seed={18+i} castShadow={i<3}
      vary={leafVary(options)}/>)}
    <Branch surface={options.branch??defaultPerch} color="#a58057"/>
    <OrganicWood points={foreBranch} radii={foreRadii} position={[-1.78,-.46,-.89]} rotation={[.1,0,.23]}
      time={time} wind={.48} color={tintOf(options,7)}/>
    <Foliage position={[-2.47,.37,1.07]} scale={1.38} shape="broad" time={time} wind={.54} seed={45}
      vary={leafVary(options)}/>
    <Foliage position={[2.65,-.23,.86]} scale={1.37} shape="broad" time={time} wind={.60} seed={52}
      vary={leafVary(options)}/>
    <ErodedRock position={[-1.5,-1.14,-1.43]} scale={[1.15,.55,.62]} seed={19} color={tintOf(options,19)}/>
    <ErodedRock position={[2.2,-1.14,-.67]} scale={[.78,.36,.52]} seed={21} color={tintOf(options,21)}/>
  </>;
}

function Room({environment,options,time,tank}){
  const sprigs=useMemo(()=>planted(environment,options,tankPatches),[environment,options]);
  const {shelter,dish}=environment.anchors;
  return <>
    <mesh position={[0,-1.26,0]} receiveShadow><boxGeometry args={[6.45,.94,4.07]}/><StagePaint color="#857359"/></mesh>
    <mesh position={[0,-.90,0]} receiveShadow><boxGeometry args={[6.56,.14,4.19]}/><StagePaint color="#b28b5d"/></mesh>
    <mesh position={[0,1.63,-4.36]}><planeGeometry args={[40,15]}/><StagePaint color="#8f9f8c"/></mesh>
    <mesh position={[1.3,1.43,-4.26]}><planeGeometry args={[3.93,3.75]}/><StagePaint color="#ced6af"/></mesh>
    {[-.7,1.3,3.3].map(x=><mesh key={x} position={[x,1.49,-4.20]}>
      <boxGeometry args={[.10,3.81,.06]}/><StagePaint color="#ece2bd"/>
    </mesh>)}
    {[-.38,3.31].map(y=><mesh key={y} position={[1.3,y,-4.2]}>
      <boxGeometry args={[4.12,.09,.06]}/><StagePaint color="#ece2bd"/>
    </mesh>)}
    <Foliage position={[-4.15,-.68,-2.6]} scale={1.76} palette={canopy} shape="broad" seed={52} time={time} wind={.08}/>
    <ErodedRock position={[-4.15,-1.03,-2.6]} scale={[.47,.40,.42]} detail={3} palette={tankStone} seed={8}/>
    {tank&&<>
      <ReliefTerrain bounds={environment.floorBounds} heightAt={environment.heightAt} palette={palettes.tank} seed={options.seed??8}/>
      <Shelter position={shelter} scale={[1.22,1.27,.97]}/>
      <OrganicWood points={foreBranch} radii={foreRadii} position={[-.41,-.69,-1.01]} rotation={[0,.49,.15]}/>
      {sprigs.map((item,i)=>i%3===0?<Foliage key={i} {...item} scale={item.scale*.57} palette={garden}
        shape="strap" density={.68} time={time} wind={.13}/>:<ErodedRock key={i} {...item}
        scale={[item.scale*.35,item.scale*.17,item.scale*.26]} detail={2} palette={tankStone}/>)}
      <mesh position={dish} rotation={[Math.PI/2,0,0]} scale={[1,.81,1]} castShadow receiveShadow>
        <torusGeometry args={[.50,.09,16,60]}/><StagePaint color="#55847f"/>
      </mesh>
      <TideSurface position={[dish[0],dish[1]+.022,dish[2]]} size={[.79,.63]} time={time} opacity={.48}/>
      {[-3.05,3.05].map(x=><mesh key={x} position={[x,.16,0]}>
        <boxGeometry args={[.035,1.72,3.77]}/><meshBasicMaterial color="#b4d9c5" transparent opacity={.095} depthWrite={false}/>
      </mesh>)}
      {[-3.05,3.05].map(x=><mesh key={x} position={[x,1.01,0]}>
        <boxGeometry args={[.041,.063,3.78]}/><StagePaint color="#455b53"/>
      </mesh>)}
      {[-3.05,3.05].flatMap(x=>[-1.88,1.88].map(z=><mesh key={x+':'+z} position={[x,.10,z]}>
        <boxGeometry args={[.042,1.83,.044]}/><StagePaint color="#617871"/>
      </mesh>))}
      <mesh position={[0,1.01,-1.88]}><boxGeometry args={[6.12,.066,.045]}/><StagePaint color="#455b53"/></mesh>
    </>}
  </>;
}

function Mangrove({environment,options,time}){
  const tufts=useMemo(()=>planted(environment,options,rootPatches),[environment,options]);
  const palette={...mangroveDefaults,...options.palette};
  const art=environment.artDirection==='dappled';
  return <>
    {art?<DappledMangrove time={time} waterAnchor={environment.anchors.water} submerged={options.waterView==='below'}
      cinematicWater={options.cinematicWater}/>:roots.map((points,i)=><OrganicWood key={i} points={points} radii={rootRadii} palette={i>3?palette.distantWood:palette.nearWood}
      seed={41+i} color={tintOf(options,41+i)}/>)}
    {!options.hideDefaultPerch&&<OrganicWood points={mangroveTwig} radii={mangroveRadii} palette={palette.nearWood} seed={32}
      color={tintOf(options,32)}/>}
    {!art&&crowns.map((p,i)=><Foliage key={i} position={[p[0],p[1]+.17,p[2]-.27]} scale={1.30} variant="canopy"
      shape="broad" spread={1.1} seed={74+i} palette={palette.canopy} time={time} wind={.64}
      vary={leafVary(options)}/>)}
    {tufts.map((item,i)=><Foliage key={i} {...item} shape={item.shape??'strap'} palette={item.palette??palette.kelp}
      time={time} wind={.67} density={item.density??.64} vary={leafVary(options)}/>)}
    <ErodedRock position={[-2.64,-1.74,-.52]} scale={[.91,.52,.72]} palette={reefColors} seed={61}
      color={tintOf(options,61)}/>
    <ErodedRock position={[2.11,-1.94,-.27]} scale={[1.35,.73,.82]} palette={reefColors} seed={24}
      color={tintOf(options,24)}/>
    {options.contactShadows&&<>
      <ContactShadow position={[-2.64,0,-.52]} radius={.66} opacity={.32} color={palette.contactColor} heightAt={environment.heightAt}/>
      <ContactShadow position={[2.11,0,-.27]} radius={.94} opacity={.34} color={palette.contactColor} heightAt={environment.heightAt}/>
      {roots.map((points,i)=>{const foot=points[points.length-1];return <ContactShadow key={'foot'+i}
        position={[foot[0],0,foot[2]]} radius={.22} opacity={.24} color={palette.contactColor} heightAt={environment.heightAt}/>;})}
    </>}
    <DriftParticles bounds={[11,1.90,8]} center={[0,-1.15,-1.6]} time={time} seed={options.seed??22} density={.78}/>
    {!art&&<TideSurface position={environment.anchors.water} size={[18,16]} time={time} opacity={options.waterOpacity??.36}/>}
  </>;
}

const productionSets={reef:ReefGarden,forest:Ravine,mangrove:Mangrove,tank:Room,indoor:Room};
export function ProductionEnvironment({environment,options,time,reactivity}){
  const {theme,heightAt,floorBounds,background,fog}=environment;
  const Set=productionSets[theme];
  return <>
    <fogExp2 attach="fog" args={[background,fog]}/>
    <DepthHaze haze={options.haze}>
      {theme!=='tank'&&<ReliefTerrain bounds={floorBounds} heightAt={heightAt} palette={options.palette?.terrain??palettes[theme]} seed={options.seed??0}/>}
      <Set environment={environment} options={options} time={time} reactivity={reactivity} tank={theme==='tank'}/>
    </DepthHaze>
  </>;
}
