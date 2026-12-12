import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BackSide, DoubleSide} from 'three';
import CornSnake from '../framework/runtime/characters/corn-snake.jsx';
import {aperture, events, floorY, sample, snakeScale} from './scene.mjs';

const soil = '#92664e';
export const camera = {position: [-4.7, 3.25, 7.9], fov: 33};
export const target = [-.12, .03, 0];
const pathColor = '#d3af80';
const shale = ['#57766f', '#688a7c', '#819785', '#446661'];
const clay = ['#9d7050', '#ae8057', '#bf9564', '#89654d', '#ac8c62'];

function Rock({position, size, color, rotation = [0, 0, 0], detail = 0}) {
  return <mesh position={position} scale={size} rotation={rotation} castShadow receiveShadow>
    <icosahedronGeometry args={[1, detail]}/>
    <meshStandardMaterial color={color} flatShading roughness={.92}/>
  </mesh>;
}

function Shelter() {
  return <group>
    <Rock position={[-2.70, .025, -.36]} size={[1.05, .32, .42]} color={shale[3]} detail={1}/>
    <Rock position={[-3.26, -.042, .28]} size={[.35, .21, .38]} color={shale[0]} detail={1}/>
    <Rock position={[-2.43, .26, -.05]} size={[1.16, .24, .70]} rotation={[.09, -.13, -.10]} color={shale[1]} detail={1}/>
    <Rock position={[-2.75, .39, -.19]} size={[.66, .15, .45]} rotation={[0, .23, -.13]} color={shale[2]} detail={1}/>
    <Rock position={[-1.79, -.11, -.43]} size={[.27, .14, .20]} color={shale[0]} detail={1}/>
  </group>;
}

function Burrow({contact}) {
  const {x, radius} = aperture;
  const depth = 2.22;
  return <group position={[x, 0, 0]}>
    <group rotation={[0, Math.PI / 2, 0]}>
      <mesh receiveShadow>
        <ringGeometry args={[radius, .414, 96]}/>
        <meshStandardMaterial color="#bc9365" side={DoubleSide} roughness={1}/>
      </mesh>
    </group>
    <group position={[depth / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[radius, radius, depth, 96, 1, true]}/>
        <meshStandardMaterial color="#533d31" side={BackSide} roughness={1}
          emissive="#986e49" emissiveIntensity={contact}/>
      </mesh>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[.414, .414, depth, 96, 1, true]}/>
        <meshStandardMaterial color={soil} roughness={1}/>
      </mesh>
      <mesh position={[0, -depth / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius, 96]}/>
        <meshBasicMaterial color="#362923" side={DoubleSide}/>
      </mesh>
    </group>
    {[
      [[.56,.43,.12],[.54,.20,.42]], [[.86,.52,-.22],[.70,.24,.45]],
      [[1.36,.47,.10],[.73,.24,.59]], [[1.94,.46,-.04],[.64,.24,.58]],
      [[.55,.02,.53],[.53,.35,.22]], [[.60,.04,-.55],[.57,.33,.24]],
      [[1.15,.01,.62],[.68,.36,.31]], [[1.90,-.018,.53],[.63,.35,.22]],
      [[1.64,.04,-.61],[.68,.35,.30]],
    ].map(([position, size], i) => <Rock key={i} position={position} size={size}
      color={clay[i % clay.length]} rotation={[i % 2 ? .045 : -.045, 0, 0]} detail={1}/>)}
  </group>;
}

const tufts = [[-3.5,.74],[-2.73,-.83],[-1.33,-.83],[-.56,.86],[.45,-.78],
  [.74,.68],[1.6,-.83],[2.23,.85],[2.91,-.7],[3.48,.48]];

function Ground() {
  return <>
    <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]}/>
      <meshStandardMaterial color={pathColor} roughness={1}/>
    </mesh>
    {Array.from({length: 91}, (_, i) => {
      const x = 3.8 * Math.sin(i * 45.17);
      const z = (i % 2 ? 1 : -1) * (.42 + 1.55 * ((i * .618) % 1));
      const s = .016 + .052 * ((i * .413) % 1) ** 2;
      return <Rock key={i} position={[x, floorY, z]} size={[s * 1.45, s * .59, s]}
        color={clay[i % clay.length]} rotation={[0, i, 0]}/>;
    })}
    {tufts.map(([x, z], i) => <group key={i} position={[x, floorY, z]} rotation={[0, i * 1.7, 0]}>
      {[-1,-.5,0,.5,1].map((leaf, j) => <mesh key={leaf} position={[leaf * .11, .055 + .08 * (1 - Math.abs(leaf)), (j % 2) * .044]}
        rotation={[.20 * Math.cos(j * 3), 0, -leaf * .75]} scale={[.02, .1, .014]} castShadow>
        <sphereGeometry args={[1, 8, 5]}/>
        <meshStandardMaterial color={['#729067','#496d51','#89965d'][j % 3]} roughness={1}/>
      </mesh>)}
    </group>)}
  </>;
}

export function Stage({frame}) {
  const [snake] = sample(frame);
  const entry = events.find(event => event.entity === snake.id);
  const age = frame - entry.frame;
  const contact = age >= 0 ? .24 * Math.exp(-age / 17) : 0;
  return <>
      <color attach="background" args={['#d3af80']}/>
      <hemisphereLight args={['#fff3d6', '#9c7a65', 2.0]}/>
      <directionalLight position={[-3, 6, 2]} color="#fff2da" intensity={2.35} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5}
        shadow-camera-top={5} shadow-camera-bottom={-5} shadow-normalBias={.018} shadow-bias={-.0002}/>
      <Ground/>
      <Shelter/>
      <Burrow contact={contact}/>
      <group visible={snake.visible} scale={snakeScale}><CornSnake pose={snake.pose}/></group>
  </>;
}

function Bench() {
  const frame = useCurrentFrame();
  return <AbsoluteFill>
    <ThreeCanvas width={640} height={360} shadows camera={camera}
      onCreated={({camera: shot}) => shot.lookAt(...target)}>
      <Stage frame={frame}/>
    </ThreeCanvas>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="Bench" component={Bench} width={640} height={360}
  fps={24} durationInFrames={120}/>);
