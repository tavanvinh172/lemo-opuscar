import React, {useEffect, useMemo} from 'react';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {staticFile} from 'remotion';
import {createCelPaint} from '../art-style-kit/materials.jsx';
import {createHullInk} from '../art-style-kit/outline.jsx';

export const looks = {
  a: {label: 'A · Mực hai tông', bands: ['#202a34', '#586c7b'], thresholds: [0.33]},
  b: {label: 'B · Chàm ba tông', bands: ['#202632', '#3d4a60', '#687c90'], thresholds: [0.11, 0.61]},
  c: {label: 'C · Lam xám có vân', bands: ['#222e36', '#445864', '#738b92'],
    thresholds: [0.07, 0.65], textureWeight: 0.66},
};

export function Kep({look = 'b', scale = 13.6, rotation = 0, position = [0, 0, 0]}) {
  const {scene} = useLoader(GLTFLoader, staticFile('scorpion-light.glb'));
  const source = scene.getObjectByName('scorpion');
  if (!source?.isMesh) throw new Error('Không tìm thấy mesh scorpion trong GLB gốc.');
  const paint = useMemo(() => createCelPaint({...looks[look], map: source.material.map}), [look, source]);
  const ink = useMemo(() => createHullInk({color: '#20242e', thickness: 0.00034}), []);
  useEffect(() => () => paint.dispose(), [paint]);
  useEffect(() => () => ink.dispose(), [ink]);
  return <group position={position} rotation={[0, Math.PI / 2 + rotation, 0]} scale={scale}>
    <mesh geometry={source.geometry} material={paint} castShadow dispose={null} />
    <mesh geometry={source.geometry} material={ink} dispose={null} />
  </group>;
}
