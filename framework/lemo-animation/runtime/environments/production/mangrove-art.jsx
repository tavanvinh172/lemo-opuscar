import React from 'react';
import {Vector3} from 'three';
import {BackdropGradient} from '../../art/backdrop.jsx';
import {FresnelWaterline,UnderwaterShaft} from '../../vfx/waterline.jsx';
import {CanopyCluster} from './canopy-cluster.jsx';
import {ErodedRock,Foliage,OrganicWood} from './assets.jsx';

export const mangroveArtLight={
  key:new Vector3(-3.2,6.2,4.5).normalize(),keyColor:'#ffdfa6',fill:'#8fb8ad',ambient:.96,
  keyIntensity:2.32,rimColor:'#d4ecc2',rimIntensity:.39,
};
const near=['#102e27','#436036'],middle=['#2a5037','#778145'],far=['#507e6c','#8d9f68'];
const groups=[
  {position:[-2.39,2.75,.39],scale:[1.50,.92,1.12],palette:near,count:31,shade:.81},
  {position:[2.27,2.69,1.16],scale:[1.13,.80,.96],palette:near,count:28,shade:.75},
  {position:[-3.23,1.06,.94],scale:.72,palette:near,count:19,shade:.61},
  {position:[-2.81,2.19,-2.38],scale:[1.52,.91,1.28],palette:middle,count:30,shade:.87},
  {position:[2.52,1.84,-2.44],scale:[1.50,.73,1.31],palette:middle,count:27,shade:.82},
  {position:[1.10,2.63,-4.46],scale:[1.86,.79,1.22],palette:middle,count:35,shade:.68},
  {position:[-1.26,.96,-5.36],scale:[1.61,.77,1.45],palette:far,count:30,shade:.84},
  {position:[2.20,.58,-7.26],scale:[1.92,.82,1.31],palette:far,count:37,shade:.89},
  {position:[-3.52,.56,-7.79],scale:[1.52,.70,1.46],palette:far,count:28,shade:.86},
];
const trunks=[
  [[-3.23,3.80,-.35],[-3.18,2.40,-.23],[-3.39,.65,-.81],[-4.12,-1.89,-.24]],
  [[-3.13,2.95,-.22],[-2.73,2.72,-.05],[-2.20,2.83,.19],[-1.28,3.19,.78]],
  [[3.31,4.20,.21],[2.95,2.13,-.70],[2.81,.47,-1.26],[3.49,-1.85,-.89]],
  [[2.82,1.37,-1.06],[2.28,.64,-.83],[2.08,-.15,-.36],[1.66,-1.90,.17]],
  [[-2.85,1.68,-.64],[-2.49,.51,-1.09],[-2.16,-.40,-.70],[-2.02,-1.80,-.44]],
  [[-4.31,3.18,-4.14],[-3.28,1.23,-4.61],[-3.43,.33,-5.01],[-3.61,-.97,-5.61]],
  [[.85,3.35,-6.06],[1.40,1.75,-6.31],[.92,.35,-6.67],[.79,-.52,-7.19]],
  [[3.11,2.63,-6.81],[3.94,1.43,-6.99],[3.34,.38,-7.31],[2.79,-.65,-7.74]],
];
const rootColor=['#312c22','#8e6e48'],farBark=['#425546','#9a9270'];
const banks=[
  {position:[-2.14,-1.27,-1.52],scale:[.76,.33,.64],seed:26},
  {position:[-1.63,-1.66,-2.42],scale:[.71,.29,.82],seed:15},
  {position:[2.17,-1.49,-1.59],scale:[.62,.45,.69],seed:32},
  {position:[2.84,-.13,-3.93],scale:[1.16,.36,.89],seed:39},
  {position:[-2.41,-.23,-5.19],scale:[1.74,.39,1.21],seed:47},
  {position:[.83,-.48,-6.85],scale:[1.73,.43,1.33],seed:57},
];
const waterPlants=[[-1.82,-1.41,-1.14],[1.26,-1.74,-1.54],[2.14,-1.65,-.98],[-2.14,-1.67,-.77]];
const ground=['#38554c','#73856a'],grass=['#194642','#5b8871'];

export function DappledMangrove({time,waterAnchor,submerged=false,cinematicWater=false}){
  const bankTint=submerged?['#28484d','#517e76']:ground;
  return <>
    <BackdropGradient position={[0,3,-18]} size={[36,18]} bottom={submerged?'#124c60':'#32766e'}
      horizon={submerged?'#3c7985':'#75a293'} top="#e5d59f" range={[-2.35,3.90]}/>
    {trunks.map((points,i)=><OrganicWood key={i} points={points} radii={i===0||i===2?[.43,.29,.35,.14]:
      i===1?[.21,.138,.043,.008]:i>4?[.20,.13,.14,.057]:[.29,.18,.10,.058]}
      palette={i>4?farBark:rootColor} seed={38+i*9}/>)}
    {groups.map((item,i)=><CanopyCluster key={i} {...item} time={time} seed={14+i*7}/>)}
    {banks.map(item=><ErodedRock key={item.seed} {...item} palette={bankTint} detail={2}/>)}
    {waterPlants.map((position,i)=><Foliage key={i} position={position} scale={.44+i*.09} palette={grass}
      shape="strap" seed={182+i*13} density={.76} time={time} wind={.33}/>)}
    <FresnelWaterline origin={waterAnchor} time={time} opacity={submerged?.55:.69} cinematic={cinematicWater}
      shallow="#448780" lower="#1c5e70" glint="#c6d4ad"/>
    <UnderwaterShaft position={[.24,-.60,-1.95]} length={3.15} width={1.62}
      opacity={submerged?.26:.11} angle={-.30}/>
    <UnderwaterShaft position={[1.26,-.72,-2.40]} length={2.62} width={.81}
      opacity={submerged?.20:.08} angle={-.30}/>
  </>;
}
