import React from 'react';
import {BackSide, DataTexture, DoubleSide, LinearFilter, NearestFilter, RGBAFormat,
  Quaternion, Vector3, SphereGeometry} from 'three';

const toonGradient = new DataTexture(new Uint8Array([
  76,76,76,255, 112,112,112,255, 178,178,178,255, 239,239,239,255,
]), 4, 1, RGBAFormat);
toonGradient.minFilter = toonGradient.magFilter = NearestFilter;
toonGradient.needsUpdate = true;

const sphere = new SphereGeometry(1, 20, 14);
const UP = new Vector3(0, 1, 0);

export function Toon({color, ...props}) {
  return <meshToonMaterial color={color} gradientMap={toonGradient} {...props} />;
}

const shellProgram = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;',
    `vec3 diffuseLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
    float diffuseLevel = dot(diffuseLight, vec3(0.2126, 0.7152, 0.0722));
    float albedoLevel = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float illumination = diffuseLevel / max(albedoLevel, 0.025);
    float toonLevel = illumination < 0.62 ? 0.56 : (illumination < 1.35 ? 0.82 : 1.0);
    vec3 bandedDiffuse = diffuseLight * toonLevel;
    vec3 outgoingLight = bandedDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;`,
  );
};

export function Shell({color = '#101820', ...props}) {
  return <meshPhongMaterial color={color} specular="#435a6b" shininess={120}
    onBeforeCompile={shellProgram} customProgramCacheKey={() => 'vt-shell-toon-specular-v2'} {...props} />;
}

export function ShellRidge({color = '#5c7180', ...props}) {
  return <meshPhongMaterial color={color} specular="#a8d2e6" shininess={180}
    onBeforeCompile={shellProgram} customProgramCacheKey={() => 'vt-shell-ridge-v2'} {...props} />;
}

export function Oval({position, scale, color, rotation, outline = false}) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh geometry={sphere}><Toon color={color} /></mesh>
      {outline && <mesh scale={1.035} geometry={sphere}>
        <meshBasicMaterial side={BackSide} color="#120f19" />
      </mesh>}
    </group>
  );
}

export function Link({start, end, radius, tip = radius * 0.72, color, sides = 10}) {
  const delta = new Vector3(...end).sub(new Vector3(...start));
  const center = start.map((coord, index) => (coord + end[index]) / 2);
  const rotation = new Quaternion().setFromUnitVectors(UP, delta.clone().normalize());
  return (
    <mesh position={center} quaternion={rotation}>
      <cylinderGeometry args={[tip, radius, delta.length() + 0.014, sides]} />
      <Toon color={color} />
    </mesh>
  );
}

const shadowSize = 48;
const shadowPixels = new Uint8Array(shadowSize * shadowSize * 4);
for (let y = 0; y < shadowSize; y++) {
  for (let x = 0; x < shadowSize; x++) {
    const distance = Math.hypot((x + 0.5) / shadowSize * 2 - 1, (y + 0.5) / shadowSize * 2 - 1);
    shadowPixels[(y * shadowSize + x) * 4 + 3] = Math.round(180 * Math.max(0, 1 - distance) ** 1.55);
  }
}
const shadowMap = new DataTexture(shadowPixels, shadowSize, shadowSize, RGBAFormat);
shadowMap.minFilter = shadowMap.magFilter = LinearFilter;
shadowMap.needsUpdate = true;

export function Shadow({position, width, depth, opacity = 1}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={shadowMap} transparent depthWrite={false} side={DoubleSide} opacity={opacity} />
    </mesh>
  );
}
