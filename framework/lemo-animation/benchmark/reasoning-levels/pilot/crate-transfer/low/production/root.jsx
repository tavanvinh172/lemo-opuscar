import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {cargoSize, events, opening, railY, sample} from './scene.mjs';

const ink = '#243746';
const steel = '#8aabbc';
const crateBlue = '#277b91';
const lip = '#62b8c1';

function Box({at = [0, 0, 0], size, color, rotation, metalness = 0, cast = true}) {
  return (
    <mesh position={at} rotation={rotation} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={.68} metalness={metalness} />
    </mesh>
  );
}

function Pin({at, radius, height, color, rotation}) {
  return (
    <mesh position={at} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, height, 24]} />
      <meshStandardMaterial color={color} roughness={.46} metalness={.19} />
    </mesh>
  );
}

function Bench() {
  return (
    <>
      <Box at={[0, -.09, 0]} size={[5.05, .18, 2.38]} color="#e3eae8" />
      <Box at={[0, -.205, 0]} size={[4.99, .05, 2.32]} color="#a2b6bb" />
      <Box at={[0, -.31, 0]} size={[4.59, .17, 2.08]} color="#d1dcdd" />
    </>
  );
}

function Gantry() {
  return (
    <>
      <Box size={[3.76, .14, .15]} color={ink} />
      <Box at={[0, .005, .084]} size={[3.67, .035, .022]} color={steel} />
      {[-1.86, 1.86].map(x => (
        <React.Fragment key={x}>
          <Box at={[x, -.012, -.365]} size={[.15, .16, .86]} color={ink} />
          <Box at={[x, -1.04, -.735]} size={[.15, 2.09, .15]} color={ink} />
          <Box at={[x, -2.13, -.735]} size={[.36, .06, .34]} color={ink} />
        </React.Fragment>
      ))}
    </>
  );
}

function Tray() {
  return (
    <>
      <Box at={[0, -.155, 0]} size={[.90, .29, .76]} color="#b7c5cd" />
      <Box at={[0, -.005, 0]} size={[.76, .01, .62]} color="#566d7a" />
      {[-1, 1].map(side => (
        <React.Fragment key={side}>
          <Box at={[side * .416, .045, 0]} size={[.068, .10, .76]} color="#dce7e8" />
          <Box at={[0, .026, side * .346]} size={[.77, .062, .068]} color="#dce7e8" />
        </React.Fragment>
      ))}
    </>
  );
}

function Crate({entryTick}) {
  const width = opening.right - opening.left;
  const depth = opening.front;
  const wall = .055;
  const footprint = [width + 2 * wall, .194, 2 * (depth + wall)];
  return (
    <>
      <Box at={[0, -.443, 0]} size={footprint} color={crateBlue} />
      <Box at={[0, -.338, 0]} size={[width, .016, 2 * depth]} color="#92c6c8" />
      {[-1, 1].map(side => (
        <React.Fragment key={side}>
          <Box at={[side * (width / 2 + wall / 2), -.165, 0]} size={[wall, .33, 2 * depth]} color={crateBlue} />
          <Box at={[side * (width / 2 + wall / 2), -.015, 0]} size={[wall, .03, 2 * depth]} color={lip} />
        </React.Fragment>
      ))}
      <Box at={[0, -.165, -depth - wall / 2]} size={[footprint[0], .33, wall]} color={crateBlue} />
      <Box at={[0, -.015, -depth - wall / 2]} size={[footprint[0], .03, wall]} color={lip} />
      <Box at={[0, -.285, depth + wall / 2]} size={[footprint[0], .09, wall]} color={crateBlue} />
      <Box at={[0, -.248, depth + wall / 2]} size={[footprint[0], .016, wall]} color={lip} />
      <mesh position={[.23, -.09, -depth + .003]}>
        <boxGeometry args={[.095, .023, .008]} />
        <meshStandardMaterial color="#a7dbcc" emissive="#62d6ad" emissiveIntensity={entryTick} />
      </mesh>
    </>
  );
}

function Cargo() {
  return (
    <>
      <Box size={cargoSize} color="#f08b34" />
      <Box at={[0, cargoSize[1] / 2 + .001, 0]} size={[.116, .003, .116]}
        rotation={[0, Math.PI / 4, 0]} color="#fff2d4" cast={false} />
      <Box at={[0, 0, cargoSize[2] / 2 + .001]} size={[.116, .116, .003]}
        rotation={[0, 0, Math.PI / 4]} color="#fff2d4" cast={false} />
    </>
  );
}

function Gripper({row}) {
  const length = railY - row.position[1];
  return (
    <>
      <Pin at={[0, Math.max(.07, length / 2), 0]} radius={.044} height={length} color={steel} />
      <Box at={[0, length - .04, 0]} size={[.31, .19, .235]} color="#386277" />
      <Box at={[0, length - .04, .127]} size={[.105, .049, .021]} color="#b1d5d9" />
      <Box size={[.59, .085, .21]} color={ink} />
      {[-1, 1].map(side => (
        <React.Fragment key={side}>
          <Box at={[side * row.jaw, -.075, 0]} size={[.05, .17, .112]} color={steel} />
          <Box at={[side * row.jaw, -.152, 0]} size={[.05, .055, .129]} color={ink} />
        </React.Fragment>
      ))}
    </>
  );
}

function Camera() {
  const ref = React.useCallback(scene => {
    scene.camera.lookAt(0, .48, 0);
    scene.camera.updateProjectionMatrix();
  }, []);
  return (
    <ThreeCanvas width={640} height={360} shadows camera={{position: [2.05, 3.3, 7.4], fov: 29}}
      onCreated={ref}>
      <Set />
    </ThreeCanvas>
  );
}

function Set() {
  const frame = useCurrentFrame();
  const entry = events.find(event => event.id === 'entry-cargo');
  const age = frame - entry.frame;
  const entryTick = age < 0 ? 0 : Math.max(0, 1 - age / 20) ** 2 * .9;
  return (
    <>
      <color attach="background" args={['#e4edef']} />
      <fog attach="fog" args={['#e4edef', 11, 24]} />
      <hemisphereLight args={['#f3fbff', '#afbdc9', 2.05]} />
      <directionalLight position={[-3, 6, 4]} intensity={2.45} color="#fff2de" castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4}
        shadow-camera-top={4} shadow-camera-bottom={-4} shadow-normalBias={.02} />
      {sample(frame).map(row => (
        <group key={row.id} position={row.position} visible={row.visible}>
          {row.id === 'floor' && <Box size={[200, .1, 200]} color="#c1d2d7" cast={false} />}
          {row.id === 'bench' && <Bench />}
          {row.id === 'gantry' && <Gantry />}
          {row.id === 'tray' && <Tray />}
          {row.id === 'crate' && <Crate entryTick={entryTick} />}
          {row.id === 'cargo' && <Cargo />}
          {row.id === 'gripper' && <Gripper row={row} />}
        </group>
      ))}
    </>
  );
}

function Film() {
  return <AbsoluteFill><Camera /></AbsoluteFill>;
}

registerRoot(() => (
  <Composition id="Bench" component={Film} width={640} height={360} fps={24} durationInFrames={120} />
));
