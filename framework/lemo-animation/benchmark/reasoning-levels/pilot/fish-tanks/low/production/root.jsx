import React from 'react';
import {Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {DoubleSide, Vector3} from 'three';
import {ShowcaseCanvas} from '../framework/runtime/art/showcase.jsx';
import Koi from '../framework/runtime/characters/koi/actor.jsx';
import {ContactShadow} from '../framework/runtime/environments/contact.jsx';
import {SplashCrown} from '../framework/runtime/vfx/splash.jsx';
import {waterContactEffects} from '../framework/runtime/vfx/contact-effects.mjs';
import {destination, events, fishScale, fps, inMouth, sample, source} from './scene.mjs';

const view = {position: [2.02, 3.07, 8.4], target: [-.04, -.07, 0], vertical: 2.22};
const light = {key: new Vector3(-3, 7, 5).normalize(), keyColor: '#fff4e6',
  keyIntensity: 2.1, fill: '#e5f2ff', ambient: 1.45,
  rimIntensity: .45, rimColor: '#d1f4ff'};
const ground = -.84;

function Box({at, size, color, opacity = 1, order = 0}) {
  return <mesh position={at} renderOrder={order}>
    <boxGeometry args={size}/>
    <meshStandardMaterial color={color} roughness={.52}
      transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1}/>
  </mesh>;
}

function Tank({bounds, main = false}) {
  const {left, right, halfDepth, level, floor} = bounds;
  const center = (left + right) / 2;
  const width = right - left;
  const depth = 2 * halfDepth;
  const height = level - floor;
  const mid = (floor + level) / 2;
  const trim = main ? '#23545f' : '#546478';
  const edge = main ? '#79c8ce' : '#9ebccf';

  return <group>
    <ContactShadow position={[center, ground + .006, 0]} radius={.83}
      opacity={.57} color="#455a76"/>
    <Box at={[center, (ground + floor) / 2, 0]}
      size={[width + .11, floor - ground, depth + .11]} color={trim}/>
    <Box at={[center, floor + .01, 0]} size={[width, .025, depth]} color="#b4dddc"/>
    <Box at={[center, ground + .025, 0]} size={[width + .16, .05, depth + .15]} color="#273b4c"/>
    <Box at={[center, mid, -halfDepth - .009]} size={[width, height, .018]}
      color={main ? '#6cc5cf' : '#81bdcf'} opacity={.44} order={1}/>
    {[-1, 1].map(side => <React.Fragment key={side}>
      <Box at={[center + side * (width / 2 + .009), mid, 0]} size={[.018, height, depth]}
        color={edge} opacity={.21} order={5}/>
      <Box at={[center, level, side * (halfDepth + .014)]}
        size={[width + .056, .023, .028]} color={edge}/>
      <Box at={[center + side * (width / 2 + .014), level, 0]}
        size={[.028, .023, depth]} color={edge}/>
      {[-1, 1].map(zSide => <Box key={zSide}
        at={[center + side * (width / 2 + .014), mid, zSide * (halfDepth + .014)]}
        size={[.019, height, .019]} color={edge}/>)}
    </React.Fragment>)}
    <Box at={[center, mid, halfDepth + .009]} size={[width, height, .018]}
      color="#6cc6da" opacity={.19} order={8}/>
    <mesh position={[center, level, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={7}>
      <planeGeometry args={[width, depth]}/>
      <meshBasicMaterial color="#8fdae3" transparent opacity={.30} side={DoubleSide} depthWrite={false}/>
    </mesh>
    <Box at={[center, level - .023, halfDepth + .018]}
      size={[width, .009, .004]} color="#dbfcfb" opacity={.74} order={9}/>
  </group>;
}

function EntryEffects({frame}) {
  return waterContactEffects(events, frame, {
    fps, surfaceAt: () => destination.level, contains: inMouth,
  }).map(({id, at, age, bubbles}) => <group key={id}>
    <SplashCrown origin={at} age={age} duration={.38} height={.105}
      radius={.034} spread={.074} opacity={.72} color="#6ecad9" foam="#f4ffff"/>
    {[0, .12].map(delay => {
      const time = age - delay;
      if (time <= 0 || time >= .72) return null;
      const radius = .024 + time * .28;
      return <mesh key={delay} position={[at[0], .005, at[2]]}
        rotation={[-Math.PI / 2, 0, 0]} scale={[1.26, .73, 1]} renderOrder={10}>
        <ringGeometry args={[radius - .006, radius, 56]}/>
        <meshBasicMaterial color="#ecffff" transparent opacity={.93 * (1 - time / .72)}
          side={DoubleSide} depthWrite={false}/>
      </mesh>;
    })}
    {bubbles.map(({index, at: position, radius}) => <mesh key={index} position={position} renderOrder={6}>
      <sphereGeometry args={[radius * .65, 12, 8]}/>
      <meshBasicMaterial color="#efffff" transparent opacity={.70} depthWrite={false}/>
    </mesh>)}
    {Array.from({length: 6}, (_, index) => {
      const time = age - .018 * index;
      const lift = time * (.83 + .10 * index) - 3.8 * time * time;
      if (time <= 0 || lift <= 0) return null;
      const angle = index * 2.4;
      return <mesh key={'drop-' + index} scale={[.010, .016, .010]}
        position={[at[0] + Math.cos(angle) * time * .49, lift, at[2] + Math.sin(angle) * time * .38]}>
        <sphereGeometry args={[1, 10, 8]}/>
        <meshStandardMaterial color="#a6edf4" roughness={.18}/>
      </mesh>;
    })}
  </group>);
}

function Bench() {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return <ShowcaseCanvas width={width} height={height} view={view} orthographic
    background="#bacfdb" lightProfile={light}>
    <mesh position={[0, ground, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 200]}/>
      <meshBasicMaterial color="#c7d8e3"/>
    </mesh>
    <Tank bounds={source}/>
    <Tank bounds={destination} main/>
    {sample(frame).map(row => <group key={row.id} position={row.position}
      rotation={[0, row.yaw, 0]} scale={fishScale} visible={row.visible}>
      <Koi pose={row.pose} pattern={row.pattern}/>
    </group>)}
    <EntryEffects frame={frame}/>
  </ShowcaseCanvas>;
}

registerRoot(() => <Composition id="Bench" component={Bench}
  width={640} height={360} fps={fps} durationInFrames={120}/>);
