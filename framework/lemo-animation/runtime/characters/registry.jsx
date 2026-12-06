import React from 'react';
import Snake from './corn-snake.jsx';
import Fish from './clownfish.jsx';
import Chameleon from './panther-chameleon.jsx';
import {ArticulatedKep} from './kep/asset.jsx';
import {getCharacter,sampleCharacter} from './catalog.mjs';

export {characterCatalog,getCharacter,sampleCharacter} from './catalog.mjs';
const Kep=({pose})=><ArticulatedKep pose={pose.pose} detail={pose.detail} scale={.0105}
  position={[pose.distance,0,0]} heading={pose.heading}/>;
const actors={mo:Snake,cam:Fish,la:Chameleon,kep:Kep};

export function RuntimeCharacter({sample,position=[0,0,0],rotation=[0,0,0],scale=1}){
  const entry=getCharacter(sample?.id);
  const Actor=actors[entry.assets.runtime.component];
  return <group position={position} rotation={rotation} scale={scale}><Actor pose={sample.pose}/></group>;
}

export function Character({id,behavior,frame,fps,progress,duration,params,...transform}){
  return <RuntimeCharacter sample={sampleCharacter(id,{behavior,frame,fps,progress,duration,params})} {...transform}/>;
}
