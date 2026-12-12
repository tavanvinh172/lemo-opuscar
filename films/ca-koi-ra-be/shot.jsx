import React,{useMemo} from 'react';
import {environmentLight} from '../../framework/lemo-animation/runtime/index.jsx';
import Koi from '../../framework/lemo-animation/runtime/characters/koi/actor.jsx';
import {cameraAt} from './camera.mjs';
import {Set} from './set.jsx';
import {koiAt} from './stage.mjs';

// Golden hour with warmer bounce: the courtyard preset's mint fill turns shaded plaster green,
// which fights the terracotta house. Only the colour balance changes; the key stays the preset's.
export const lightProfile = {...environmentLight('koi-courtyard'), fill: '#f0dfc2', ambient: 1.45};

export function Shot({frame}) {
  const camera = cameraAt(frame);
  const fishes = useMemo(() => koiAt(frame), [frame]);
  return <>
    <fog attach="fog" args={[camera.fog.color, camera.fog.near, camera.fog.far]}/>
    <Set frame={frame}/>
    {fishes.filter(fish => fish.visible).map(fish =>
      <group key={fish.id} position={fish.position} rotation={[0, fish.yaw, 0]} scale={fish.scale}>
        <Koi pose={fish.pose} pattern={fish.pattern}/>
      </group>)}
    <pointLight position={[1.0, 1.74, -1.05]} intensity={2.2} distance={3.4} decay={2} color="#ffe9c6"/>
    <pointLight position={[1.0, 1.55, 3.3]} intensity={.9} distance={3.2} decay={2} color="#ffe2b2"/>
  </>;
}
