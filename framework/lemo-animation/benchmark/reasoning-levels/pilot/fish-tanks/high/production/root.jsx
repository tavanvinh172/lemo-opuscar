import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {DoubleSide, NoToneMapping, Vector3, Vector4} from 'three';
import {ArtCamera} from '../framework/runtime/art/camera.jsx';
import {Daylight} from '../framework/runtime/art/lighting.jsx';
import Koi from '../framework/runtime/characters/koi/actor.jsx';
import {ContactShadow} from '../framework/runtime/environments/contact.jsx';
import {waterContactEffects} from '../framework/runtime/vfx/contact-effects.mjs';
import {DropletField} from '../framework/runtime/vfx/water.jsx';
import {departures, events, fps, sample, tanks} from './scene.mjs';

const floor = -.72;
const tankBottom = -.596;
const rim = .037;

const light = {
  key: new Vector3(-3.8, 7, 5).normalize(),
  fill: '#dfecfa', keyColor: '#fff5df', ambient: 1.43, keyIntensity: 2.18,
  rimColor: '#b5ecee', rimIntensity: .72,
};

const planeVertex = `
  varying vec2 planeUv;
  varying vec2 worldXZ;
  void main() {
    planeUv = uv;
    worldXZ = (modelMatrix * vec4(position, 1.)).xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

function StudioFloor() {
  return <mesh position={[0, floor, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[110, 110]}/>
    <shaderMaterial vertexShader={planeVertex} fragmentShader={`
      varying vec2 worldXZ;
      void main() {
        float pool = exp(-pow(length((worldXZ - vec2(-.15, -.7)) * vec2(.42,.42)), 2.));
        float horizon = smoothstep(1., 7., -worldXZ.y);
        vec3 petrol = mix(vec3(.028,.078,.105), vec3(.011,.032,.051), horizon);
        gl_FragColor = vec4(petrol + pool * vec3(.062,.094,.105), 1.);
        #include <colorspace_fragment>
      }
    `}/>
  </mesh>;
}

function Box({at, size, color, roughness = .52, metalness = .0}) {
  return <mesh position={at}>
    <boxGeometry args={size}/>
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/>
  </mesh>;
}

function Pane({at, size, yaw = 0, order, color, opacity}) {
  return <mesh position={at} rotation={[0, yaw, 0]} renderOrder={order}>
    <planeGeometry args={size}/>
    <meshBasicMaterial color={color} transparent opacity={opacity} side={DoubleSide} depthWrite={false}/>
  </mesh>;
}

function Water({tank, effects, time}) {
  const uniforms = {
    uTime: {value: time},
    uSize: {value: [tank.width, tank.depth]},
    uRipples: {value: [0, 1].map(index => {
      const effect = effects[index];
      return effect ? new Vector4(effect.at[0] - tank.x, effect.at[2], effect.age, effect.entering ? 1 : .56)
        : new Vector4();
    })},
  };
  return <mesh position={[0, tank.level, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={7}>
    <planeGeometry args={[tank.width, tank.depth]}/>
    <shaderMaterial vertexShader={planeVertex} transparent depthWrite={false} uniforms={uniforms} fragmentShader={`
      uniform float uTime;
      uniform vec2 uSize;
      uniform vec4 uRipples[2];
      varying vec2 planeUv;
      void main() {
        vec2 p = (planeUv - .5) * uSize * vec2(1., -1.);
        vec2 edges = min(planeUv, 1. - planeUv);
        float edge = exp(-56. * min(edges.x, edges.y));
        float sheen = pow(.5 + .5 * cos(p.x * 19. + p.y * 10. + sin(p.y * 13. - uTime * 1.3) * .6), 12.);
        float crest = 0.;
        float trough = 0.;
        for (int i = 0; i < 2; i++) {
          vec4 wave = uRipples[i];
          float age = wave.z;
          float d = length(p - wave.xy);
          float fade = wave.w * pow(max(0., 1. - age / .88), 1.45);
          float phase = d - (.029 + age * .63);
          crest += fade * exp(-pow(phase / .011, 2.));
          trough += fade * exp(-pow((phase + .022) / .014, 2.)) * smoothstep(.03,.10,age);
          float second = d - (.025 + max(0., age - .10) * .52);
          crest += fade * .72 * smoothstep(.10,.24,age) * exp(-pow(second / .011, 2.));
        }
        float rim = edge * (.30 + .18 * sheen);
        float glint = clamp(crest * 1.4 + rim * .88 + sheen * .095, 0., 1.);
        vec3 water = mix(vec3(.028,.48,.54), vec3(.55,.98,1.), glint);
        water = mix(water, vec3(.018,.22,.30), clamp(trough, 0., .67));
        gl_FragColor = vec4(water, min(.92, .155 + rim + crest * .78 + trough * .27 + sheen * .065));
        #include <colorspace_fragment>
      }
    `}/>
  </mesh>;
}

const gravel = [
  [-.25,-.20,.063,.032,'#95c3ba'], [-.16,-.17,.044,.032,'#739d9f'],
  [-.26,-.10,.038,.028,'#bfd7c0'], [.20,-.19,.062,.029,'#92b5a2'],
  [.25,-.11,.077,.047,'#739a94'], [.13,-.15,.037,.028,'#bfcec0'],
  [.22,.14,.049,.028,'#adc7b2'], [.266,.20,.025,.023,'#7fa7a3'],
  [-.23,.18,.065,.036,'#a9bcaf'], [-.15,.20,.041,.025,'#c8d0b5'],
];

function Gravel() {
  return gravel.map(([x, z, width, depth, color], index) =>
    <mesh key={index} position={[x, tankBottom + .014, z]} rotation={[0, index * 1.8, .1]}
      scale={[width, .020 + .008 * (index % 3), depth]}>
      <icosahedronGeometry args={[1, 1]}/>
      <meshStandardMaterial color={color} roughness={.94}/>
    </mesh>);
}

function Tank({tank, temporary, effects, time}) {
  const {x, width, depth, level} = tank;
  const halfX = width / 2;
  const halfZ = depth / 2;
  const wallY = (tankBottom + rim) / 2;
  const wallH = rim - tankBottom;
  const rimTone = temporary ? '#b0c6bb' : '#75a9ae';
  const edgeTone = temporary ? '#b8ccc2' : '#6e9fa5';
  return <group position={[x, 0, 0]}>
    <ContactShadow position={[.075, floor + .002, -.055]} radius={.76} opacity={.76} color="#061820"/>
    <Box at={[0,-.690,0]} size={[.79,.060,.68]} color={temporary ? '#7d9993' : '#244653'}/>
    <Box at={[0,-.633,0]} size={[.765,.056,.655]} color={temporary ? '#b8c7af' : '#557f82'}/>
    <Box at={[0,-.610,0]} size={[width,.028,depth]} color={temporary ? '#a4bbad' : '#9ebdb0'}/>
    {!temporary && <Gravel/>}
    <Pane at={[0,wallY,-halfZ]} size={[width,wallH]} order={1} color="#76c6c0" opacity={.15}/>
    <Pane at={[-halfX,wallY,0]} size={[depth,wallH]} yaw={Math.PI/2} order={1} color="#87cebd" opacity={.18}/>
    <Pane at={[halfX,wallY,0]} size={[depth,wallH]} yaw={Math.PI/2} order={8} color="#5bb8c6" opacity={.17}/>
    <Pane at={[0,wallY,halfZ]} size={[width,wallH]} order={8} color="#85d3cd" opacity={.09}/>
    <Pane at={[0,(tankBottom + level)/2,halfZ + .001]} size={[width,level - tankBottom]}
      order={9} color="#58bfc6" opacity={.17}/>
    <Pane at={[halfX + .002,(tankBottom + level)/2,0]} size={[depth,level - tankBottom]}
      yaw={Math.PI/2} order={9} color="#43a6bc" opacity={.18}/>
    <Water tank={tank} effects={effects} time={time}/>
    {[-1,1].map(side => <React.Fragment key={side}>
      <Box at={[0,rim,side*(halfZ+.007)]} size={[width+.030,.022,.016]} color={rimTone} roughness={.26}/>
      <Box at={[side*(halfX+.007),rim,0]} size={[.016,.022,depth+.029]} color={rimTone} roughness={.26}/>
      <Box at={[0,level-.004,side*(halfZ+.004)]} size={[width,.008,.009]} color="#81c1c5"/>
      <Box at={[side*(halfX+.006),level-.004,0]} size={[.009,.008,depth]} color="#76b1b7"/>
      {[-1,1].map(back => <Box key={back} at={[side*(halfX+.006),wallY,back*(halfZ+.006)]}
        size={[.013,wallH,.013]} color={edgeTone} roughness={.3}/>)}
      {temporary && <>
        <Box at={[side*.41,-.106,0]} size={[.026,.041,.234]} color="#a8bfb3"/>
        {[-1,1].map(end => <Box key={end} at={[side*.379,-.106,end*.104]}
          size={[.067,.040,.027]} color="#a8bfb3"/>)}
      </>}
    </React.Fragment>)}
    {effects.map(effect => <React.Fragment key={effect.id}>
      <DropletField origin={[effect.at[0]-x,effect.at[1],effect.at[2]]} age={effect.age}
        count={effect.entering ? 15 : 10} seed={effect.id.endsWith('red') ? 10 : 27}
        speed={effect.entering ? 1.03 : .60} spread={.33} size={.014} gravity={5.8}
        lifetime={effect.entering ? .36 : .25} color="#c4fffa"/>
      {effect.bubbles.map(bubble => <mesh key={bubble.index}
        position={[bubble.at[0]-x,bubble.at[1],bubble.at[2]]} renderOrder={6}>
        <sphereGeometry args={[bubble.radius, 12, 8]}/>
        <meshBasicMaterial color="#c2f5ee" transparent opacity={.62} depthWrite={false}/>
      </mesh>)}
    </React.Fragment>)}
  </group>;
}

function effectsAt(records, frame, tank) {
  return waterContactEffects(records, frame, {
    fps, surfaceAt: () => tank.level,
    contains: ([x, , z]) => Math.abs(x-tank.x) <= tank.width/2 && Math.abs(z) <= tank.depth/2,
  });
}

function BenchFilm() {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const time = frame / fps;
  const view = {
    position: [1.82 - .22 * time / 5, 3.22, 8],
    target: [.13, -.04, 0],
    vertical: 2.12 - .13 * time / 5,
  };
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} orthographic dpr={1} gl={{antialias: true, toneMapping: NoToneMapping}}>
      <color attach="background" args={['#17353d']}/>
      <ArtCamera view={view}/>
      <Daylight profile={light}/>
      <StudioFloor/>
      <Tank tank={tanks.source} temporary time={time} effects={effectsAt(departures, frame, tanks.source)}/>
      <Tank tank={tanks.destination} time={time} effects={effectsAt(events, frame, tanks.destination)}/>
      {sample(frame).map(row => <group key={row.id} position={row.position} rotation={[0,row.yaw,0]}
        scale={row.scale} visible={row.visible}>
        <Koi pattern={row.pattern} pose={row.pose}/>
      </group>)}
    </ThreeCanvas>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="Bench" component={BenchFilm}
  width={640} height={360} fps={fps} durationInFrames={120}/>);
