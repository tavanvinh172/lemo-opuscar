import React, {useLayoutEffect, useMemo} from 'react';
import {Color, DoubleSide, Vector3} from 'three';
import {createCelPaint} from '../../framework/lemo-animation/runtime/art/materials.jsx';
import {createEye, ease} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {bone} from './motion.mjs';
import {looks, profileGeometry, sleeveGeometry, updateCoat} from './model.mjs';

const key = new Vector3(-.61, .73, .56).normalize();
const skinMat = () => {
  const material = createCelPaint({bands: ['#b7a3a3', '#e0c7b3', '#fff2d7', '#fffbe8'],
    thresholds: [.03, .44, .81], key, shadowStrength: .18, vertexColors: true});
  const compile = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'mo-006-scalation';
  material.onBeforeCompile = (shader, renderer) => {
    compile(shader, renderer);
    shader.vertexShader = 'attribute vec2 scaleUV; varying vec2 vScalation;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvScalation = scaleUV;');
    shader.fragmentShader = 'varying vec2 vScalation;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
      float girth = vScalation.y * 29.0;
      float back = -cos(vScalation.y * 6.283185);
      float sideCell = vScalation.x * 113.0 + 0.48 * floor(girth);
      vec2 cell = vec2(sideCell, girth);
      vec2 q = fract(cell)-0.5;
      float rim = length(vec2(q.x * 1.18 + 0.23 * abs(q.y), q.y * 1.5));
      float width = max(fwidth(rim), 0.025);
      float groove = smoothstep(0.57-width, 0.57+width, rim);
      float belly = 1.0 - smoothstep(-0.77, -0.65, back);
      float scute = smoothstep(0.37, 0.50, abs(fract(vScalation.x * 79.0)-0.50));
      float visible = 1.0 - smoothstep(0.12, 0.62, length(fwidth(vScalation) * vec2(113.0,29.0)));
      float taper = smoothstep(.048,.105,vScalation.x) * (1.0-smoothstep(.91,.998,vScalation.x));
      outgoingLight *= 1.0 - visible * taper * mix(0.12*groove, 0.17*scute, belly);
      #include <opaque_fragment>`);
  };
  return material;
};

function eyeGeometry(side, art, cloud) {
  const geometry = createEye(side);
  const colors = geometry.attributes.color;
  const point = new Vector3();
  const cloudy = new Color('#9caebd');
  const iris = new Color();
  for (let i = 0; i < colors.count; i++) {
    iris.setRGB(colors.getX(i), colors.getY(i), colors.getZ(i));
    const shine = ease((iris.g - .37) * 2.19);
    point.fromBufferAttribute(geometry.attributes.position, i);
    const capTint = .65 + .25 * Math.cos((point.y - .032) * 62) + .17 * shine;
    const fog = cloud * (.83 - .51 * shine);
    iris.setRGB(iris.r * (1 - fog) + cloudy.r * capTint * fog, iris.g * (1 - fog) + cloudy.g * capTint * fog,
      iris.b * (1 - fog) + cloudy.b * capTint * fog);
    colors.setXYZ(i, iris.r, iris.g, iris.b);
  }
  geometry.translate(-.044, -.031, -side * .06).scale(art.eye, art.eye, art.eye)
    .translate(.044, .031 * art.headHeight, side * .06 * art.headWidth);
  return geometry;
}

function Tongue({reach}) {
  if (reach < .04) return null;
  return <group position={[.129,-.013,0]} scale={[reach,1,reach]}>
    <mesh rotation={[0,0,-Math.PI/2]} position={[.043,0,0]}>
      <capsuleGeometry args={[.005,.083,3,8]}/><meshStandardMaterial color="#6f3446" roughness={.63}/>
    </mesh>
    {[-1,1].map(side => <mesh key={side} rotation={[0,side * -.44,-Math.PI/2]} position={[.093,-.001,side * .010]}>
      <capsuleGeometry args={[.0024,.027,2,6]}/><meshStandardMaterial color="#80374f" roughness={.62}/>
    </mesh>)}
  </group>;
}

export function Mo({pose, option = 'A', cloud = 0, peeled}) {
  const art = looks[option];
  const {g, base} = useMemo(() => profileGeometry(art), [art]);
  const material = useMemo(skinMat, []);
  const eyes = useMemo(() => [-1,1].map(side => eyeGeometry(side, art, cloud)), [art, cloud]);
  const head = bone(pose, .047);
  useLayoutEffect(() => updateCoat(g, base, pose, art, cloud, peeled), [g, base, pose, art, cloud, peeled]);
  return <>
    <mesh geometry={g} material={material} frustumCulled={false} castShadow receiveShadow/>
    <group position={head.center} quaternion={head.rotation}>
      {eyes.map((eye, index) => <mesh key={index} geometry={eye}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>)}
      <Tongue reach={pose.flick}/>
    </group>
  </>;
}

export function Shed({amount, pose, seconds}) {
  const geometry = useMemo(() => sleeveGeometry(amount, pose, seconds), [amount, pose, seconds]);
  if (amount < .008) return null;
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial vertexColors side={DoubleSide} roughness={.85} transparent opacity={.88}/>
  </mesh>;
}
