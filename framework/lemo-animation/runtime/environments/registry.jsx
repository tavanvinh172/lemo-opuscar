import React from 'react';
import {mangroveArtLight} from './production/mangrove-art.jsx';
import {StagePaint} from '../art/materials.jsx';
import {getEnvironment,configureEnvironment} from './catalog.mjs';
import {getLightingPreset} from '../art/presets.mjs';
import {ProductionEnvironment} from './production/stage.jsx';
import {lightProfiles} from './lighting.jsx';
import {reefStoneRadius} from './reef.mjs';
import {Terrain} from './assets/terrain.jsx';
import {Stones} from './assets/rock.jsx';
import {Plant,Plants,Grass} from './assets/plant.jsx';
import {Branch,Stem} from './assets/branch.jsx';
import {Shelter} from './assets/shelter.jsx';
import {Anemone} from './assets/anemone.jsx';
import {Coral} from './assets/coral.jsx';
import {ProjectedShadow,WaterShimmer} from './assets/water.jsx';
export {getEnvironment,environments} from './catalog.mjs';
export {Terrain,Stones,Rock} from './assets/index.jsx';
export function environmentLight(id,preset){
  const {lighting,theme}=getEnvironment(id);
  if(!preset&&id==='mangrove-dappled')return mangroveArtLight;
  return preset||lighting?getLightingPreset(preset??lighting):lightProfiles[theme];
}
const reefDecor=[[-4.3,-2],[-3.1,-2.9],[.11,-3.50],[1.62,-2.54],[3.86,-1.4],[4.55,-2.43],[-5.4,-.74],[3.5,-4.4]];
const forestDecor=[[-4,-2.4],[-2.8,-1.80],[-2,-3.7],[.4,-2.9],[2.25,-2.9],[3.4,-1.7],[4.2,-3.5],[-3.9,.2],[3.4,1.7]];
const meadowDecor=[[-3.2,-2.6],[-1.9,-2.5],[.3,-3.1],[1.4,-2.3],[2.7,-2.8],[-3.0,1.1],[3.6,.5]];
const outcrops=[
  [-5.8,-7.6,1.72,.92,1.23],[-3.6,-6.8,1.35,.66,1.05],
  [-.9,-7.9,1.65,.60,1.23],[1.4,-8.4,1.88,.98,1.55],[4.8,-6.9,1.53,1.13,1.51],
];
function Reef({environment,time,reactivity,shadow,options}){
  const {reefStone,shelter}=environment.anchors;
  return <>
    {outcrops.map(([x,z,w,h,d],i)=><mesh key={i} position={[x,environment.heightAt(x,z)+h*.18,z]}
      scale={[w,h,d]} rotation={[.11,i*.78,.14]}>
      <icosahedronGeometry args={[1,2]}/><StagePaint color={i%2?'#648f8d':'#709c95'}/>
    </mesh>)}
    <Plants environment={environment} places={options.plants??reefDecor} aquatic/>
    <mesh position={reefStone} scale={reefStoneRadius} castShadow receiveShadow><icosahedronGeometry args={[1,2]}/><StagePaint color="#7c8f88"/></mesh>
    {(options.corals??[]).map((item,i)=><Coral key={i} {...item}/>)}
    {options.shimmer&&<WaterShimmer time={time} {...options.shimmer}/>}
    <Anemone position={shelter} time={time} reactivity={reactivity}/>
    {shadow?.opacity>0&&<ProjectedShadow position={shadow.position} opacity={shadow.opacity} heightAt={environment.heightAt}/>}
  </>;
}
const branchRoute=[[-5,-.71,-.2],[-2,-.56,0],[0,-.56,0],[2,-.56,0],[5,-.74,.12]];
const secondaryBranch=[[-3.8,-1,-1.8],[-2.7,-.04,-1.6],[-1.5,.77,-1.63],[.3,1.63,-1.7]];
function Forest({environment,options}){
  return <>
    <Plants environment={environment} places={options.plants??forestDecor}/>
    {options.branch?<Branch surface={options.branch}/>:<Stem points={branchRoute} radius={.155} color="#89644c"/>}
    <Stem points={secondaryBranch} radius={.085} color="#856650"/>
    {(options.canopy??[]).map(({position,scale=1,seed=0},i)=>
      <group key={i} position={position} scale={scale}><Plant position={[0,0,0]} index={seed}/></group>)}
    {[-4, -2.25,.72,2.74,4.2].map((x,i)=><mesh key={i} position={[x,1,-3.9-i*.2]}
      scale={[.18+i*.021,2.7,.21]} rotation={[.04,0,.10*Math.sin(i*2.3)]}><cylinderGeometry args={[1,.97,1.9,11]}/><StagePaint color="#75815c"/></mesh>)}
  </>;
}
function Tank({environment}){
  const {shelter,dish}=environment.anchors;
  return <>
    <mesh position={[0,-.91,0]} receiveShadow><boxGeometry args={[6.14,.28,3.94]}/><StagePaint color="#465952"/></mesh>
    <Shelter position={shelter}/>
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
const emptyOptions=Object.freeze({});
const sets={saltwater:Reef,forest:Forest,tank:Tank,meadow:Meadow};
export function Environment({id,frame=0,fps=24,reactivity=0,shadow,options=emptyOptions}){
  const environment=React.useMemo(()=>configureEnvironment(id,options),[id,options]);
  if(environment.production)return <ProductionEnvironment environment={environment} options={options}
    time={frame/fps} reactivity={reactivity}/>;
  const Set=sets[environment.theme];
  return <>
    <fogExp2 attach="fog" args={[environment.background,environment.fog]}/>
    <Terrain environment={environment}/><Stones environment={environment} seed={options.seed??0} quantity={options.stones??(environment.theme==='tank'?27:17)}/>
    <Set environment={environment} time={frame/fps} reactivity={reactivity} shadow={shadow} options={options}/>
  </>;
}
