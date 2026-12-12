import React from 'react';
import Snake from './corn-snake.jsx';
import Fish from './clownfish.jsx';
import Chameleon from './panther-chameleon.jsx';
import {ArticulatedKep} from './kep/asset.jsx';
import Archerfish from './archerfish/actor.jsx';
import LeafFly from './leaf-fly/actor.jsx';
import KingfisherArt from './kingfisher/art-actor.jsx';
import Kingfisher from './kingfisher/actor.jsx';
import {TreeFrog} from './tree-frog/actor.jsx';
import Betta from './betta/actor.jsx';
import Koi from './koi/actor.jsx';
import {getCharacter,sampleCharacter} from './catalog.mjs';

export {characterCatalog,getCharacter,sampleCharacter} from './catalog.mjs';
const Kep=({pose})=><ArticulatedKep pose={pose.pose} detail={pose.detail} scale={.0105}
  position={[pose.distance,0,0]} heading={pose.heading}/>;
const actors={mo:Snake,cam:Fish,la:Chameleon,kep:Kep,archer:Archerfish,leafFly:LeafFly,boi:Kingfisher,'boi-art':KingfisherArt,treeFrog:TreeFrog,betta:Betta,koi:Koi};

export function RuntimeCharacter({sample,position=[0,0,0],rotation=[0,0,0],scale=1}){
  const entry=getCharacter(sample?.id);
  const Actor=actors[entry.assets.runtime.component];
  return <group position={position} rotation={rotation} scale={scale}><Actor pose={sample.pose}/></group>;
}

export function Character({id,behavior,frame,fps,progress,duration,params,...transform}){
  return <RuntimeCharacter sample={sampleCharacter(id,{behavior,frame,fps,progress,duration,params})} {...transform}/>;
}
