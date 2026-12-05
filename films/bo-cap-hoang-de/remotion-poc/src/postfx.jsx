import {useEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

/** Screen-space grounding pass for the still-lookdev renders; frame output stays synchronous. */
export function GroundingPass() {
  const {gl, scene, camera, size} = useThree();
  const composer = useMemo(() => {
    const fx = new EffectComposer(gl);
    fx.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, size.width, size.height);
    ao.updateGtaoMaterial({radius:0.19, distanceExponent:2.2, thickness:0.075, distanceFallOff:1.0});
    ao.blendIntensity = 0.82;
    fx.addPass(ao);
    fx.addPass(new OutputPass());
    return fx;
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
    return () => composer.dispose();
  }, [composer, size.width, size.height]);

  useFrame(() => composer.render(), 1);
  return null;
}
