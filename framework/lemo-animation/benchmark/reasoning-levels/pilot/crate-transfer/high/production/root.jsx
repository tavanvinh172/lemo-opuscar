import React from 'react';
import {extend} from '@react-three/fiber';
import {Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vector3} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {ShowcaseCanvas} from '../framework/runtime/art/showcase.jsx';
import {motionCurve} from '../framework/runtime/interaction/motion-curve.mjs';
import {cargoSize, crateFloor, events, opening, rail, sample} from './scene.mjs';

extend({RoundedBoxGeometry});

const colors = {
  floor: '#dbe1ec', plinth: '#9caec7', worktop: '#e9edf4',
  rail: '#7488a5', railCap: '#bdc9da', trim: '#485b79', steel: '#c6d4e2',
  jaw: '#3c465d', pad: '#252a3c',
  tray: '#516a9b', trayLip: '#8298c7', trayInside: '#6f84ae',
  crate: '#23797d', crateLip: '#65b9b1', crateInside: '#499a95', crateRib: '#2d8988',
  cargo: '#f39336', orange: '#a64322', white: '#fff1d4',
};

const lighting = {
  key: new Vector3(-3, 7, 4).normalize(),
  fill: '#edf3ff', ambient: .92, keyColor: '#fff0da', keyIntensity: 2.05,
  rimColor: '#e0efff', rimIntensity: .7,
};

function Box({size, color, radius = .015, position, rotation, metalness = 0, shadow = true}) {
  return <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow>
    {radius > 0 ? <roundedBoxGeometry args={[...size, 2, radius]}/> : <boxGeometry args={size}/>}
    <meshStandardMaterial color={color} roughness={.58} metalness={metalness}/>
  </mesh>;
}

function Cylinder({radius, height, color, position, rotation, metalness = 0, glow = 0, shadow = true}) {
  return <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow>
    <cylinderGeometry args={[radius, radius, height, 32]}/>
    <meshStandardMaterial color={color} roughness={.42} metalness={metalness}
      emissive={color} emissiveIntensity={glow}/>
  </mesh>;
}

function Bench() {
  return <>
    <Box position={[0, -.246, 0]} size={[160, .10, 160]} color={colors.floor} radius={0} shadow={false}/>
    <Box position={[0, -.10, 0]} size={[4.58, .19, 1.87]} color={colors.plinth} radius={.065}/>
    <Box position={[0, -.030, 0]} size={[4.57, .060, 1.86]} color={colors.worktop} radius={.027}/>
    {[-1.85, 1.85].flatMap(x => [-.64, .64].map(z =>
      <Cylinder key={x + '/' + z} position={[x, -.202, z]} radius={.122} height={.056} color={colors.trim}/>
    ))}
  </>;
}

function Gantry() {
  const upright = 1.87;
  return <group position={[0, 0, rail.depth]}>
    <Box position={[upright, -.441, 0]} size={[.43, .078, .38]} color={colors.trim} radius={.028}/>
    <Box position={[upright, .52, 0]} size={[.236, 1.93, .236]} color={colors.rail} radius={.034}/>
    <Box position={[upright, .53, .117]} size={[.075, 1.76, .021]} color={colors.railCap} radius={.010}/>
    <Box position={[-.02, rail.height, 0]} size={[4.04, .172, .225]} color={colors.rail} radius={.025}/>
    <Box position={[-.02, rail.height, .114]} size={[3.88, .063, .036]} color={colors.trim} radius={.013}/>
    <Box position={[-.02, rail.height + .011, .132]} size={[3.84, .016, .012]} color={colors.railCap} radius={.005}/>
    {[-2.01, 1.96].map(x =>
      <Box key={x} position={[x, rail.height, 0]} size={[.122, .207, .260]} color={colors.railCap} radius={.024}/>
    )}
  </group>;
}

function Tray() {
  return <>
    <Box position={[0, -.143, 0]} size={[.90, .15, .66]} color={colors.tray} radius={.045}/>
    <Box position={[0, -.052, 0]} size={[1.11, .104, .83]} color={colors.trayInside} radius={.035}/>
    {[-1, 1].map(side => <React.Fragment key={side}>
      <Box position={[0, .012, side * .379]} size={[1.10, .135, .088]} color={colors.tray} radius={.026}/>
      <Box position={[side * .510, .012, 0]} size={[.09, .135, .766]} color={colors.tray} radius={.026}/>
      <Box position={[0, .083, side * .379]} size={[1.10, .032, .094]} color={colors.trayLip} radius={.014}/>
      <Box position={[side * .510, .083, 0]} size={[.094, .032, .768]} color={colors.trayLip} radius={.014}/>
    </React.Fragment>)}
  </>;
}

function Crate({entryAge, sensorX}) {
  const halfWidth = (opening.right - opening.left) / 2;
  const depth = opening.halfDepth;
  const t = .078;
  const outerWidth = (halfWidth + t) * 2;
  const outerDepth = (depth + t) * 2;
  const sensorOn = entryAge >= 0;
  const pulse = sensorOn ? Math.exp(-entryAge / 9) : 0;
  return <>
    <Box position={[0, crateFloor - .075, 0]} size={[outerWidth, .15, outerDepth]} color={colors.crate} radius={.013}/>
    <Box position={[0, crateFloor - .018, 0]} size={[2 * halfWidth, .036, 2 * depth]} color={colors.crateInside} radius={0}/>
    {[-1, 1].map(side => <React.Fragment key={side}>
      <Box position={[0, -.193, side * (depth + t / 2)]} size={[outerWidth, .309, t]} color={colors.crate} radius={0}/>
      <Box position={[side * (halfWidth + t / 2), -.193, 0]} size={[t, .309, 2 * depth]} color={colors.crate} radius={0}/>
      <Box position={[0, -.025, side * (depth + t / 2)]} size={[outerWidth, .05, t]} color={colors.crateLip} radius={0}/>
      <Box position={[side * (halfWidth + t / 2), -.025, 0]} size={[t, .05, 2 * depth]} color={colors.crateLip} radius={0}/>
      <Box position={[0, -.398, side * (depth + t)]} size={[outerWidth + .024, .077, .030]} color={colors.crateRib}/>
      {[-.328, .328].map(x =>
        <Box key={x} position={[x, -.223, side * (depth + t)]} size={[.066, .31, .040]} color={colors.crateRib}/>
      )}
    </React.Fragment>)}
    <Box position={[sensorX, .016, -.355]} size={[.156, .036, .077]} color={colors.trim} radius={.016}/>
    <Cylinder position={[sensorX, .036, -.355]} radius={.024} height={.011}
      color={sensorOn ? '#b7ffcd' : '#6c8c97'} glow={pulse * .76} shadow={false}/>
  </>;
}

function Badge({position, rotation}) {
  return <group position={position} rotation={rotation}>
    <Cylinder radius={.107} height={.007} color={colors.white} shadow={false}/>
    <Box position={[0, .005, 0]} size={[.086, .005, .086]} rotation={[0, Math.PI / 4, 0]}
      color={colors.orange} radius={0} shadow={false}/>
  </group>;
}

function Cargo() {
  return <>
    <Box size={cargoSize} color={colors.cargo} radius={0}/>
    <Badge position={[0, cargoSize[1] / 2, 0]}/>
    <Badge position={[0, 0, cargoSize[2] / 2]} rotation={[Math.PI / 2, 0, 0]}/>
  </>;
}

function Carriage() {
  return <>
    <Box size={[.282, .238, .316]} color={colors.trim} radius={.040}/>
    <Box position={[0, -.026, -rail.depth / 2]} size={[.223, .132, -rail.depth + .10]} color={colors.railCap} radius={.032}/>
    <Cylinder position={[0, -.070, -rail.depth]} radius={.127} height={.14} color={colors.rail}/>
    <Cylinder position={[0, -.125, -rail.depth]} radius={.093} height={.035} color={colors.trim}/>
  </>;
}

function Gripper() {
  return <>
    <Box position={[0, .006, 0]} size={[.670, .112, .217]} color={colors.rail} radius={.029}/>
    <Box position={[0, .019, .106]} size={[.488, .050, .025]} color={colors.trim} radius={.010}/>
    <Box position={[0, .021, .121]} size={[.134, .014, .009]} color={colors.railCap} radius={.004} shadow={false}/>
  </>;
}

function Jaw({side}) {
  return <>
    <Box position={[0, .107, 0]} size={[.084, .120, .170]} color={colors.railCap} radius={.017}/>
    <Box position={[0, -.018, 0]} size={[.068, .255, .118]} color={colors.jaw} radius={.013}/>
    <Box position={[-side * .042, -.100, 0]} size={[.016, .082, .104]} color={colors.pad} radius={.005}/>
    <Cylinder position={[0, .099, .085]} rotation={[Math.PI / 2, 0, 0]}
      radius={.020} height={.012} color={colors.trim} shadow={false}/>
  </>;
}

const push = motionCurve([[0, 0], [48, 0], [103, 1]]);

function BenchFilm() {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const rows = sample(frame);
  const entry = events[0];
  const amount = push(frame).value[0];
  const view = {
    position: [2.48 + .22 * amount, 5.22, 7.88],
    target: [.01 + .22 * amount, .28, 0],
    vertical: 3.42 - .16 * amount,
  };
  const parts = {
    bench: () => <Bench/>,
    gantry: () => <Gantry/>,
    tray: () => <Tray/>,
    crate: row => <Crate entryAge={frame - entry.frame} sensorX={entry.at[0] - row.position[0]}/>,
    cargo: () => <Cargo/>,
    carriage: () => <Carriage/>,
    piston: row => <Cylinder radius={.052} height={row.reach} color={colors.steel} metalness={.25}/>,
    gripper: () => <Gripper/>,
    'jaw-left': () => <Jaw side={-1}/>,
    'jaw-right': () => <Jaw side={1}/>,
  };
  return <ShowcaseCanvas view={view} width={width} height={height} background={colors.floor} lightProfile={lighting} orthographic>
    {rows.map(row => <group key={row.id} position={row.position} visible={row.visible}>
      {parts[row.id](row)}
    </group>)}
  </ShowcaseCanvas>;
}

registerRoot(() => <Composition id="Bench" component={BenchFilm} width={640} height={360}
  fps={24} durationInFrames={120}/>);
