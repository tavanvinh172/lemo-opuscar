import React from 'react';
import Snake from './corn-snake.jsx';
import Fish from './clownfish.jsx';
import Chameleon from './panther-chameleon.jsx';
import {getCharacter,sampleCharacter} from './catalog.mjs';

export {characterCatalog,getCharacter,sampleCharacter} from './catalog.mjs';
const actors={mo:Snake,cam:Fish,la:Chameleon};

export function RuntimeCharacter({sample,position=[0,0,0],rotation=[0,0,0],scale=1}){
  const entry=getCharacter(sample?.id);
  const Actor=actors[entry.assets.runtime.component];
  return <group position={position} rotation={rotation} scale={scale}><Actor pose={sample.pose}/></group>;
}

export function Character({id,behavior,frame,fps,progress,...transform}){
  return <RuntimeCharacter sample={sampleCharacter(id,{behavior,frame,fps,progress})} {...transform}/>;
}
