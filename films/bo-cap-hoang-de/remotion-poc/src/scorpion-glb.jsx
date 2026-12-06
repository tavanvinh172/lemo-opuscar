import {kepFullUrl} from '../../../../framework/lemo-animation/runtime/characters/kep/asset.jsx';
import React, {useLayoutEffect, useMemo} from 'react';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {staticFile} from 'remotion';

/** External high-detail, non-rigged asset. Kept behind a separate component boundary. */
export function ScorpionGLB({asset = 'scorpion-light.glb', scale = 17, position = [0,0,0], rotation = [0,Math.PI/2,0]}) {
  const gltf = useLoader(GLTFLoader, asset==='scorpion-light.glb'?kepFullUrl:staticFile(asset));
  const model = useMemo(() => cloneSkinned(gltf.scene), [gltf.scene]);
  useLayoutEffect(() => {
    model.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const adapt = (source) => {
        const material = source.clone();
        if ('roughness' in material) material.roughness = Math.max(0.28, material.roughness ?? 0.38);
        if ('metalness' in material) material.metalness = Math.min(0.35, material.metalness ?? 0.2);
        return material;
      };
      object.material = Array.isArray(object.material) ? object.material.map(adapt) : adapt(object.material);
    });
  }, [model]);
  return <primitive object={model} position={position} rotation={rotation} scale={scale} />;
}
