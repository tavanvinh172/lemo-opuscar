import React, {useEffect, useMemo} from 'react';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createCelPaint} from '../art-style-kit/materials.jsx';
import {createHullInk} from '../art-style-kit/outline.jsx';

import {looks} from '../../../../../framework/lemo-animation/runtime/characters/kep/materials.mjs';
export {looks};
import {kepFullUrl} from '../../../../../framework/lemo-animation/runtime/characters/kep/asset.jsx';

export function Kep({look = 'b', scale = 13.6, rotation = 0, position = [0, 0, 0]}) {
  const {scene} = useLoader(GLTFLoader, kepFullUrl);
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
